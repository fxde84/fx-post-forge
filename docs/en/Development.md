# Development on Windows

[Deutsch](../de/Entwicklung.md) · [Home](../../README.md) · [Updates](Updates.md)

## Build locally

Run **PowerShell 7** at the repository root. The tested toolchain uses Windows x64, Node.js 24 with npm, .NET Framework 4.8 with its 64-bit csc.exe compiler and the WebView2 Runtime. Compilation requires neither Git nor Visual Studio.

```powershell
& ./scripts/setup.ps1
$build = & ./scripts/bauen.ps1
$build
```

Setup fetches Microsoft.Web.WebView2 1.0.3537.50 from NuGet and checks SHA-256 before extraction. For offline setup supply the original package as **work/sdk.zip**. Subsequent builds work offline.

Each build creates a new directory under **work/AppBuild**. Use the returned path. An update simulation can also create a directory with the Forge prefix.

| Output | Purpose |
| --- | --- |
| FXPostForge-Leer-Windows-x64.zip | Empty app with no profile or images, offline in the default build |
| FXPostForge-Windows-x64.zip | Same app with two generated landscapes |
| FXPostForge/ | Extracted application with sample package |
| ui.html | Embedded interface used for browser testing |

## Tests

The [Windows workflow](../../.github/workflows/windows.yml) runs on pushes to main or on manual request. It uses generated fixtures and read-only repository access. Executables, libraries and screenshots stay on the temporary runner. To run the same checks locally, keep the PowerShell session with $build open.

```powershell
& ./scripts/test-app.ps1
npm.cmd ci --ignore-scripts --no-audit --no-fund
node tests/ansicht.cjs "$build"
& ./scripts/update-test.ps1 -LocalBuild $build -Prozess
```

The first command compiles a test executable and runs it twice in a fresh directory. Look for OK at the end of run-1.txt and run-2.txt inside that build's FXPostForge directory. Check error.txt for startup errors. Start with a new test build for each pair of runs. Keep existing libraries disconnected.

The browser test requires playwright-core and installed Chrome. Set `$env:FORGE_BROWSER='msedge'` for Edge. The offline test simulates the Windows bridge and saves captures in the selected build's screenshots directory. Update tests use ephemeral certificates, simulated responses and test processes. Keep test packages local.

## Source map

- **src/windows** hosts WinForms and the WebView2 bridge in App.cs. Bibliothek.cs handles images and metadata. Studio.cs stores drafts, templates and export history.
- **src/ui** holds navigation, gallery, dialogs and editor. werkzeuge.js defines output sizes. position.js keys transformations by height. Review this before adding sizes of equal height.
- **scripts/build.cjs** combines local sources and embeds fonts. **scripts/theme.cjs** generates Retro elements. **assets/examples** contains the two illustrations and their copy. **tests/fixtures.ps1** generates extra images for test builds.
- **assets** contains branding, twelve palettes and three fonts with licenses. **local** and **work** stay outside Git.

The optional `-LocalRetro` switch on bauen.ps1 and test-app.ps1 supports local comparisons. It requires local/retro/Retro.otf, one -03.png and -04.png pair per palette name, and Struktur-1350.webp, Struktur-1440.webp and Struktur-1920.webp in the same folder. A clean checkout intentionally excludes these private files. Online builds reject this switch. Compare typography before exporting old layouts.

When changing the version, update Version.cs, updates.html, both guides, the tests and the change log together. Keep the existing instance lock compatible with old installations.
