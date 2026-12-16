# English screenshots

The English pages (`/`, and the English social image `og-en.png`) use the screenshots in this folder.
The Russian pages (`/ru/`) use the screenshots one level up, in `site/screenshots/`.

If a file is missing here, the build falls back to the Russian screenshot with the same name and says so in its output.

These files are real captures of HDM 1.1 running in English on the iOS Simulator (see `tools/capture-en-screenshots.sh`).

| File | Screen | Size (px) |
| --- | --- | --- |
| `iphone-home.png` | iPhone: Home, with Liked, All Tracks and the mini player | 1320 × 2868 |
| `iphone-player.png` | iPhone: full player | 1320 × 2868 |
| `iphone-library.png` | iPhone: Library | 1320 × 2868 |
| `iphone-account.png` | iPhone: Account sheet | 1320 × 2868 |
| `iphone-search.png` | iPhone: Search | 1320 × 2868 |
| `ipad-home.png` | iPad: Home | 2064 × 2752 |
| `ipad-player.png` | iPad: full player | 2064 × 2752 |
| `ipad-account.png` | iPad: Account sheet | 2064 × 2752 |

Use plain simulator screenshots (PNG, portrait, no device frame). The build makes the resized AVIF/WebP versions and the device frames are drawn with CSS.
