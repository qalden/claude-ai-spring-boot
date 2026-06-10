# Mobile App Build and Deployment Guide

This guide provides step-by-step instructions for building and deploying the React Native mobile app using EAS (Expo Application Services) across development, staging (preview), and production environments.

## Prerequisites

Before building, ensure you have the following set up:

1. **EAS CLI** — Install via npm globally:
   ```bash
   npm install -g eas-cli
   ```

2. **Expo Account** — Create an account at https://expo.dev/ (required for EAS builds)

3. **Authentication** — Login to EAS CLI:
   ```bash
   eas login
   ```

4. **App Store Credentials** (for production builds):
   - **Android**: Google Play Service Account JSON credentials
   - **iOS**: Apple Developer account with App Store Connect access

5. **Local Setup** — From the mobile directory:
   ```bash
   npm ci  # Clean install dependencies
   ```

## Build Profiles Overview

The project defines three build profiles in `eas.json`:

| Profile | Distribution | Build Type | API URL | Use Case |
|---------|--------------|-----------|---------|----------|
| **development** | internal | debug | http://10.0.0.2:8000 | Local testing with Android Emulator/iOS Simulator |
| **preview** | internal | release | https://staging.tra.go.tz | Beta testing on physical devices via internal distribution |
| **production** | store | release | https://api.tra.go.tz | App Store / Google Play Store submission |

## Building for Development

Development builds use internal distribution and connect to the local development API server.

### Prerequisites for Development Build

- Android Emulator or iOS Simulator running
- Local API server running on http://10.0.0.2:8000 (or update IP in eas.json)

**Note:** On Android Emulator, use host IP `10.0.0.2` (cannot use localhost). On iOS Simulator, use `localhost` (runs on host network).

### Build Steps

**For Android (development):**
```bash
cd mobile
npx eas build --profile development --platform android
```

**For iOS (development):**
```bash
cd mobile
npx eas build --profile development --platform ios
```

### Running Development Build Locally

Once the build completes:

1. Download the build artifact (APK for Android, .app for iOS)
2. Install on your emulator/simulator:
   - **Android**: `adb install app-debug.apk`
   - **iOS**: Xcode or simulator built-in installation

3. Run the local API server on the configured IP (10.0.0.2:8000)
4. Open the app and verify connectivity to the API

**Note**: Debug builds are suitable for development and testing only. Do not distribute to external users.

## Building for Preview (Staging)

Preview builds are production-ready (release) binaries distributed internally via EAS. Use these for beta testing on physical devices before production release.

### Prerequisites for Preview Build

- Valid Expo account
- EAS project authenticated (`eas login`)

### Build Steps

**For Android (preview):**
```bash
cd mobile
npx eas build --profile preview --platform android
```

**For iOS (preview):**
```bash
cd mobile
npx eas build --profile preview --platform ios
```

### Distributing Preview Builds

Once the preview build completes:

