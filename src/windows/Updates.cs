using System;
using System.IO;
using System.Net;
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;

sealed class Updates {
 readonly string home, preference;
 readonly UpdateSource source;
 readonly Func<string,int,int,byte[]> get;
 byte[] manifest;
 ReleaseInfo offer;
 int checking;
 bool Automatic {get{
  if(!File.Exists(preference))return true;
  try{return File.ReadAllText(preference).Trim()=="1";}catch{return false;}
 }}
 public Updates(string dir,UpdateSource feed,Func<string,int,int,byte[]> download){
  home=dir;source=feed;get=download;preference=Path.Combine(dir,"Updatepruefung.txt");
 }
 public object Info(){
  return new{version=Forge.Version.ToString(),repository=source==null?"":source.Repository,automatic=Automatic};
 }
 public void SetAutomatic(bool enabled){Library.Atomic(preference,enabled?"1":"0");}
 public static byte[] Download(string url,int limit,int seconds){
  var req=(HttpWebRequest)WebRequest.Create(url);
  req.UserAgent="FXPostForge";req.AllowAutoRedirect=true;req.MaximumAutomaticRedirections=6;
  req.Timeout=req.ReadWriteTimeout=seconds*1000;
  req.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore);
  using(var timer=new Timer(s=>req.Abort(),null,seconds*1000,Timeout.Infinite))
  using(var res=(HttpWebResponse)req.GetResponse()){
   if(res.StatusCode!=HttpStatusCode.OK||res.ResponseUri.Scheme!="https"||res.ContentLength>limit)throw new InvalidDataException();
   using(var input=res.GetResponseStream())
   using(var output=new MemoryStream()){
    byte[] buffer=new byte[65536];int n;
    while((n=input.Read(buffer,0,buffer.Length))>0){
     if(output.Length+n>limit)throw new InvalidDataException();
     output.Write(buffer,0,n);
    }
    return output.ToArray();
   }
  }
 }
 public async Task<ReleaseInfo> Check(bool startup){
  if(source==null||(startup&&!Automatic))return null;
  if(Interlocked.Exchange(ref checking,1)!=0)throw new Exception("Eine Prüfung läuft bereits.");
  try{
   manifest=null;offer=null;
   var bytes=await Task.Run(()=>get(source.ManifestUrl,65536,12));
   ReleaseInfo r;
   try{r=source.Verify(bytes);}catch{throw new InvalidDataException("Die Update-Information ist ungültig oder nicht vertrauenswürdig.");}
   if(new Version(r.version)>Forge.Version){manifest=bytes;offer=r;}
   return offer;
  }catch(WebException){throw new IOException("Updatequelle nicht erreichbar. Bitte später erneut prüfen.");}
  finally{Interlocked.Exchange(ref checking,0);}
 }
 public void Install(string version){
  if(!String.Equals(Path.GetFileName(typeof(Forge).Assembly.Location),Forge.Exe,StringComparison.OrdinalIgnoreCase))
   throw new IOException("Die Anwendung muss für das Update FXPostForge.exe heißen.");
  var r=offer;
  if(r==null||r.version!=version)throw new Exception("Bitte zuerst erneut nach Updates suchen.");
  byte[] zip;
  try{zip=get(source.ZipUrl(r),r.size,120);}
  catch(WebException){throw new IOException("Download fehlgeschlagen. Bitte später erneut versuchen.");}
  UpdateSource.CheckPackage(r,zip);
  var stage=Path.Combine(home,"FX-Update-"+Guid.NewGuid().ToString("N"));
  Directory.CreateDirectory(stage);
  File.WriteAllBytes(Path.Combine(stage,"fx-update.json"),manifest);
  File.WriteAllBytes(Path.Combine(stage,"update.zip"),zip);
  string helper=Path.Combine(stage,"Aktualisieren.exe");
  using(var data=typeof(Forge).Assembly.GetManifestResourceStream("installer"))
  using(var file=File.Open(helper,FileMode.CreateNew,FileAccess.Write))data.CopyTo(file);
  using(var child=Process.Start(new ProcessStartInfo(helper,Process.GetCurrentProcess().Id.ToString()){
    WorkingDirectory=stage,UseShellExecute=false})){
   if(child==null)throw new IOException("Aktualisierung konnte nicht gestartet werden.");
  }
 }
}
