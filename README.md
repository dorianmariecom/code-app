# code-app

React Native shell for the Code web app. The native app loads the configured Code URL in a `WebView`, stores web-provided tokens with AsyncStorage, and passes app/device metadata back to the web layer.

## Requirements

- Node `26.3.1`
- npm `11.17.0`
- Android Studio/SDK for Android builds
- Xcode and CocoaPods for iOS builds

Install JavaScript dependencies with npm:

```bash
npm ci
```

Install iOS pods after npm dependencies are present:

```bash
cd ios
bundle exec pod install
cd ..
```

## Commands

```bash
npm start
npm run android
npm run ios
npm test
npm run lint
npm run format:check
npm audit
```

Environment-specific helper scripts copy the matching `.env.*` file before launching iOS debug builds:

```bash
bin/run-development-debug-simulator
bin/run-development-debug-iphone
bin/run-production-debug-iphone
```

This project is npm-only. Do not add alternate package-manager metadata, lockfiles, or setup instructions.
