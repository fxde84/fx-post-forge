param([switch]$LocalRetro)
$ErrorActionPreference='Stop'
$build=& "$PSScriptRoot/bauen.ps1" -Test -LocalRetro:$LocalRetro
$dir=Join-Path $build FXPostForge
foreach($i in 1,2){
 $p=Start-Process -FilePath "$dir/FXPostForge.exe" -WorkingDirectory $dir -WindowStyle Hidden -PassThru
 if(!$p.WaitForExit(90000)){throw "Timeout in $dir"}
 if(Test-Path "$dir/error.txt"){throw (Get-Content "$dir/error.txt" -Raw)}
 $log="$dir/run-$i.txt"
 Move-Item -LiteralPath "$dir/result.txt" -Destination $log
 $lines=Get-Content -LiteralPath $log
 if($lines[-1] -ne 'OK'){throw ($lines | Select-Object -Last 8 | Out-String)}
 Write-Host "OK run $i ($($lines.Count-1) checks)"
}
$build
