# Neon Dash

Original rhythm-platformer prototype built with React, Vite and Capacitor.

## Run locally
```bash
npm install
npm run dev
```

## Build Android debug APK
```bash
npm install
npm run android:debug
```
The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions builds an installable debug APK on relevant pushes to `main` or when manually started from the Actions tab. Download the `neon-dash-debug-apk` artifact from a successful run.

## Current prototype limitations
- Three test levels; level geometry has not passed exhaustive playability validation.
- Cube mode has gameplay; the other movement modes are visual selectors only.
- Practice mode is a UI toggle; checkpoint behavior is not implemented.
- This is a debug build for direct testing, not a Play Store release. A release build requires signing credentials and store preparation.
