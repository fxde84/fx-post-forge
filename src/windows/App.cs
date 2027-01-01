using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Drawing;
using System.Windows.Forms;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

#pragma warning disable 0649
class Request {
 public int seq;
 public string action, nick, twitch, color, id, category, title, payload, caption, size, platform, key, thumbnail;
 public string[][] posts;
 public string[] ids;
 public bool posted,examples,update,create;
}
#pragma warning restore 0649
class App:Form {
#if TEST
 const string instance="SocialMediaKatalogTest_v18";
#else
 const string instance=Forge.Instance;
#endif
 const string url="https://katalog.invalid/";
 static readonly string home=Application.StartupPath, preference=Path.Combine(home,"Speicherort.txt"), defaults=Path.Combine(home,"Katalogdaten"), examples=Path.Combine(home,"Beispielpaket.zip");
 Library lib;
 readonly Updates updates=new Updates(home,UpdateSource.Embedded(),Updates.Download);
 Batch pending;
 WebView2 web=new WebView2{Dock=DockStyle.Fill};
 bool busy=false,checkingClose=false,allowClose=false;
 static bool afterUpdate;
 static bool ShowStartError(){
  return !afterUpdate||!Forge.HelperWaiting(false);
 }
 [STAThread] static void Main(string[] args){
  afterUpdate=args.Length==1&&args[0]==Forge.RestartArgument;
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  using(var guard=new Mutex(false,"Local\\"+instance)){
   if(!Forge.TryEnter(guard)){
    if(!afterUpdate)MessageBox.Show("FX Post Forge oder der bisherige Social-Media-Katalog ist bereits geöffnet.");
    else Environment.ExitCode=1;
    return;
   }
   try{Application.Run(new App());}finally{guard.ReleaseMutex();}
  }
 }
 public App(){
  Text="FX Post Forge";Width=1440;Height=940;MinimumSize=new Size(850,620);
  StartPosition=FormStartPosition.CenterScreen;BackColor=Color.FromArgb(21,23,33);
  Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  Controls.Add(web);
  Shown+=async (sender,e)=>await Init();
  FormClosing+=ConfirmClose;
 }
 async Task<bool> PendingEdits(){
  var query=web.CoreWebView2.ExecuteScriptAsync("typeof hasUnsavedChanges==='function' && hasUnsavedChanges()");
  if(await Task.WhenAny(query,Task.Delay(5000))!=query)return true;
  return await query!="false";
 }
 async void ConfirmClose(object sender,FormClosingEventArgs e){
  if(allowClose)return;
  if(busy||checkingClose){e.Cancel=true;return;}
  if(e.CloseReason!=CloseReason.UserClosing||web.CoreWebView2==null)return;
  e.Cancel=true;checkingClose=true;web.Enabled=false;
  bool ask=true;
  try{ask=await PendingEdits();}
  catch(Exception){/* Bei nicht antwortender Oberfläche nachfragen. */}
  if(IsDisposed)return;
  checkingClose=false;web.Enabled=true;
  if(busy)return;
  if(ask&&MessageBox.Show(this,"Ungesicherte Plakatentwürfe oder Posting-Texte können verloren gehen. FX Post Forge schließen?",Text,
    MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
  allowClose=true;
  BeginInvoke(new Action(Close));
 }
 string ChooseReplacement(Exception failure){
  if(MessageBox.Show(this,"Die Bibliothek konnte nicht geöffnet werden.\n\n"+failure.Message+
    "\n\nEine andere Bibliothek wählen? Mit Nein wird die App geschlossen.",Text,MessageBoxButtons.YesNo,
    MessageBoxIcon.Warning)!=DialogResult.Yes)return null;
  return Folder("Anderen Bibliotheksordner oder dessen Katalogdaten wählen.");
 }
 async Task<Library> OpenLibrary(string root,Func<Exception,string> choose){
  bool replacement=false;
  while(true){
   Library opened;
   try{opened=await Task.Run(()=>new Library(root,examples));}
   catch(Exception failure){
    if(afterUpdate||choose==null)throw;
    var parent=choose(failure);
    if(parent==null)return null;
    root=CatalogFolder(parent);replacement=true;continue;
   }
   if(replacement)Library.Atomic(preference,root==defaults?".":root);
   return opened;
  }
 }
 static string CatalogFolder(string parent){
  return string.Equals(Path.GetFileName(parent),"Katalogdaten",StringComparison.OrdinalIgnoreCase)?parent:Path.Combine(parent,"Katalogdaten");
 }
 async Task Init(){
  try{
   string root=File.Exists(preference)?File.ReadAllText(preference).Trim():defaults;
   if(root==".")root=defaults;
   if(root!=defaults&&!Directory.Exists(root)){
    if(!afterUpdate)MessageBox.Show("Der gewählte Ordner ist nicht erreichbar. Die lokale Bibliothek wird geöffnet. Unter Einstellungen → Speicherorte kannst du den Speicherort neu wählen.");
    root=defaults;
   }
#if TEST
   lib=await OpenLibrary(root,null);
#else
   lib=await OpenLibrary(root,ChooseReplacement);
#endif
   if(lib==null){allowClose=true;Close();return;}
   var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Path.GetTempPath(),instance+"-WebView2"));
   await web.EnsureCoreWebView2Async(env);
   var w=web.CoreWebView2;
   w.Settings.AreDefaultContextMenusEnabled=false;w.Settings.AreDevToolsEnabled=false;
   w.Settings.AreHostObjectsAllowed=false;w.Settings.IsStatusBarEnabled=false;
   w.Settings.IsPasswordAutosaveEnabled=false;w.Settings.IsGeneralAutofillEnabled=false;
   w.Settings.AreBrowserAcceleratorKeysEnabled=false;
   w.NavigationStarting+=(s,e)=>{if(e.Uri!=url)e.Cancel=true;};
   w.NewWindowRequested+=(s,e)=>e.Handled=true;
   w.DownloadStarting+=(s,e)=>e.Cancel=true;
   w.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
   w.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
   w.WebResourceRequested+=(s,e)=>{
    string uri=e.Request.Uri;
    Stream src=null;string mime="text/html; charset=utf-8";
    if(uri==url)src=Assembly.GetExecutingAssembly().GetManifestResourceStream("ui");
    else if(uri==url+"icon.png"||uri==url+"logo.png"){
     mime="image/png";src=Assembly.GetExecutingAssembly().GetManifestResourceStream(uri.Substring(url.Length));
    }
    else if(uri.StartsWith(url+"vorschau/")){
     var key=uri.Substring((url+"vorschau/").Length);
     if(Regex.IsMatch(key,@"\A[a-f0-9]{32}\z")&&lib.studio!=null&&lib.studio.exports.Any(r=>r.key==key&&r.preview)){
      mime="image/jpeg";
      try{src=File.OpenRead(Path.Combine(lib.root,"Plakatvorschauen",key+".preview"));}catch(IOException){}catch(UnauthorizedAccessException){}
     }
    }
    else if(uri.StartsWith(url+"bilder/")){
     var key=uri.Substring((url+"bilder/").Length);
     if(Regex.IsMatch(key,@"\A[a-f0-9]{64}\.(png|webp|jpg)\z")){
      mime=key.EndsWith(".jpg")?"image/jpeg":key.EndsWith(".webp")?"image/webp":"image/png";
      if(pending!=null&&pending.images.ContainsKey(key))src=new MemoryStream(pending.images[key],false);
      else if(lib.state.items.Any(m=>m.id==key)&&File.Exists(lib.ImageFile(key)))src=File.OpenRead(lib.ImageFile(key));
     }
    }
    if(!uri.StartsWith("https:")&&!uri.StartsWith("http:"))return;
    e.Response=env.CreateWebResourceResponse(src,src==null?404:200,src==null?"Not Found":"OK","Content-Type: "+mime+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
   };
   w.WebMessageReceived+=(s,e)=>{
    if(e.Source!=url)return;
    string message=e.WebMessageAsJson;
    BeginInvoke(new Action(async ()=>await Receive(message)));
   };
   w.Navigate(url);
  }catch(Exception e){
   Environment.ExitCode=1;
#if TEST
   File.WriteAllText(Path.Combine(home,"error.txt"),e.ToString());
#else
   if(ShowStartError())MessageBox.Show("Start fehlgeschlagen. Prüfe Schreibzugriff und Microsoft Edge WebView2 Runtime.\n\n"+e.Message,Text);
#endif
   allowClose=true;Close();
  }
 }
 string Folder(string title){
  using(var box=new FolderBrowserDialog{Description=title,ShowNewFolderButton=true}){
   return box.ShowDialog(this)==DialogResult.OK?box.SelectedPath:null;
  }
 }
 async Task Receive(string message){
  var js=Library.Json();
  Request req;
  try{req=js.Deserialize<Request>(message);}catch{return;}
  if(req==null)return;
  var w=web.CoreWebView2;
  if(req.action=="startupReady"||req.action=="startupFailed"){
   if(afterUpdate){
    if(req.action=="startupReady")Forge.HelperWaiting(true);
    else{
     Environment.ExitCode=1;
     if(ShowStartError())MessageBox.Show("Die Oberfläche konnte nicht geladen werden.",Text);
     allowClose=true;Close();
    }
   }
   return;
  }
  // A slow network must never hold the library lock or prevent closing.
  if(req.action=="updateCheck"){
   if(busy){w.PostWebMessageAsJson(js.Serialize(new{req.seq,error="Bitte später erneut prüfen."}));return;}
   string reply;
   try{
    var value=await updates.Check(req.update);
    reply=js.Serialize(new{req.seq,value});
   }catch(Exception e){reply=js.Serialize(new{req.seq,error=e.Message});}
   if(!IsDisposed&&!Disposing&&!web.IsDisposed)w.PostWebMessageAsJson(reply);
   return;
  }
  if(busy){w.PostWebMessageAsJson(js.Serialize(new{req.seq,error="Bitte warte, bis die aktuelle Aktion abgeschlossen ist."}));return;}
  busy=true;
  try{
   object value=await ProcessMessage(req);
   w.PostWebMessageAsJson(js.Serialize(new{req.seq,value}));
  }catch(Exception e){w.PostWebMessageAsJson(js.Serialize(new{req.seq,error=e.Message}));}
  finally{busy=false;}
 }
 async Task<object> ProcessMessage(Request r){
  switch(r.action){
   case "updateInfo":return updates.Info();
   case "updatePreference":updates.SetAutomatic(r.update);return updates.Info();
   case "updateInstall":
    if(MessageBox.Show(this,"Update herunterladen und FX Post Forge neu starten? Ungesicherte Änderungen gehen verloren.","FX Post Forge",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return false;
    await Task.Run(()=>updates.Install(r.title));
    allowClose=true;BeginInvoke(new Action(Close));return true;
   case "fonts":
    using(var fonts=new System.Drawing.Text.InstalledFontCollection()){
     return fonts.Families.Select(f=>f.Name).Where(n=>!n.StartsWith("@")).Distinct().OrderBy(n=>n).ToArray();
    }
   case "init":return lib.View();
   case "topicAdd":case "topicRename":case "topicMove":case "topicRemove":
    lib.ChangeTopic(r.action,r.title,r.category,r.ids);
    return lib.View();
   case "profile":{
    if(r.nick.Length>24||!Regex.IsMatch(r.twitch,@"^[a-zA-Z0-9_]{0,25}$"))throw new Exception("Bitte einen gültigen Kanalnamen eingeben.");
    var c=lib.Copy();c.profile.nick=r.nick.Trim();c.profile.twitch=r.twitch.Trim().ToLowerInvariant();c.profile.color=r.color;c.profile.examples=r.examples;
    lib.Save(c);return lib.View();
   }
   case "folder":case "zip":
#if TEST
   case "roundtrip":case "invalid":
#endif
   {
    string src=null;
#if TEST
    src=r.action=="roundtrip"?Directory.GetFiles(Path.Combine(defaults,"Exporte"),"*.zip").Single()
     :Path.Combine(home,r.action=="zip"?"Test.zip":r.action=="invalid"?"Fehler":"Testordner");
#else
    if(r.action=="folder")src=Folder("Ordner mit Bildern und optionaler Texte.json wählen");
    else using(var pick=new OpenFileDialog{Filter="Motivpaket oder Bild|*.zip;*.png;*.jpg;*.jpeg;*.webp",Title="ZIP-Datei oder einzelnes Bild öffnen"}){
      if(pick.ShowDialog(this)==DialogResult.OK)src=pick.FileName;
    }
#endif
    if(src==null)return null;
    pending=null;
    pending=await Task.Run(()=>lib.Read(src));
    return new{pending.rows,pending.plain,pending.duplicates,pending.updates};
   }
   case "cancel":pending=null;return true;
   case "commit":{
    if(pending==null)throw new Exception("Bitte erneut auswählen.");
    await Task.Run(()=>lib.Commit(pending,r.category,r.update,r.create));
    pending=null;return lib.View();
   }
   case "texts":{
    var c=lib.Copy();var m=c.items.Single(item=>item.id==r.id);
    m.posts=r.posts;m.caption=r.caption;m.Check();lib.Save(c);return true;
   }
   case "storage":case "defaultStorage":{
    string dest=defaults;
    if(r.action=="storage"){
#if TEST
     dest=Path.Combine(home,"Testdaten");
#else
     string parent=Folder("Speicherort wählen. Ein Unterordner Katalogdaten wird geöffnet oder neu angelegt.");
     if(parent==null)return null;
     dest=CatalogFolder(parent);
#endif
    }
    var next=await Task.Run(()=>new Library(dest,examples));
    Library.Atomic(preference,dest==defaults?".":dest);
    lib=next;pending=null;return lib.View();
   }
   case "output":case "defaultOutput":{
    var dir=r.action=="output"?Folder("Ordner für PNG, TXT und ZIP wählen"):"";
    if(dir==null)return null;
    var c=lib.Copy();c.profile.output=dir;lib.Save(c);return lib.View();
   }
   case "pack":return await Task.Run(()=>lib.Pack());
   case "designSave":case "designDelete":
    return await Task.Run(()=>lib.ChangeDesign(r.key,r.title,r.size,r.payload,r.thumbnail,r.action=="designDelete"));
   case "draft":return await Task.Run(()=>lib.SavePoster(r.id,r.size,r.payload));
   case "posted":return await Task.Run(()=>lib.MarkPosted(r.key,r.posted));
   case "png":return await Task.Run(()=>lib.SavePng(r.id,r.size,r.platform,r.title,r.payload));
   case "txt":case "original":{
    return await Task.Run(()=>{
     byte[] bytes;string ext;
     if(r.action=="txt"){
      bytes=Library.Utf.GetBytes("\uFEFF"+r.payload);ext=".txt";
     }else{
      var m=lib.state.items.Single(item=>item.id==r.id);
      bytes=File.ReadAllBytes(lib.ImageFile(m.id));ext=Path.GetExtension(m.id);
     }
     return lib.Export(r.title,ext,s=>s.Write(bytes,0,bytes.Length));
    });
   }
#if TEST
   case "dirty":return await PendingEdits();
   case "missingImage":{
    string broken=Path.Combine(home,"FehlendesBild"),file=Path.Combine(broken,"Bibliothek.json");
    Directory.CreateDirectory(broken);
    File.Copy(Path.Combine(defaults,"Bibliothek.json"),file,true);
    var original=File.ReadAllBytes(file);
    bool selected=false;
    var opened=await OpenLibrary(broken,err=>{
     if(selected||!err.Message.Contains("Bild fehlt"))throw err;
     selected=true;return home;
    });
    return selected&&opened.root==defaults&&original.SequenceEqual(File.ReadAllBytes(file));
   }
   case "finish":
    File.WriteAllText(Path.Combine(home,"result.txt"),r.payload);
    allowClose=true;BeginInvoke(new Action(Close));return true;
#endif
   default:throw new Exception("Unbekannte Aktion.");
  }
 }
}
