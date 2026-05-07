# Icons

Chrome Web Store requires PNG icons at `16`, `48`, and `128` px. The authoritative source is `source.svg` in this folder — rasterize it before publishing.

## One-command generation (choose one)

### macOS / Linux with librsvg
```bash
rsvg-convert source.svg -w 16  -h 16  -o icon16.png
rsvg-convert source.svg -w 48  -h 48  -o icon48.png
rsvg-convert source.svg -w 128 -h 128 -o icon128.png
```

### macOS / Linux with ImageMagick
```bash
magick source.svg -resize 16x16   icon16.png
magick source.svg -resize 48x48   icon48.png
magick source.svg -resize 128x128 icon128.png
```

### Windows PowerShell with Inkscape
```powershell
inkscape source.svg -w 16  -h 16  -o icon16.png
inkscape source.svg -w 48  -h 48  -o icon48.png
inkscape source.svg -w 128 -h 128 -o icon128.png
```

### Online (no install)
Use [cloudconvert.com/svg-to-png](https://cloudconvert.com/svg-to-png) — upload `source.svg`, set width/height, download each size.

## Drop the PNGs in this folder

After generating, you should have:
- `icons/icon16.png`
- `icons/icon48.png`
- `icons/icon128.png`

The `manifest.json` already points here.
