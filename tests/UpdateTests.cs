using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.IO.Compression;
using System.Diagnostics;
using System.Net;
using System.Web.Script.Serialization;

static class UpdateTests {
 static void Check(bool ok,string name){
  if(!ok)throw new Exception(name);
  Console.WriteLine("OK "+name);
 }
 static void Reject(Action action,string name){
  try{action();}catch(InvalidDataException){Check(true,name);return;}
  throw new Exception(name);
 }
 static void Packages(string root,string local){
  foreach(bool empty in new[]{true,false}){
   string dir=Path.Combine(root,empty?"Leer":"Beispiele");
   ZipFile.ExtractToDirectory(Path.Combine(local,empty?"FXPostForge-Leer-Windows-x64.zip":"FXPostForge-Windows-x64.zip"),dir);
   var app=Assembly.LoadFile(Path.Combine(dir,Forge.Exe));
   Check(app.GetName().Version>Forge.Version&&File.ReadAllText(Path.Combine(local,"ui.html"))==
    new StreamReader(app.GetManifestResourceStream("ui")).ReadToEnd(),"Version und Oberfläche");
   Check(String.IsNullOrWhiteSpace(new StreamReader(app.GetManifestResourceStream("source")).ReadToEnd()),"Offline-Build");
   foreach(string key in new[]{"icon.png","logo.png","installer"})Check(app.GetManifestResourceStream(key).Length>1000,key);
   var type=app.GetType("Library",true);
   var library=Activator.CreateInstance(type,Path.Combine(dir,"Katalogdaten"),Path.Combine(dir,"Beispielpaket.zip"));
   object view=type.GetMethod("View").Invoke(library,null);
   object items=view.GetType().GetProperty("items").GetValue(view,null);
   Check(((System.Collections.ICollection)items).Count==(empty?0:2),"Erststart "+dir);
  }
 }
 public static void Main(string[] args){
  string root=args[0],build=args[1];
  Packages(root,args[2]);
  var source=UpdateSource.Embedded();
  byte[] manifest=File.ReadAllBytes(Path.Combine(build,"fx-update.json"));
  byte[] zip=File.ReadAllBytes(Path.Combine(build,"FXPostForge-Leer-Windows-x64.zip"));
  int calls=0;
  Func<string,int,int,byte[]> fake=(url,limit,seconds)=>{
   if(!url.EndsWith("/releases/latest/download/fx-update.json"))throw new Exception("URL");
   calls++;return manifest;
  };
  var client=new Updates(root,source,fake);
  var r=client.Check(true).GetAwaiter().GetResult();
  Check(calls==1&&r!=null&&r.notes.Contains("Prüfung"),"Startprüfung mit signiertem Hinweis");
  client.SetAutomatic(false);
  client=new Updates(root,source,fake);
  Check(client.Check(true).GetAwaiter().GetResult()==null&&calls==1,"Startprüfung aus nach Neustart");
  Check(client.Check(false).GetAwaiter().GetResult()!=null&&calls==2,"Manuelle Prüfung");
  Check(new Updates(root,null,fake).Check(false).GetAwaiter().GetResult()==null&&calls==2,"Ohne Quelle kein Netz");
  try{
   new Updates(root,source,(url,n,t)=>{throw new WebException();}).Check(false).GetAwaiter().GetResult();
   throw new Exception("Netzfehler");
  }catch(IOException){Check(true,"Netzfehler abgefangen");}
  var js=new JavaScriptSerializer();
  var invalid=js.Deserialize<SignedInfo>(System.Text.Encoding.UTF8.GetString(manifest));
  invalid.signature=(invalid.signature[0]=='A'?"B":"A")+invalid.signature.Substring(1);
  Reject(()=>source.Verify(System.Text.Encoding.UTF8.GetBytes(js.Serialize(invalid))),"Falsche Signatur verworfen");
  zip[300]^=1;Reject(()=>UpdateSource.CheckPackage(r,zip),"Veränderte ZIP verworfen");zip[300]^=1;
  string newVersion=r.version;
  r.version=Forge.Version.ToString();
  Reject(()=>UpdateSource.CheckPackage(r,zip),"Gleiche Version verworfen");
  r.version="1.0.0.0";Reject(()=>UpdateSource.CheckPackage(r,zip),"Downgrade verworfen");
  foreach(string mode in new[]{"Abbruch","Gesperrt","Erfolg"}){
   string home=Path.Combine(root,mode),stage=Path.Combine(home,"FX-Update-Test");
   Directory.CreateDirectory(stage);
   Directory.CreateDirectory(Path.Combine(home,"Katalogdaten"));
   string exe=Path.Combine(home,Forge.Exe);
   File.Copy(Assembly.GetExecutingAssembly().Location,exe);
   string[] keep={"Katalogdaten/Bibliothek.json","Katalogdaten/Plakatstudio.json","Katalogdaten/Plakatvorlagen.json","Speicherort.txt","Updatepruefung.txt","Beispielpaket.zip"};
   foreach(string f in keep)File.WriteAllText(Path.Combine(home,f),"unverändert");
   File.WriteAllBytes(Path.Combine(stage,"fx-update.json"),manifest);
   File.WriteAllBytes(Path.Combine(stage,"update.zip"),zip);
   if(mode=="Gesperrt")Directory.CreateDirectory(Path.Combine(home,"WebView2Loader.dll"));
   bool failed=false,launched=false;
   try{Installer.Apply(home,stage,source,path=>{
    launched=true;if(mode=="Abbruch")throw new IOException("Simulierter Startfehler");
   });}catch(IOException){failed=true;}
   Check(failed==(mode!="Erfolg")&&launched==(mode!="Gesperrt")&&
    FileVersionInfo.GetVersionInfo(exe).FileVersion==(failed?Forge.Version.ToString():newVersion),mode+" Dateitausch und Rückkehr");
   if(!failed)Check(File.Exists(Path.Combine(stage,"Vorher",Forge.Exe)),"Vorversion gesichert");
   Check(keep.All(f=>File.ReadAllText(Path.Combine(home,f))=="unverändert"),"Bibliothek, Vorlagen und Speicherort unverändert");
  }
 }
}
