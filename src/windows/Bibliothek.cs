using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Web.Script.Serialization;

public class Motiv {
 public string id, fileName, cat, subject, title, caption, palette, tags;
 public string[][] posts;
 public bool sample;
 public void Check() {
  if(posts==null || posts.Length<1 || posts.Length>3 ||
    posts.Any(row=>row==null||row.Length!=3||row.Any(s=>s==null||s.Length>20000)))
    throw new Exception(fileName+" braucht 1 bis 3 Varianten mit jeweils Post, Kurztext und Sticker.");
  if((title??"").Length>180 || (cat??"").Length>80 || (subject??"").Length>80 || (caption??"").Length>20000 || (tags??"").Length>2000)
    throw new Exception("Zu lange Angaben bei "+fileName);
 }
}
public class Profile {
 public string nick="", twitch="", color="indigo", output="";
 public bool examples=true;
}
public class Catalog {
 public List<Motiv> items=new List<Motiv>();
 public Profile profile=new Profile();
 public List<string> topics=new List<string>();
 public static string TopicName(string s){
  string name=Regex.Replace((s??"").Normalize().Trim(),@"\s+"," ");
  if(name.Length==0||name.Length>80||name.Any(char.IsControl))throw new Exception("Bitte einen Themennamen mit 1 bis 80 Zeichen eingeben.");
  return name;
 }
 public string Find(string name){
  return topics.FirstOrDefault(t=>string.Equals(t,name,StringComparison.OrdinalIgnoreCase));
 }
 public string Ensure(string input,bool mustBeNew=false){
  string name=TopicName(input),known=Find(name);
  if(known!=null){
   if(mustBeNew)throw new Exception("Das Thema „"+known+"“ ist schon vorhanden. Wähle es in der Liste aus.");
   return known;
  }
  topics.Add(name);return name;
 }
 public void Bind(Motiv m){
  m.cat=Ensure(string.IsNullOrWhiteSpace(m.cat)?"Allgemein":m.cat);
  // Ein späteres Umsortieren darf die Plakatvorlage nicht umbenennen.
  if(string.IsNullOrWhiteSpace(m.subject))m.subject=m.cat;
 }
}
public class Batch {
 public List<Motiv> rows=new List<Motiv>();
 public List<Motiv> updates=new List<Motiv>();
 public Dictionary<string,byte[]> images=new Dictionary<string,byte[]>();
 public int duplicates, plain;
}
public partial class Library {
 public static JavaScriptSerializer Json(){return new JavaScriptSerializer{MaxJsonLength=80000000,RecursionLimit=20};}
 public static readonly UTF8Encoding Utf=new UTF8Encoding(false,true);
 public static void Atomic(string dest,string content) {
  string tmp=dest+"."+Guid.NewGuid().ToString("N")+".tmp";
  try{
   File.WriteAllText(tmp,content,Utf);
   if(File.Exists(dest))File.Replace(tmp,dest,null);
   else File.Move(tmp,dest);
  }finally{if(File.Exists(tmp))File.Delete(tmp);}
 }
 public readonly string root;
 public Catalog state;
 string Index {get{return Path.Combine(root,"Bibliothek.json");}}
 public string Output { get{return string.IsNullOrWhiteSpace(state.profile.output)?Path.Combine(root,"Exporte"):state.profile.output;} }
 public string ImageFile(string key){
  if(!Regex.IsMatch(key,@"\A[a-f0-9]{64}\.(png|jpg|webp)\z"))throw new Exception("Ungültige Bildkennung.");
  return Path.Combine(root,"Bilder",key);
 }
 public Library(string path,string sampleFile){
  root=Path.GetFullPath(path);ReadStudio();ReadDesigns();
  Directory.CreateDirectory(Path.Combine(root,"Bilder"));
  if(File.Exists(Index)){
   state=Json().Deserialize<Catalog>(File.ReadAllText(Index,Utf));
   foreach(var row in state.items){
    state.Bind(row);
    row.Check();
    if(!File.Exists(ImageFile(row.id)))throw new Exception("Bild fehlt in der Bibliothek: "+row.fileName);
   }
  }else{
   state=new Catalog();
   if(File.Exists(sampleFile)){
    var b=Read(sampleFile);
    foreach(var m in b.rows)m.sample=true;
    Commit(b,"");
   }else Save(state);
  }
 }
 public void Save(Catalog c){Atomic(Index,Json().Serialize(c));state=c;}
 public Catalog Copy(){var js=Json();return js.Deserialize<Catalog>(js.Serialize(state));}
 public object View(){return new {items=state.items,topics=state.topics,profile=state.profile,root=root,output=Output,studio=studio,studioError=studioError,designs=designs,designError=designError};}
 public void ChangeTopic(string action,string source,string target,string[] ids){
  var c=Copy();
  if(action=="topicAdd")c.Ensure(target,true);
  else{
   var from=c.Find(source);
   if(from==null)throw new Exception("Das Thema existiert nicht mehr.");
   var members=c.items.Where(m=>m.cat==from).ToList();
   if(action=="topicRename"){
    string name=Catalog.TopicName(target),other=c.Find(name);
    if(other!=null&&other!=from)throw new Exception("Der Themenname ist schon vergeben.");
    c.topics[c.topics.IndexOf(from)]=name;
    foreach(var m in members)m.cat=name;
   }else if(action=="topicRemove"){
    if(members.Count!=0)throw new Exception("Bitte zuerst alle Motive in ein anderes Thema verschieben.");
    c.topics.Remove(from);
   }else if(action=="topicMove"){
    string to=c.Find(target);
    if(to==null||to==from)throw new Exception("Bitte ein anderes Zielthema wählen.");
    var selected=new HashSet<string>(ids??new string[0]);
    var moving=members.Where(m=>selected.Contains(m.id)).ToList();
    if(moving.Count==0||moving.Count!=selected.Count)throw new Exception("Bitte die Motivauswahl prüfen.");
    foreach(var m in moving)m.cat=to;
   }else throw new Exception("Unbekannte Themenaktion.");
  }
  Save(c);
 }
 static bool ImageName(string name){return Regex.IsMatch(name,@"\.(png|jpe?g|webp)\z",RegexOptions.IgnoreCase);}
 static string Normalize(string name){
  var s=name.Replace('\\','/').Normalize();
  if(s.Length>500||s.Split('/').Any(n=>n==""||n==".."||n=="."||n.Length>200||n.IndexOfAny(Path.GetInvalidFileNameChars())>=0))
    throw new Exception("Unzulässiger Pfad im Paket: "+s);
  return s;
 }
 static string Key(byte[] bytes,string file) {
  var ext=Path.GetExtension(file).ToLowerInvariant();
  if(ext==".jpeg")ext=".jpg";
  if(bytes.Length<16||!(ext==".png"&&BitConverter.ToUInt32(bytes,0)==0x474e5089 ||
    ext==".jpg"&&bytes[0]==255&&bytes[1]==216&&bytes[2]==255 ||
    ext==".webp"&&Encoding.ASCII.GetString(bytes,0,4)=="RIFF"&&Encoding.ASCII.GetString(bytes,8,4)=="WEBP"))
    throw new Exception("Bildformat passt nicht zur Datei: "+file);
  using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","").ToLowerInvariant()+ext;
 }
 // ZIP-Einträge werden nur gelesen. Für die Zieldatei zählt allein der Bildinhalt.
 public Batch Read(string source){
  var files=new Dictionary<string,byte[]>(StringComparer.OrdinalIgnoreCase);
  long total=0;
  Action<string,long,Func<Stream>> add=(name,length,open)=>{
   if(!ImageName(name)&&!Path.GetFileName(name).Equals("Texte.json",StringComparison.OrdinalIgnoreCase))return;
   var key=Normalize(name);
   if(files.ContainsKey(key))throw new Exception("Doppelter Dateiname: "+key);
   if(files.Count>=1000||length<1||length>(ImageName(name)?32:4)*1048576L||(total+=length)>512*1048576L)
    throw new Exception("Paket zu groß oder leere Datei. Maximal 512 MB insgesamt und 32 MB pro Bild.");
   using(var input=open()){
    byte[] buf=new byte[(int)length];int p=0;
    while(p<length){int got=input.Read(buf,p,buf.Length-p);if(got<1)throw new Exception("Unvollständige Datei: "+key);p+=got;}
    if(input.ReadByte()!=-1)throw new Exception("Falsche Größenangabe: "+key);
    files.Add(key,buf);
   }
  };
  if(Directory.Exists(source)){
   var dir=new DirectoryInfo(source);
   Action<DirectoryInfo,string,int> scan=null;
   scan=(d,prefix,depth)=>{
    if(depth>10)throw new Exception("Zu viele Unterordner.");
    foreach(var f in d.EnumerateFileSystemInfos()){
     if((f.Attributes&FileAttributes.ReparsePoint)!=0)continue;
     var sub=f as DirectoryInfo;
     if(sub!=null){
      if(sub.Name!="__MACOSX"&&sub.FullName!=root)scan(sub,prefix+f.Name+"/",depth+1);
     }else add(prefix+f.Name,((FileInfo)f).Length,()=>File.OpenRead(f.FullName));
    }
   };
   scan(dir,"",0);
  }else if(ImageName(source))add(Path.GetFileName(source),new FileInfo(source).Length,()=>File.OpenRead(source));
  else using(var zip=ZipFile.OpenRead(source)){
   if(zip.Entries.Count>5000)throw new Exception("Zu viele ZIP-Einträge.");
   foreach(var e in zip.Entries)if(!e.FullName.StartsWith("__MACOSX/")&&!e.Name.StartsWith("._"))add(e.FullName,e.Length,e.Open);
  }
  var meta=new Dictionary<string,Motiv>(StringComparer.OrdinalIgnoreCase);
  foreach(var pair in files.Where(k=>!ImageName(k.Key))){
   var prefix=pair.Key.Substring(0,pair.Key.LastIndexOf('/')+1);
   Dictionary<string,Motiv> entries;
   try{entries=Json().Deserialize<Dictionary<string,Motiv>>(Utf.GetString(pair.Value).TrimStart('\uFEFF'));}
   catch{throw new Exception(pair.Key+" ist keine gültige Zuordnung. Bitte UTF-8 und das Beispielformat verwenden.");}
   if(entries==null)throw new Exception("Leere Zuordnung in "+pair.Key);
   foreach(var item in entries){
    var key=Normalize(prefix+item.Key);
    if(!files.ContainsKey(key)||!ImageName(key))throw new Exception("Bild aus "+pair.Key+" fehlt: "+item.Key);
    if(meta.ContainsKey(key)||item.Value==null)throw new Exception("Uneindeutige Zuordnung: "+key);
    meta.Add(key,item.Value);
   }
  }
  var result=new Batch();
  var existing=new HashSet<string>(state.items.Select(m=>m.id));
  foreach(var pair in files.Where(k=>ImageName(k.Key)).OrderBy(k=>k.Key)){
   string name=Path.GetFileName(pair.Key),code=Key(pair.Value,name);
   Motiv row;
   if(!meta.TryGetValue(pair.Key,out row)){
    if(meta.Count>0||files.Keys.Any(f=>!ImageName(f)))throw new Exception("Text fehlt für "+pair.Key+". Bitte den Dateinamen in Texte.json prüfen.");
    row=new Motiv();result.plain++;
   }
   row.fileName=name;row.id=code;row.sample=false;
   if(string.IsNullOrWhiteSpace(row.title))row.title=Path.GetFileNameWithoutExtension(name);
   if(string.IsNullOrWhiteSpace(row.cat))row.cat=Path.GetFileName(Path.GetDirectoryName(pair.Key))??"";
   if(string.IsNullOrWhiteSpace(row.cat))row.cat="Allgemein";
   row.cat=Catalog.TopicName(row.cat);
   row.cat=state.Find(row.cat)??row.cat;
   if(row.posts==null&&meta.Count==0)row.posts=new[]{new[]{"Wir sind live! Komm vorbei.","Jetzt live!","Zuschauen"},new[]{"Wer ist heute dabei?","Sei dabei!","Mitmachen"},new[]{"Los geht’s! Ich freue mich auf euch.","Der Stream läuft.","Zum Stream"}};
   row.Check();
   if(existing.Contains(code)){
    if(meta.Count>0){
     var old=state.items.First(m=>m.id==code);
     var js=Json();
     if((old.sample&&!state.profile.examples)||old.caption!=row.caption||js.Serialize(old.posts)!=js.Serialize(row.posts)){
      if(result.updates.Any(m=>m.id==code))throw new Exception("Mehrere Textsätze für dasselbe Bild: "+name);
      result.updates.Add(row);continue;
     }
    }
    result.duplicates++;continue;
   }
   if(result.images.ContainsKey(code))throw new Exception("Dasselbe Bild ist mehrfach im Paket: "+name);
   result.rows.Add(row);result.images.Add(code,pair.Value);
  }
  if(result.rows.Count+result.duplicates+result.updates.Count==0)throw new Exception("Keine PNG-, JPG- oder WebP-Bilder gefunden.");
  return result;
 }
 public void Commit(Batch b,string category,bool update=false,bool create=false){
  var c=Copy();
  var target=b.rows.Count==0||(!create&&string.IsNullOrWhiteSpace(category))?null:c.Ensure(category,create);
  if(update)foreach(var row in b.updates){
   var current=c.items.Single(m=>m.id==row.id);
   current.posts=row.posts;current.caption=row.caption;current.sample=false;
  }
  foreach(var m in b.rows){
   if(target!=null)m.cat=target;
   c.Bind(m);
   m.Check();
   var dest=ImageFile(m.id);
   if(!File.Exists(dest)){
    string tmp=dest+"."+Guid.NewGuid().ToString("N");
    try{File.WriteAllBytes(tmp,b.images[m.id]);File.Move(tmp,dest);}
    finally{if(File.Exists(tmp))File.Delete(tmp);}
   }
   c.items.Add(m);
  }
  Save(c);
 }
 public string Export(string title,string ext,Action<Stream> write){
  string stem=Regex.Replace(title,@"[^\p{L}\p{N}._ -]","-").Trim(' ','.');
  if(stem.Length>90)stem=stem.Substring(0,90);
  if(stem==""||Regex.IsMatch(stem,@"^(aux|prn|con|nul|com\d|lpt\d)(\.|$)",RegexOptions.IgnoreCase))stem="Katalog-"+stem;
  Directory.CreateDirectory(Output);
  string dest=Path.Combine(Output,stem+ext);
  for(int n=2;File.Exists(dest);n++)dest=Path.Combine(Output,stem+" ("+n+")"+ext);
  using(var stream=new FileStream(dest,FileMode.CreateNew,FileAccess.Write)){
   try{write(stream);}catch{stream.Close();File.Delete(dest);throw;}
  }
  return dest;
 }
 public string Pack(){
  var chosen=state.items.Where(m=>!m.sample||state.profile.examples).ToList();
  if(chosen.Count==0)throw new Exception("Keine Motive zum Exportieren.");
  long size=chosen.Sum(m=>new FileInfo(ImageFile(m.id)).Length);
  if(chosen.Count>999||size>508*1048576L)throw new Exception("Bibliothek zu groß für ein einzelnes Importpaket.");
  return Export("Motivpaket-"+DateTime.Now.ToString("yyyy-MM-dd"),".zip",stream=>{
   using(var zip=new ZipArchive(stream,ZipArchiveMode.Create,true,Utf)){
    var texts=new Dictionary<string,object>();int i=0;
    foreach(var m in chosen){
     string filename=(++i).ToString("000")+"/"+Normalize(m.fileName);
     using(var dest=zip.CreateEntry(filename,CompressionLevel.NoCompression).Open())
     using(var src=File.OpenRead(ImageFile(m.id)))src.CopyTo(dest);
     texts.Add(filename,new{m.cat,m.subject,m.title,m.tags,m.caption,m.palette,m.posts});
    }
    var buf=Utf.GetBytes(Json().Serialize(texts));
    if(buf.Length>4194304)throw new Exception("Zu viel Text für eine einzelne Texte.json.");
    using(var dest=zip.CreateEntry("Texte.json").Open())dest.Write(buf,0,buf.Length);
   }
  });
 }
}