1. EAS automatically generates a shareable link
2. Share the link with internal testers
3. Testers can install via the Expo Go app or direct APK/IPA download
4. App connects to staging API (https://staging.tra.go.tz)

**Important**: Preview builds point to the staging API environment. Ensure staging infrastructure is running before distributing preview builds.

## Building for Production

Production builds are submitted to app stores (Google Play Store and Apple App Store). These are release builds pointing to the production API.

### Prerequisites for Production Build

- **Android**: Google Play Service Account JSON file (`gcp-service-account.json`)
- **iOS**: Apple Developer certificate, provisioning profile, and App Store Connect access
- Production API running at https://api.tra.go.tz
- Increment `expo.version` in `app.json` (e.g., `1.0.0` → `1.1.0`)

### Build Steps

**For Android (production):**
```bash
cd mobile
npx eas build --profile production --platform android
```

**For iOS (production):**
```bash
cd mobile
npx eas build --profile production --platform ios
```

### App Store Submission

Once production builds complete:

**Android Submission to Google Play:**
```bash
cd mobile
npx eas submit --platform android --latest
```

Or submit a specific build:
```bash
npx eas submit --platform android --path ./build-output.apk
```

**iOS Submission to App Store:**
```bash
cd mobile
npx eas submit --platform ios --latest
```

Or submit a specific build:
```bash
npx eas submit --platform ios --path ./build-output.ipa
```

**Submission Flow:**
1. EAS submits the app to the store
2. App Store Connect (iOS) or Google Play Console (Android) reviews submission
3. Pass review and release from console when ready
4. Users can download from respective app stores

## CI/CD Integration

The project includes a CircleCI job (`mobile-build`) that automatically validates the mobile app on every commit:

```yaml
mobile-build:
  docker:
    - image: cimg/node:20.0
  steps:
    - checkout
    - run: cd mobile && npm ci
    - run: cd mobile && npx tsc --noEmit
    - run: cd mobile && npm test -- --passWithNoTests
```

**What the CI job does:**
- Installs dependencies with `npm ci` (clean, reproducible installs)
- Runs TypeScript strict compiler check (`npx tsc --noEmit`)
- Runs test suite if tests exist (gracefully skips if none)

**When it runs:**
- Every commit pushed to any branch
- Results visible in CircleCI dashboard
- Blocks merge if build fails (configure in branch protection rules)

**Note**: The CI job validates code quality only. Actual EAS builds (which create APKs/IPAs) are triggered manually via `eas build` commands by developers—they are not part of the automated CI pipeline.

**Why EAS builds aren't in CI:**
- EAS builds require Expo credentials and paid build servers
- Dev/preview builds are triggered manually by developers as needed
- CI focuses on code quality validation (TypeScript, tests) only
- Production builds are intentional and manual to prevent accidental releases

## Troubleshooting

### EAS Build Fails with "Project Not Linked"

**Solution**: Link the project to your Expo account:
```bash
cd mobile
eas project:configure
```

Then run build again.

### Build Times Out or Fails Midway

**Solutions**:
1. Check network stability
2. Clear EAS cache:
   ```bash
   eas build:cancel  # Cancel any stuck builds
   eas build --profile <profile> --platform <platform> --clear-cache
   ```
3. Check disk space on build server (EAS handles infrastructure)
4. Review build logs in EAS dashboard for specific errors

### API URL Mismatch After Deployment

**Problem**: App connects to wrong API after deployment.

**Solution**: Verify the correct API URL is configured in `eas.json` for the profile:
- **development**: http://10.0.0.2:8000
- **preview**: https://staging.tra.go.tz
- **production**: https://api.tra.go.tz

Rebuild if changed.

### TypeScript Compilation Errors in CI

**Solution**: Run locally to debug:
```bash
cd mobile
npx tsc --noEmit
```

Fix any type errors before pushing.

### App Installation Fails on Device

**For Android**:
```bash
adb devices  # Verify device is connected
adb install -r app-debug.apk  # Reinstall, replacing existing
```

**For iOS**:
- Ensure device is trusted on computer
- Check provisioning profile on App Store Connect
- Re-download profile if expired

## Development Workflow

1. **Code Changes**: Edit code locally in `mobile/src/`
2. **TypeScript Validation**: Run `npx tsc --noEmit` to check types
3. **Local Testing**: Run `npm start` to test in Expo Go during development
4. **Commit & Push**: CircleCI automatically validates on push
5. **EAS Build**: Once CI passes, trigger manual EAS build:
   - `npx eas build --profile development --platform android` (for testing)
   - `npx eas build --profile preview --platform android` (for beta)
   - `npx eas build --profile production --platform android` (for release)
6. **Test Build**: Download and install build artifact for testing
7. **Submit to Store**: Use `npx eas submit` for production releases

## Environment Variables

The app uses environment variables prefixed with `EXPO_PUBLIC_` (these are public and baked into the app):

- `EXPO_PUBLIC_API_BASE_URL` — API server URL (set per profile in `eas.json`)

**Currently configured environment variables:**
- `EXPO_PUBLIC_API_BASE_URL` — Backend API endpoint (required, set per build profile in `eas.json`)

**Future env vars (for planned features):**
- Analytics/crash reporting endpoints (not yet configured)
- Feature flags (not yet configured)

**Never include secrets** (API keys, tokens, passwords) in environment variables—they will be visible to users. Use secure token storage instead:
- iOS: Keychain (via `expo-secure-store`)
- Android: Android Keystore (via `expo-secure-store`)

Auth tokens are stored securely after login.

## Additional Resources

- **Expo Docs**: https://docs.expo.dev/
- **EAS Build**: https://docs.expo.dev/build/introduction/
- **EAS Submit**: https://docs.expo.dev/submit/introduction/
- **React Native Docs**: https://reactnative.dev/

## Support

For issues:
1. Check the CI logs in CircleCI dashboard
2. Review EAS build logs at https://expo.dev/
3. Run `eas diagnostics` to check environment setup
4. Consult Expo documentation or community forums
