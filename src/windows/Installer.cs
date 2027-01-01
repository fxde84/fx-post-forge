using System;
using System.IO;
using System.IO.Compression;
using System.Threading;
using System.Diagnostics;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Linq;

static class Installer {
 // This list deliberately excludes library data, examples and preferences.
 static readonly string[] allowed={Forge.Exe,"Microsoft.Web.WebView2.Core.dll",
  "Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll","Anleitung.txt",
  "Lizenzen/LICENSE.txt","Lizenzen/NOTICE.txt","Lizenzen/DelaGothicOne-OFL.txt",
  "Lizenzen/LilitaOne-OFL.txt","Lizenzen/Shrikhand-OFL.txt"};
 static void CheckFolder(string dir){
  Directory.CreateDirectory(dir);
  if((File.GetAttributes(dir)&FileAttributes.ReparsePoint)!=0)throw new IOException("Verknüpfter Zielordner.");
 }
 static void Extract(string target,byte[] zip,string version){
  CheckFolder(target);CheckFolder(Path.Combine(target,"Lizenzen"));
  var missing=new HashSet<string>(allowed);
  using(var archive=new ZipArchive(new MemoryStream(zip,false),ZipArchiveMode.Read)){
   long remaining=128L*1024*1024;
   foreach(var f in archive.Entries){
    string name=f.FullName.Replace('\\','/');
    if(!missing.Remove(name)||f.Length<1)throw new InvalidDataException("Unzulässiger Paketinhalt.");
    using(var input=f.Open())
    using(var output=File.Open(Path.Combine(target,name),FileMode.CreateNew,FileAccess.Write)){
     byte[] buffer=new byte[65536];int n;
     while((n=input.Read(buffer,0,buffer.Length))>0){
      if((remaining-=n)<0)throw new InvalidDataException();
      output.Write(buffer,0,n);
     }
     if(output.Length!=f.Length)throw new InvalidDataException();
    }
   }
  }
  if(missing.Count>0||FileVersionInfo.GetVersionInfo(Path.Combine(target,Forge.Exe)).FileVersion!=version)
   throw new InvalidDataException("Unvollständiges Update oder falsche Programmversion.");
 }
 static bool StartAndWait(string home){
  string name=@"Local\FXPostForge-Ready-"+Guid.NewGuid().ToString("N");
  using(var ready=new EventWaitHandle(false,EventResetMode.ManualReset,name)){
   var info=new ProcessStartInfo(Path.Combine(home,Forge.Exe),Forge.RestartArgument){UseShellExecute=false,WorkingDirectory=home};
   info.EnvironmentVariables[Forge.ReadyVariable]=name;
   using(var child=Process.Start(info)){
    if(child==null)throw new IOException("Neustart fehlgeschlagen.");
    var elapsed=Stopwatch.StartNew();
    while(!ready.WaitOne(100)){
     if(child.HasExited){
      if(child.ExitCode!=0)throw new IOException("Neustart fehlgeschlagen.");
      return ready.WaitOne(0);
     }
     // Never replace files underneath a running, possibly slow WebView2.
     if(elapsed.ElapsedMilliseconds>=Forge.RestartTimeoutMs)return false;
    }
    return true;
   }
  }
 }
 internal static void Apply(string home,string stage,UpdateSource source,Action<string> launch){
  var r=source.Verify(File.ReadAllBytes(Path.Combine(stage,"fx-update.json")));
  var zip=File.ReadAllBytes(Path.Combine(stage,"update.zip"));
  UpdateSource.CheckPackage(r,zip);
  string next=Path.Combine(stage,"Neu"),backup=Path.Combine(stage,"Vorher");
  Extract(next,zip,r.version);
  CheckFolder(backup);CheckFolder(Path.Combine(backup,"Lizenzen"));
  CheckFolder(Path.Combine(home,"Lizenzen"));
  var saved=new List<string>();var placed=new List<string>();
  using(var guard=new Mutex(false,@"Local\"+Forge.Instance)){
   try{if(!guard.WaitOne(15000))throw new IOException("Die App ist noch geöffnet.");}
   catch(AbandonedMutexException){}
   bool locked=true;
   try{
    if(FileVersionInfo.GetVersionInfo(Path.Combine(home,Forge.Exe)).FileVersion!=Forge.Version.ToString())
     throw new IOException("Die installierte Version hat sich geändert.");
    foreach(string f in allowed){
     var dest=Path.Combine(home,f);
     if(File.Exists(dest)){
      if((File.GetAttributes(dest)&FileAttributes.ReparsePoint)!=0)throw new IOException("Verknüpfte Programmdatei.");
      File.Move(dest,Path.Combine(backup,f));saved.Add(f);
     }
     File.Move(Path.Combine(next,f),dest);placed.Add(f);
    }
    guard.ReleaseMutex();locked=false;
    launch(home);
   }catch{
    if(!locked){
     try{if(!guard.WaitOne(0))throw new IOException("App läuft. Sicherung manuell prüfen.");}
     catch(AbandonedMutexException){}
     locked=true;
    }
    foreach(var f in placed)File.Move(Path.Combine(home,f),Path.Combine(next,f));
    foreach(var f in saved)File.Move(Path.Combine(backup,f),Path.Combine(home,f));
    throw;
   }finally{if(locked)guard.ReleaseMutex();}
  }
 }
#if !CHECK
 [STAThread] static void Main(string[] args){
  string stage=AppDomain.CurrentDomain.BaseDirectory;
  try{
   var dir=new DirectoryInfo(stage);
   if(args.Length!=1||!dir.Name.StartsWith("FX-Update-")||dir.Parent==null)return;
   try{using(var parent=Process.GetProcessById(Int32.Parse(args[0]))){
    if(!parent.WaitForExit(60000))throw new IOException("Die App konnte nicht geschlossen werden.");
   }}catch(ArgumentException){}
   bool confirmed=false;
   Apply(dir.Parent.FullName,stage,UpdateSource.Embedded(),home=>{confirmed=StartAndWait(home);});
   if(!confirmed)throw new IOException("Die App hat den Start nicht bestätigt. Bitte vor einer manuellen Wiederherstellung schließen.");
#if PROCESS_TEST
   File.WriteAllText(Path.Combine(stage,"StartOK.txt"),"OK");
#endif
   try{File.Delete(Path.Combine(stage,"update.zip"));}catch(IOException){}catch(UnauthorizedAccessException){}
  }catch(Exception e){
#if PROCESS_TEST
   File.WriteAllText(Path.Combine(stage,"Fehler.txt"),e.ToString());
   Environment.ExitCode=1;
#else
   MessageBox.Show("Update fehlgeschlagen. Prüfe den Programmordner und ggf. die Sicherung unter\n"+
    Path.Combine(stage,"Vorher")+"\n\n"+e.Message,"FX Post Forge");
#endif
  }
 }
#endif
}
