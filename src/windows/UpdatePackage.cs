using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Web.Script.Serialization;

#pragma warning disable 0649
sealed class SignedInfo {public string data,signature;}
sealed class ReleaseInfo {
 public string product,repository,version,notes,sha256;
 public int size;
}
#pragma warning restore 0649

// Only the embedded public certificate and repository are trusted. A release
// cannot supply a different download host, filename or executable command.
sealed class UpdateSource {
 public readonly string Repository;
 readonly byte[] certificate;
 public const int Limit=64*1024*1024;
 public static UpdateSource Embedded(){
  using(var reader=new StreamReader(typeof(Forge).Assembly.GetManifestResourceStream("source"))){
   var repo=reader.ReadLine();
   if(String.IsNullOrEmpty(repo))return null;
   return new UpdateSource(repo,Convert.FromBase64String(reader.ReadLine()));
  }
 }
 public UpdateSource(string repo,byte[] cert){Repository=repo;certificate=cert;}
 public string ManifestUrl {get{return "https://github.com/"+Repository+"/releases/latest/download/fx-update.json";}}
 public string ZipUrl(ReleaseInfo r){return "https://github.com/"+Repository+"/releases/download/v"+r.version+"/FXPostForge-Leer-Windows-x64.zip";}
 public ReleaseInfo Verify(byte[] manifest){
  if(manifest.Length>65536)throw new InvalidDataException();
  var js=new JavaScriptSerializer{MaxJsonLength=65536,RecursionLimit=6};
  var wrapper=js.Deserialize<SignedInfo>(Encoding.UTF8.GetString(manifest));
  var bytes=Convert.FromBase64String(wrapper.data);
  using(var cert=new X509Certificate2(certificate))
  using(var rsa=cert.GetRSAPublicKey()){
   if(!rsa.VerifyData(bytes,Convert.FromBase64String(wrapper.signature),HashAlgorithmName.SHA256,RSASignaturePadding.Pkcs1))
    throw new InvalidDataException();
  }
  var r=js.Deserialize<ReleaseInfo>(Encoding.UTF8.GetString(bytes));
  Version version;
  if(r.product!="FXPostForge-Windows-x64"||r.repository!=Repository||
   !Version.TryParse(r.version,out version)||version.Revision<0||version.ToString()!=r.version||
   r.size<1||r.size>Limit||r.sha256==null||r.sha256.Length!=64||String.IsNullOrWhiteSpace(r.notes)||r.notes.Length>4000)
   throw new InvalidDataException();
  return r;
 }
 public static void CheckPackage(ReleaseInfo r,byte[] zip){
  using(var sha=SHA256.Create()){
   if(new Version(r.version)<=Forge.Version||zip.Length!=r.size||
      !String.Equals(BitConverter.ToString(sha.ComputeHash(zip)).Replace("-",""),r.sha256,StringComparison.OrdinalIgnoreCase))
    throw new InvalidDataException("Das Updatepaket passt nicht zur signierten Freigabe.");
  }
 }
}
