# FX Post Forge

[Deutsch](README.de.md) · [User guide](docs/en/Guide.txt) · [Build and test](docs/en/Development.md) · [Change log](CHANGELOG.md)

Turn one image into social posts in seven sizes on Windows x64. Keep a separate crop and layout for each size, write up to three caption variants and export PNGs to a local folder. The app works offline. You decide when and where to publish.

![Poster editor with style controls, a landscape preview and post text](docs/images/Editor.jpg)

## Run the Windows app

This repository contains the source for **1.8.0.0**. [Build the app on Windows](docs/en/Development.md) to create the two portable ZIPs. The GitHub source archive contains code only. No prebuilt release or online update feed is available.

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
