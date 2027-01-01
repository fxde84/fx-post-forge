using System;
using System.IO;
using System.Threading;
static class UpdateProcessTest {
 public static void Main(string[] args){
  var home=AppDomain.CurrentDomain.BaseDirectory;
  using(var guard=new Mutex(false,@"Local\"+Forge.Instance)){
   if(!Forge.TryEnter(guard)){Environment.ExitCode=2;return;}
   try{
#if NEW_VERSION
   if(args.Length!=1||args[0]!=Forge.RestartArgument){Environment.ExitCode=3;return;}
   if(File.Exists(Path.Combine(home,"Startfehler.test"))){
    if(File.Exists(Path.Combine(home,"Verzoegert.test")))Thread.Sleep(5200);
    Environment.ExitCode=1;return;
   }
   if(!Forge.HelperWaiting(true)){Environment.ExitCode=4;return;}
   File.WriteAllText(Path.Combine(home,"Neustart.txt"),Forge.Version.ToString());
#else
   var source=UpdateSource.Embedded();
   var client=new Updates(home,source,(url,n,t)=>{
    if(url==source.ManifestUrl)return File.ReadAllBytes(Path.Combine(home,"fx-update.json"));
    if(url.EndsWith("/FXPostForge-Leer-Windows-x64.zip"))return File.ReadAllBytes(Path.Combine(home,"FXPostForge-Leer-Windows-x64.zip"));
    throw new Exception("URL");
   });
   var r=client.Check(true).GetAwaiter().GetResult();
   client.Install(r.version);
#endif
   }finally{guard.ReleaseMutex();}
  }
 }
}
