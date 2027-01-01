using System.Reflection;
using System.Threading;
[assembly: System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.8")]
[assembly: AssemblyTitle("FX Post Forge")]
[assembly: AssemblyProduct("FX Post Forge")]
[assembly: AssemblyVersion("1.8.0.0")]

static class Forge {
 public static readonly System.Version Version=typeof(Forge).Assembly.GetName().Version;
 public const string Instance="SocialMediaKatalogPortable_v1";
 public const string Exe="FXPostForge.exe";
 public const string RestartArgument="--nach-update";
 public const string ReadyVariable="FXPOSTFORGE_RESTART_EVENT";
 public const int RestartTimeoutMs=60000;
 // Only a helper waiting for this specific launch owns the named event.
 public static bool HelperWaiting(bool signal){
  string name=System.Environment.GetEnvironmentVariable(ReadyVariable);
  if(name==null||!name.StartsWith(@"Local\FXPostForge-Ready-",System.StringComparison.Ordinal))return false;
  EventWaitHandle ready;
  if(!EventWaitHandle.TryOpenExisting(name,out ready))return false;
  using(ready){return !signal||ready.Set();}
 }
 // Der Updatehelfer darf noch ein Handle besitzen, wenn die Sperre schon frei ist.
 public static bool TryEnter(Mutex guard){
  try{return guard.WaitOne(0);}
  catch(AbandonedMutexException){return true;}
 }
}
