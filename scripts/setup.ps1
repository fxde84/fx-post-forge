# PowerShell 7. Only the SDK is needed for compilation.
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$work=Join-Path $root 'work'
[void][IO.Directory]::CreateDirectory($work)
$file=Join-Path $work 'sdk.zip'
$target=Join-Path $work 'WebView2SDK'
if(!(Test-Path -LiteralPath $file)){
 Invoke-WebRequest -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3537.50/microsoft.web.webview2.1.0.3537.50.nupkg' -OutFile $file
}
if((Get-FileHash -LiteralPath $file).Hash -ne '5EA526BBD728ADDA0DA4D31219267E96460494A427E4894C4E09D9F320F4B9AA'){
 throw 'Unexpected SDK checksum. Check work/sdk.zip before continuing.'
}
if(!(Test-Path -LiteralPath $target)){
 [IO.Compression.ZipFile]::ExtractToDirectory($file,$target)
}
foreach($entry in 'lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt'){
 if(!(Test-Path -LiteralPath "$target/$entry")){throw "Missing SDK file $entry"}
}
Write-Host "WebView2 SDK 1.0.3537.50 ready in $target"
