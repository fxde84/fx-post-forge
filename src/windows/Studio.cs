using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;

// Eigene Datei je Bibliothek. Der Austausch von Motivpaketen bleibt unabhängig.
public class PosterDraft {
 public string id, size, payload, saved;
}
public class PosterExport {
 public string key, id, size, platform, filename, time, posted;
 public bool preview;
}
public class StudioData {
 public int version;
 public List<PosterDraft> drafts=new List<PosterDraft>();
 public List<PosterExport> exports=new List<PosterExport>();
}
public partial class Library {
 string StudioFile {get{return Path.Combine(root,"Plakatstudio.json");}}
 public StudioData studio;
 public string studioError;
 static readonly string[] sizes={"1080x1440","1080x1350","1080x1920","1080x1080","1600x900","1080x566","1200x630"};
 static readonly string[] platforms={"PNG","Instagram","Facebook","TikTok","X","WhatsApp"};
 void ReadStudio(){
  try{
   if(!File.Exists(StudioFile)){studio=new StudioData{version=1};return;}
   var data=Json().Deserialize<StudioData>(File.ReadAllText(StudioFile,Utf));
   if(data==null||data.version!=1||data.drafts==null||data.exports==null||
      data.drafts.Any(d=>d==null||d.id==null||d.payload==null||d.saved==null)||
      data.exports.Any(e=>e==null||e.id==null||e.key==null||e.time==null||e.filename==null))
    throw new InvalidDataException();
   studio=data;
  }catch{
   studio=null;studioError="Plakatstudio.json konnte nicht gelesen werden. Entwürfe und Exportarchiv sind gesperrt. Bitte prüfe die Datei oder stelle eine Sicherung wieder her.";
  }
 }
 public void CheckStudio(){
  if(studio==null)throw new Exception(studioError);
 }
 void CheckPoster(string id,string size){
  CheckStudio();
  if(!state.items.Any(x=>x.id==id)||!sizes.Contains(size))throw new Exception("Unbekanntes Motiv oder Format.");
 }
 void WriteStudio(){
  var text=Json().Serialize(studio);
  if(text.Length>32000000)throw new Exception("Das Plakatarchiv ist zu groß.");
  Atomic(StudioFile,text);
 }
 static string Now(){return DateTime.UtcNow.ToString("o");}
 public PosterDraft SavePoster(string id,string size,string payload){
  CheckPoster(id,size);
  if(String.IsNullOrEmpty(payload)||payload.Length>100000||!(Json().DeserializeObject(payload) is Dictionary<string,object>))
   throw new Exception("Ungültiger Plakatentwurf.");
  var entry=new PosterDraft{id=id,size=size,payload=payload,saved=Now()};
  var old=studio.drafts;
  studio.drafts=old.Where(d=>d.id!=id||d.size!=size).ToList();
  studio.drafts.Add(entry);
  try{WriteStudio();}catch{studio.drafts=old;throw;}
  return entry;
 }
 public PosterExport SavePng(string id,string size,string platform,string title,string payload){
  CheckPoster(id,size);
  if(!platforms.Contains(platform))throw new Exception("Unbekannte Plattform.");
  var bytes=Convert.FromBase64String(payload);
  if(bytes.Length<24||BitConverter.ToUInt32(bytes,0)!=0x474e5089 ||
     System.Net.IPAddress.NetworkToHostOrder(BitConverter.ToInt32(bytes,16))+"x"+
     System.Net.IPAddress.NetworkToHostOrder(BitConverter.ToInt32(bytes,20))!=size)
   throw new Exception("Die PNG-Größe stimmt nicht mit der Auswahl überein.");
  var dest=Export(title,".png",s=>s.Write(bytes,0,bytes.Length));
  var entry=new PosterExport{key=Guid.NewGuid().ToString("N"),id=id,size=size,platform=platform,filename=Path.GetFileName(dest),time=Now()};
  // Ein kleines Vorschaubild bleibt auch bei verschobenem Export verfügbar.
  try{
   var dir=Path.Combine(root,"Plakatvorschauen");
   Directory.CreateDirectory(dir);
   using(var stream=new MemoryStream(bytes,false))
   using(var image=System.Drawing.Image.FromStream(stream)){
    double scale=480.0/Math.Max(image.Width,image.Height);
    using(var thumb=new System.Drawing.Bitmap((int)Math.Round(image.Width*scale),(int)Math.Round(image.Height*scale))){
     using(var g=System.Drawing.Graphics.FromImage(thumb)){
      g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
      g.DrawImage(image,0,0,thumb.Width,thumb.Height);
     }
     using(var file=new FileStream(Path.Combine(dir,entry.key+".preview"),FileMode.CreateNew,FileAccess.Write))
      thumb.Save(file,System.Drawing.Imaging.ImageFormat.Jpeg);
     entry.preview=true;
    }
   }
  }catch(Exception){entry.preview=false;}
  studio.exports.Add(entry);
  try{WriteStudio();}
  catch(Exception e){
   studio.exports.Remove(entry);
   throw new Exception("PNG gespeichert unter "+dest+". Der Archiveintrag fehlt. "+e.Message);
  }
  return entry;
 }
 public PosterExport MarkPosted(string key,bool posted){
  CheckStudio();
  var entry=studio.exports.Single(e=>e.key==key);
  var old=entry.posted;entry.posted=posted?Now():null;
  try{WriteStudio();}catch{entry.posted=old;throw;}
  return entry;
 }
}
public class DesignPreset {
 public string key, title, size, payload, thumbnail;
}
public class DesignCollection {
 public int version;
 public List<DesignPreset> items=new List<DesignPreset>();
}
public partial class Library {
 string DesignsFile {get{return Path.Combine(root,"Plakatvorlagen.json");}}
 public DesignCollection designs;
 public string designError;
 void ReadDesigns(){
  try{
   if(!File.Exists(DesignsFile)){designs=new DesignCollection{version=1};return;}
   var c=Json().Deserialize<DesignCollection>(File.ReadAllText(DesignsFile,Utf));
   if(c==null||c.version!=1||c.items==null||c.items.Any(x=>x==null||x.key==null||x.title==null||x.payload==null||!sizes.Contains(x.size))||
      c.items.Select(x=>x.key).Distinct().Count()!=c.items.Count)throw new InvalidDataException();
   designs=c;
  }catch{designs=null;designError="Plakatvorlagen.json ist nicht lesbar. Bitte prüfe die Datei vor dem Speichern.";}
 }
 public DesignCollection ChangeDesign(string key,string title,string size,string payload,string thumbnail,bool remove){
  if(designs==null)throw new Exception(designError);
  var list=new DesignCollection{version=1,items=designs.items.Where(x=>x.key!=key).ToList()};
  if(!String.IsNullOrEmpty(key)&&list.items.Count==designs.items.Count)throw new Exception("Die Vorlage ist nicht mehr vorhanden.");
  if(!remove){
   title=(title??"").Trim();
   if(title.Length<1||title.Length>60||title.Any(Char.IsControl))throw new Exception("Bitte einen Namen mit 1 bis 60 Zeichen wählen.");
   if(list.items.Any(x=>String.Equals(x.title,title,StringComparison.OrdinalIgnoreCase)))throw new Exception("Dieser Vorlagenname ist bereits vergeben.");
   if(!sizes.Contains(size)||String.IsNullOrEmpty(payload)||payload.Length>100000||!(Json().DeserializeObject(payload) is Dictionary<string,object>)||
      thumbnail==null||thumbnail.Length>120000||!thumbnail.StartsWith("data:image/jpeg;base64,"))throw new Exception("Ungültige Vorlage.");
   list.items.Insert(0,new DesignPreset{key=String.IsNullOrEmpty(key)?Guid.NewGuid().ToString("N"):key,title=title,size=size,payload=payload,thumbnail=thumbnail});
  }
  var encoded=Json().Serialize(list);
  if(encoded.Length>20000000)throw new Exception("Zu viele Vorlagen. Bitte zuerst eine nicht mehr benötigte Vorlage entfernen.");
  Atomic(DesignsFile,encoded);
  designs=list;return list;
 }
}