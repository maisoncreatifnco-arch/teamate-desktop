# TeaMate desktop

TeaMate for Windows, Mac and Linux, by Créatif Tea. It's a small window around [tea.creatif.lu/app](https://tea.creatif.lu/app/), so every update to the website reaches the desktop app too.

**Download:** [tea.creatif.lu/app/download](https://tea.creatif.lu/app/download/) or the [latest release](../../releases/latest).

| File | For |
|---|---|
| TeaMate-Setup.exe | Windows |
| TeaMate-mac-AppleSilicon.zip | Mac with Apple chip (M1 and later) |
| TeaMate-mac-Intel.zip | Mac with Intel chip |
| TeaMate-linux.AppImage | Linux (any) |
| TeaMate-linux.deb | Debian / Ubuntu |

The apps are not signed with a paid certificate, so Windows and macOS may warn the first time you open them.

## Source

`desktop/` holds the Electron source (`main.js`, `package.json`). Rebuild with `npm install && npx electron-builder --linux --mac zip --arm64 --x64 --publish never`.
