# Expo To-Do Ready (APK-ready)

This is a small Expo-managed To-Do app prepared so you can install dependencies, run locally, and build an APK using EAS Build.

## Quick steps (VS Code & PowerShell on Windows)

1. **Ensure Node 18 LTS is installed.** Check with `node -v`. If you have Node 20+, consider installing Node 18 (Expo works best on Node 18).
2. Unzip this project and open the folder in **VS Code**.
3. Open a terminal in VS Code (PowerShell) and run:
   ```powershell
   npm install
   ```
4. Start the dev server:
   ```powershell
   npx expo start
   ```
   - Scan the QR code with **Expo Go** on your phone to test the app.

5. To build an APK with EAS:
   ```powershell
   npm install -g eas-cli
   eas login
   eas build -p android --profile preview
   ```
   - When prompted, allow EAS to manage the Android keystore (recommended for beginners).
   - After build completes, you'll get a download link for the APK.

## Notes
- Change `android.package` in `app.json` to a unique identifier like `com.<yourname>.todoapp` before building for Play Store.
- If you want a custom app icon, add `assets/icon.png` and update `app.json` accordingly.
- If `npx expo start` errors, try `npx expo start -c` to clear cache, and ensure your Node version is compatible.
