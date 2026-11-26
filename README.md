# Mockup Studio Pro — Windows desktop app

A professional product mockup generator for Windows. Place your own logos and designs on cups, pouches, boxes, bottles, cans, bags, cards and T-shirts. Then arrange the scene and export high-resolution PNG or JPG images.

Everything runs on your computer. It needs no internet connection, no API keys and no online services.

## Get the Windows app (built automatically by GitHub)

1. Create a new **empty** repository on GitHub, for example `mockup-studio-pro`.
2. Click **uploading an existing file**. Drag in **all** the files and folders from this zip, including the hidden `.github` folder. Then click **Commit changes**.
   - If the `.github` folder doesn't upload, use **Add file → Create new file**. Type `.github/workflows/build.yml` as the name and paste in the contents of that file.
3. Open the **Actions** tab. The **Build Windows app** workflow starts by itself and takes about 5 minutes.
4. When it shows a green tick, open the **Releases** section on the right of the repository's main page. Download one of these:
   - **Mockup-Studio-Pro-Setup-1.0.0.exe**: installs the app with Start-menu and desktop shortcuts.
   - **Mockup-Studio-Pro-Portable-1.0.0.exe**: runs straight away without installing.

   The same files are also attached to the workflow run under **Artifacts**.

> Windows SmartScreen may say "Windows protected your PC", because the app isn't code-signed. Click **More info → Run anyway**.

## Run it yourself (optional)

If you have Node.js 20 or newer installed:

```
npm install
npm start          # opens the app
npm run dist       # builds the .exe files into the dist folder
```

## What's inside

| File | Purpose |
|---|---|
| `src/index.html` | The whole mockup studio: interface, product renderer, artwork mapping, templates and export |
| `main.js` | Opens the app window, adds the Windows menu bar and handles the native Save dialog |
| `preload.js` | Safe bridge between the page and Windows |
| `build/icon.ico` | App icon |
| `.github/workflows/build.yml` | Builds the installer and the portable exe on GitHub |

## Keyboard shortcuts

| Action | Keys |
|---|---|
| Open project | Ctrl+O |
| Upload design | Ctrl+U |
| Save project | Ctrl+S |
| Export mockup | Ctrl+E |
| Undo / Redo | Ctrl+Z / Ctrl+Y |
| Duplicate product | Ctrl+D |
| Delete product | Delete |
| Fit / Actual size | Ctrl+0 / Ctrl+1 |
| Pan the view | Hold Space and drag, or drag empty space |
| Nudge a product | Arrow keys (Shift for 10 px) |
