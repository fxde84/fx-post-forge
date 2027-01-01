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
 public const int RestartWindowMs=4500;
 // Der Updatehelfer darf noch ein Handle besitzen, wenn die Sperre schon frei ist.
 public static bool TryEnter(Mutex guard){
  try{return guard.WaitOne(0);}
  catch(AbandonedMutexException){return true;}
 }
}
