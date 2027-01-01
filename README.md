# FX Post Forge

[Deutsch](README.de.md) · [User guide](docs/en/Guide.txt) · [Build and test](docs/en/Development.md) · [Change log](CHANGELOG.md)

Turn one image into social posts in seven sizes on Windows x64. Keep a separate crop and layout for each size, write up to three caption variants and export PNGs to a local folder. The app works offline. You decide when and where to publish.

![Poster editor with style controls, a landscape preview and post text](docs/images/Editor.jpg)

## Run the Windows app

**[Download with examples](https://github.com/fxde84/fx-post-forge/releases/download/v1.8.0.0/FXPostForge-Windows-x64.zip)** · [Download without examples](https://github.com/fxde84/fx-post-forge/releases/download/v1.8.0.0/FXPostForge-Leer-Windows-x64.zip) · [Release notes and checksums](https://github.com/fxde84/fx-post-forge/releases/tag/v1.8.0.0)

The first public release **1.8.0.0** includes an optional pair of illustrated landscapes, *Morgen im Tal* and *Abend am See*. For an existing library choose the empty ZIP. Back up your files first. Earlier offline copies, including those numbered 1.8.0.0, need one manual upgrade to enable update checks.

Both downloads check GitHub for updates at startup. Turn this off under **Version und Updates**. Updates require confirmation and signed metadata. The Windows executable is unsigned. [Build from source](docs/en/Development.md) for a local build with no online feed.

## Start with one image

1. Extract the entire application ZIP into a writable folder and run **FXPostForge.exe**. The app uses .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. The interface is in German.
2. Select **Motive importieren** in the gallery. Choose a picture, folder or ZIP. Review the destination topic and confirm.
3. Open an image, select your formats and choose **Stil** for a template or **Blanko** for the original image. The side panels collapse independently.
4. Save the editable layout with **Entwurf speichern** for each size. Save post text separately with **Texte am Motiv speichern**. Choose **Exportieren** to write the PNGs.

[View the gallery with generated examples](docs/images/Galerie.jpg)

## Source status

[Windows checks](https://github.com/fxde84/fx-post-forge/actions/workflows/windows.yml) cover the build, gallery and editor, startup and restart, ZIPs and simulated updates. The standard build uses generated samples, a new Retro treatment and bundled open fonts. Check text placement before re-exporting older designs.

| Area | Contents |
| --- | --- |
| [Windows](src/windows/) and [UI](src/ui/) | WinForms host, WebView2 bridge, library, editor and export |
| [Assets](assets/) | App identity, color palettes and licensed fonts |
| [Scripts](scripts/) and [tests](tests/) | SDK setup, builds, isolated tests and update simulation |
| [Import format](docs/en/Guide.txt) and [updates](docs/en/Updates.md) | Data exchange, backups, signing and recovery |

Keep original media and libraries outside the checkout. Back up the entire **Katalogdaten** folder before migrating. A shareable ZIP omits drafts and export history.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Rights and dependencies](NOTICE.md)
