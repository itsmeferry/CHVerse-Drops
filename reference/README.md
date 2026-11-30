# CHVerse Drops — Adaptive Launcher Icon Pack

## Contents
- `android/res/` — Android adaptive icon resources (foreground, background color, monochrome).
- `assets/png/` — transparent foreground artwork and original/monochrome exports.
- `preview/` — six theme previews and the updated CHVerse Drops UI mockup.

## Brand rules
The logo geometry and composition remain unchanged. Theme variants recolor only the cyan/blue accent portions and coordinate the tile background; the white portions remain white. The original indigo/cyan version is included as the default.

## Android integration
1. Copy the contents of `android/res/` into your app module's `app/src/main/res/`.
2. In `AndroidManifest.xml`, set the application icon:
   ```xml
   <application
       android:icon="@mipmap/ic_launcher"
       android:roundIcon="@mipmap/ic_launcher_round"
       ... >
   ```
3. Android 13+ launchers can use the included monochrome layer for themed icons. The launcher/OS applies its own wallpaper-based tint.

## Important note about theme switching
Android adaptive icons support a background, foreground and monochrome layer. A normal launcher icon does **not** automatically read an app's in-app theme setting. If you want the home-screen icon to change when the user switches Light/Dark/Custom inside CHVerse Drops, implement launcher activity aliases (one enabled at a time) or a supported dynamic shortcut update, and point each alias to a matching icon resource. The pack includes Cyan, Blue, Purple, Green, Pink and Amber artwork to support that implementation.

## Theme palette
- Cyan (default): #160F80 background
- Blue: #082670
- Purple: #2A0C70
- Green: #054241
- Pink: #4C124B
- Amber: #4E2B0A

## Asset notes
The transparent foreground is sized for Android's adaptive icon safe zone. Preview PNGs are 512×512; foreground source PNGs are 1024×1024.
