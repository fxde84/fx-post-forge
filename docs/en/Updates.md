# Update packages and recovery

[Deutsch](../de/Updates.md) · [Development](Development.md)

## Current status

Both official Windows packages check **fxde84/fx-post-forge** for stable updates at startup. Disable this in “Version und Updates” if desired. Local source builds default to offline mode. The executable has no Authenticode signature. The signed manifest authenticates the metadata including the hash of the update ZIP.

SHA-256 of the public update certificate in 1.8.0.0

`F21F9C12E5C560325B3D694CB0444C80A8ABBC5E8C9D7951BEB25095AE2BA953`

Follow the [local test instructions](Development.md) to check both ZIPs, simulated responses, signed packages, a successful process handoff and recovery from an early failure. The simulation uses a temporary certificate and a test version of 1.7.0.0. Keep all simulation packages local.

## Preparing an approved build

1. Confirm rights to all included files. Test both packages in a clean environment. Verify the public downloads and update check after publication.
2. Maintain the RSA signing key of at least 3072 bits outside the checkout. Back it up separately. Supply only the public DER certificate to the build. Key rotation needs a tested transition signed with the previous key and a new embedded public key.
3. Set the four-part version in Version.cs and update the change log, guides, UI and tests. The commands below assume an approved owner/repository value, public certificate path, Windows certificate thumbprint and release notes. The scripts build and sign locally.

```powershell
$build = & ./scripts/bauen.ps1 -Repository $repo -Certificate $cer
$signer = Get-Item -LiteralPath "Cert:\CurrentUser\My\$thumbprint"
& ./scripts/signieren.ps1 -Build $build -Certificate $signer -Notes $notes
```

4. The first online installation must already include the fixed public download location and certificate. Plan a stable tag such as v1.8.0.0. The expected files are **fx-update.json** and **FXPostForge-Leer-Windows-x64.zip** from the same signed build. The sample package is only for first-time installation.
5. The client requests releases/latest/download/fx-update.json and, after confirmation, releases/download/vVERSION/FXPostForge-Leer-Windows-x64.zip. The download source must be readable without authentication. No publishing is automated here.

## Validation and rollback

The manifest contains Base64-encoded UTF-8 data and an RSA-SHA256 signature. Signed fields include product, repository, version, notes, byte count and SHA-256. Checks time out after about 12 seconds and downloads after 120 seconds. ZIP size is limited to 64 MiB compressed and 128 MiB extracted.

The helper waits for the previous process, checks the package again and replaces only the ten files listed in Installer.cs. Changing the file list requires a compatible intermediate version. It preserves Katalogdaten, Speicherort.txt, Updatepruefung.txt and Beispielpaket.zip.

Program backups remain in FX-Update-…/Vorher. The helper starts the app with --nach-update and waits for the interface to signal readiness. A failed swap, failed launch or nonzero exit before confirmation triggers a recovery attempt. If the app does not confirm startup within 60 seconds, the helper reports the problem and leaves a running process untouched. For manual recovery close the application and copy the previous files back, including Lizenzen. Back up libraries separately.
