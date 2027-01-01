# FX Post Forge

[Deutsch](README.de.md) · [User guide](docs/en/Guide.txt) · [Build and test](docs/en/Development.md) · [Change log](CHANGELOG.md)

Turn one image into social posts in seven sizes on Windows x64. Keep a separate crop and layout for each size, write up to three caption variants and export PNGs to a local folder. The app works offline. You decide when and where to publish.

![Poster editor with style controls, a landscape preview and post text](docs/images/Editor.jpg)

## Start with one image

1. Extract the entire application ZIP into a writable folder and run **FXPostForge.exe**. The app uses .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. The interface is in German.
2. Select **Motive importieren** in the gallery. Choose a picture, folder or ZIP. Review the destination topic and confirm.
3. Open an image, select your formats and choose **Stil** for a template or **Blanko** for the original image. The side panels collapse independently.
4. Save the editable layout with **Entwurf speichern** for each size. Save copy separately with **Texte am Motiv speichern**. Choose **Exportieren** to write the PNGs.

[View the gallery with generated examples](docs/images/Galerie.jpg)

## Source status

Private development repository based on **1.8.0.0**. Build from source using the [Windows instructions](docs/en/Development.md). There is no public download or online update feed configured. The standard build uses generated samples, a new Retro treatment and bundled open fonts. Check text placement before re-exporting older designs. Archived binaries are unchanged.

| Area | Contents |
| --- | --- |
| [Windows](src/windows/) and [UI](src/ui/) | WinForms host, WebView2 bridge, library, editor and export |
| [Assets](assets/) | App identity, color palettes and licensed fonts |
| [Scripts](scripts/) and [tests](tests/) | SDK setup, builds, isolated tests and update simulation |
| [Import format](docs/en/Guide.txt) and [updates](docs/en/Updates.md) | Data exchange, backups, signing and recovery |

Keep original media and libraries outside the checkout. Back up the entire **Katalogdaten** folder before migrating. A shareable ZIP omits drafts and export history.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Rights and dependencies](NOTICE.md)
