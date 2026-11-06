# Multi-Platform CI/CD & Production Code Signing (`GitHub_Actions.md`)

This guide provides a complete, production-ready **GitHub Actions** workflow to build, sign, version, and distribute your **Vite + React + Tauri + Capacitor** application across **macOS, Windows, Linux, iOS, and Android** simultaneously.

---

## 1. Secure Production Code Signing (Base64 & GitHub Secrets)

**Security Rule:** Never commit raw `.p12`, `.mobileprovision`, `.keystore`, or `.jks` files to your GitHub repository. Instead, encode them into Base64 strings locally, store them in **GitHub Repository Secrets**, and decode them on the fly inside runner memory during the build.

### Encoding Certificates & Keystores Locally

#### Bash (macOS / Linux)
```bash
# iOS Distribution Certificate (.p12)
base64 -i Certificates.p12 | pbcopy

# iOS Provisioning Profile (.mobileprovision)
base64 -i AppStore_Distribution.mobileprovision | pbcopy

# Android Release Keystore (.keystore / .jks)
base64 -i release-key.keystore | pbcopy

# Google Play Service Account JSON
base64 -i play-service-account.json | pbcopy
```

#### PowerShell (Windows)
```powershell
# iOS Distribution Certificate (.p12)
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\Certificates.p12")) | Set-Clipboard

# iOS Provisioning Profile (.mobileprovision)
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\AppStore_Distribution.mobileprovision")) | Set-Clipboard

# Android Release Keystore (.keystore / .jks)
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\release-key.keystore")) | Set-Clipboard

# Google Play Service Account JSON
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\play-service-account.json")) | Set-Clipboard
```

### Generating the Android Keystore Locally
```bash
keytool -genkey -v -keystore release-key.keystore -alias nana_sos_key -keyalg RSA -keysize 2048 -validity 10000
```

### Required GitHub Repository Secrets
Navigate to **Settings → Secrets and variables → Actions** and add:

| Secret Name | Platform / Purpose |
| :--- | :--- |
| `APPLE_CERTIFICATES_P12` | Base64-encoded iOS Distribution `.p12` certificate |
| `APPLE_CERTIFICATES_PASSWORD` | Password for the `.p12` certificate |
| `APPLE_PROVISIONING_PROFILE` | Base64-encoded `.mobileprovision` file |
| `APPLE_TEAM_ID` | 10-character Apple Developer Team ID |
| `IOS_BUNDLE_ID` | App Bundle Identifier (e.g., `com.nanasos.app`) |
| `IOS_PROVISIONING_PROFILE_NAME` | Exact Provisioning Profile Name |
| `APP_STORE_CONNECT_API_KEY_ID` | App Store Connect API Key ID (for TestFlight) |
| `APP_STORE_CONNECT_ISSUER_ID` | App Store Connect Issuer ID |
| `APP_STORE_CONNECT_API_KEY_BASE64` | Base64-encoded `.p8` App Store Connect API key |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded Android `.keystore` file |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore store password |
| `ANDROID_KEY_ALIAS` | Key alias (e.g., `nana_sos_key`) |
| `ANDROID_KEY_PASSWORD` | Key password |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON_BASE64` | Base64-encoded Google Play Console JSON key |
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook URL (optional) |
| `DISCORD_WEBHOOK_URL` | Discord Webhook URL (optional) |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | Email notification credentials (optional) |

---

## 2. `exportOptions.plist` Layout & Dynamic Secret Injection

To export an App Store / TestFlight `.ipa` without exposing your `Team ID`, `Bundle ID`, or `Provisioning Profile Name` in your public repository, use a template `ios/App/exportOptions.plist` and inject secrets dynamically during the workflow run.

### Example `exportOptions.plist` Layout
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>method</key>
    <string>app-store-connect</string>
    <key>teamID</key>
    <string>__APPLE_TEAM_ID__</string>
    <key>signingStyle</key>
    <string>manual</string>
    <key>stripSwiftSymbols</key>
    <true/>
    <key>uploadSymbols</key>
    <true/>
    <key>provisioningProfiles</key>
    <dict>
        <key>__IOS_BUNDLE_ID__</key>
        <string>__IOS_PROVISIONING_PROFILE_NAME__</string>
    </dict>
</dict>
</plist>
```

---

## 3. Windows SmartScreen Note (`.msi` Installers)

Tauri automatically outputs `.msi` and `.exe` installers on `windows-latest` using WiX Toolset and NSIS.
- **Unsigned Builds:** Windows SmartScreen will display an *"Windows protected your PC"* warning on unsigned `.msi` installers.
- **Bypassing SmartScreen Later:** When ready for public Windows distribution, purchase an **EV (Extended Validation)** or **OV Code Signing Certificate** (e.g., DigiCert, Sectigo, or SignPath), store the certificate/thumbprint in GitHub Secrets, and configure `tauri.conf.json` (`bundle.windows.certificateThumbprint` and `timestampUrl`) so `signtool.exe` signs the `.msi` automatically during the Tauri build.

---

## 4. Complete GitHub Actions Workflow

Save the following workflow to `.github/workflows/release-multiplatform.yml`:

```yaml
name: Multi-Platform Build, Sign & Release

on:
  push:
    branches:
      - main
    tags:
      - 'v*'
  release:
    types: [created]

env:
  BUILD_NUMBER: ${{ github.run_number }}

jobs:
  # ============================================================================
  # 1. macOS & iOS Runner (macos-latest)
  #    - Compiles iOS .ipa via Capacitor & Xcode + uploads to TestFlight
  #    - Compiles dual-architecture macOS .dmg / .app Universal Binaries
  # ============================================================================
  build-macos-ios:
    name: Build macOS (Universal) & iOS (.ipa)
    runs-on: macos-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup Rust Toolchain (Universal macOS Targets)
        uses: dtolnay/rust-toolchain@stable
        with:
          targets: aarch64-apple-darwin,x86_64-apple-darwin

      - name: Install Dependencies & Build Web Assets
        run: |
          npm ci
          npm run build

      - name: Increment Build Number (${{ github.run_number }})
        run: |
          # Update package.json / Tauri version metadata
          node -e "
            const fs = require('fs');
            const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
            const base = pkg.version.split('-')[0];
            pkg.version = base + '-build.' + process.env.BUILD_NUMBER;
            fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
          "

      # --- iOS Code Signing & .ipa Build ---
      - name: Import Apple Code-Signing Certificates & Provisioning Profile
        uses: apple-actions/import-codesign-certs@v2
        with:
          p12-file-base64: ${{ secrets.APPLE_CERTIFICATES_P12 }}
          p12-password: ${{ secrets.APPLE_CERTIFICATES_PASSWORD }}
          provisioning-profile-base64: ${{ secrets.APPLE_PROVISIONING_PROFILE }}

      - name: Inject Secrets into exportOptions.plist
        env:
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          IOS_BUNDLE_ID: ${{ secrets.IOS_BUNDLE_ID }}
          IOS_PROVISIONING_PROFILE_NAME: ${{ secrets.IOS_PROVISIONING_PROFILE_NAME }}
        run: |
          cat <<EOF > ios/App/exportOptions.plist
          <?xml version="1.0" encoding="UTF-8"?>
          <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
          <plist version="1.0">
          <dict>
              <key>method</key>
              <string>app-store-connect</string>
              <key>teamID</key>
              <string>${APPLE_TEAM_ID}</string>
              <key>signingStyle</key>
              <string>manual</string>
              <key>stripSwiftSymbols</key>
              <true/>
              <key>uploadSymbols</key>
              <true/>
              <key>provisioningProfiles</key>
              <dict>
                  <key>${IOS_BUNDLE_ID}</key>
                  <string>${IOS_PROVISIONING_PROFILE_NAME}</string>
              </dict>
          </dict>
          </plist>
          EOF

      - name: Sync Capacitor & Archive iOS .ipa
        run: |
          npx cap sync ios
          cd ios/App
          agvtool new-version -all ${{ github.run_number }}
          xcodebuild -workspace App.xcworkspace \
            -scheme App \
            -configuration Release \
            -archivePath $RUNNER_TEMP/App.xcarchive \
            archive
          xcodebuild -exportArchive \
            -archivePath $RUNNER_TEMP/App.xcarchive \
            -exportOptionsPlist exportOptions.plist \
            -exportPath $RUNNER_TEMP/ios-build

      - name: Upload iOS .ipa to TestFlight
        uses: apple-actions/upload-testflight-build@v1
        with:
          app-path: ${{ runner.temp }}/ios-build/App.ipa
          issuer-id: ${{ secrets.APP_STORE_CONNECT_ISSUER_ID }}
          api-key-id: ${{ secrets.APP_STORE_CONNECT_API_KEY_ID }}
          api-private-key: ${{ secrets.APP_STORE_CONNECT_API_KEY_BASE64 }}

      # --- macOS Universal Binary (.dmg & .app) ---
      - name: Build macOS Universal Binary (.dmg / .app)
        uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          args: --target universal-apple-darwin

      - name: Upload macOS Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: macos-universal-dmg
          path: src-tauri/target/universal-apple-darwin/release/bundle/dmg/*.dmg

  # ============================================================================
  # 2. Windows Runner (windows-latest)
  #    - Pulls Rust toolchains & WiX/NSIS natively for .exe and .msi installers
  # ============================================================================
  build-windows:
    name: Build Windows (.msi & .exe)
    runs-on: windows-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup Rust Toolchain
        uses: dtolnay/rust-toolchain@stable

      - name: Install Dependencies
        run: npm ci

      - name: Increment Build Number (PowerShell)
        shell: pwsh
        run: |
          $pkg = Get-Content package.json -Raw | ConvertFrom-Json
          $base = ($pkg.version -split '-')[0]
          $pkg.version = "$base-build.${{ github.run_number }}"
          $pkg | ConvertTo-Json -Depth 10 | Set-Content package.json

      - name: Build Windows .msi & .exe via Tauri
        uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Upload Windows .msi & .exe Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: windows-installers
          path: |
            src-tauri/target/release/bundle/msi/*.msi
            src-tauri/target/release/bundle/nsis/*.exe

  # ============================================================================
  # 3. Linux & Android Runner (ubuntu-latest)
  #    - Sets up Android SDK/NDK to package & sign .apk and .aab
  #    - Compiles Linux .deb and .AppImage with full PipeWire support
  # ============================================================================
  build-linux-android:
    name: Build Linux (.deb/.AppImage) & Android (.aab/.apk)
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Install Linux & PipeWire System Dependencies
        run: |
          sudo apt-get update
          sudo apt-get install -y \
            libwebkit2gtk-4.1-dev \
            build-essential \
            curl \
            wget \
            file \
            libxdo-dev \
            libssl-dev \
            libayatana-appindicator3-dev \
            librsvg2-dev \
            libpipewire-0.3-dev \
            libspa-0.2-dev \
            pkg-config

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup Java 17 & Android SDK/NDK
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Setup Rust Toolchain
        uses: dtolnay/rust-toolchain@stable

      - name: Install Dependencies & Build Web Assets
        run: |
          npm ci
          npm run build

      # --- Android .aab & .apk Build + Signing ---
      - name: Sync Capacitor & Build Android Release (.aab & .apk)
        run: |
          npx cap sync android
          cd android
          ./gradlew bundleRelease assembleRelease \
            -Pandroid.injected.version.code=${{ github.run_number }}

      - name: Decode Keystore in Memory & Sign Android .aab
        uses: r0adkll/sign-android-release@v1
        id: sign_aab
        with:
          releaseDirectory: android/app/build/outputs/bundle/release
          signingKeyBase64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
          alias: ${{ secrets.ANDROID_KEY_ALIAS }}
          keyStorePassword: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          keyPassword: ${{ secrets.ANDROID_KEY_PASSWORD }}

      - name: Upload Signed Android .aab to Google Play Internal Testing Track
        uses: r0adkll/upload-google-play@v1
        with:
          serviceAccountJsonPlainText: ${{ secrets.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON_BASE64 }}
          packageName: ${{ secrets.IOS_BUNDLE_ID }}
          releaseFiles: ${{ steps.sign_aab.outputs.signedReleaseFile }}
          track: internal
          status: completed

      # --- Linux .deb & .AppImage Build ---
      - name: Build Linux .deb & .AppImage via Tauri
        uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Upload Linux Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: linux-packages
          path: |
            src-tauri/target/release/bundle/deb/*.deb
            src-tauri/target/release/bundle/appimage/*.AppImage

  # ============================================================================
  # 4. Desktop GitHub Release & Automated Changelog Generator
  # ============================================================================
  publish-desktop-release:
    name: Publish Desktop Binaries & Changelog to GitHub Releases
    needs: [build-macos-ios, build-windows, build-linux-android]
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Download All Desktop Artifacts
        uses: actions/download-artifact@v4
        with:
          path: release-assets

      - name: Generate Automated Changelog from Commits
        id: changelog
        run: |
          PREV_TAG=$(git describe --tags --abbrev=0 HEAD^ 2>/dev/null || echo "")
          if [ -z "$PREV_TAG" ]; then
            NOTES=$(git log -n 20 --pretty=format:"- %s (%h) — %an")
          else
            NOTES=$(git log ${PREV_TAG}..HEAD --pretty=format:"- %s (%h) — %an")
          fi
          {
            echo "CHANGELOG<<EOF"
            echo "## Multi-Platform Release (Build #${{ github.run_number }})"
            echo ""
            echo "### What's Changed"
            echo "$NOTES"
            echo "EOF"
          } >> "$GITHUB_ENV"

      - name: Create GitHub Release & Attach Desktop Installers
        uses: softprops/action-gh-release@v2
        with:
          tag_name: v1.0.${{ github.run_number }}
          name: Nana SOS v1.0.${{ github.run_number }}
          body: ${{ env.CHANGELOG }}
          draft: false
          prerelease: false
          files: |
            release-assets/macos-universal-dmg/*.dmg
            release-assets/windows-installers/*.msi
            release-assets/windows-installers/*.exe
            release-assets/linux-packages/*.AppImage
            release-assets/linux-packages/*.deb

  # ============================================================================
  # 5. Team Notifications (Slack, Discord, & Email)
  # ============================================================================
  notify-team:
    name: Send Build Status Notifications
    needs: [build-macos-ios, build-windows, build-linux-android, publish-desktop-release]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - name: Determine Overall Build Status
        id: status
        run: |
          if [[ "${{ needs.build-macos-ios.result }}" == "success" && \
                "${{ needs.build-windows.result }}" == "success" && \
                "${{ needs.build-linux-android.result }}" == "success" && \
                "${{ needs.publish-desktop-release.result }}" == "success" ]]; then
            echo "state=SUCCESS" >> $GITHUB_OUTPUT
            echo "color=#16a34a" >> $GITHUB_OUTPUT
            echo "emoji=✅" >> $GITHUB_OUTPUT
          else
            echo "state=FAILED" >> $GITHUB_OUTPUT
            echo "color=#dc2626" >> $GITHUB_OUTPUT
            echo "emoji=🚨" >> $GITHUB_OUTPUT
          fi

      - name: Notify Slack
        if: env.SLACK_WEBHOOK_URL != ''
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
        run: |
          curl -X POST -H 'Content-type: application/json' \
            --data "{
              \"text\": \"${{ steps.status.outputs.emoji }} *Nana SOS Build #${{ github.run_number }}* — *${{ steps.status.outputs.state }}*\n• macOS/iOS: ${{ needs.build-macos-ios.result }}\n• Windows: ${{ needs.build-windows.result }}\n• Linux/Android: ${{ needs.build-linux-android.result }}\n• Release: ${{ github.server_url }}/${{ github.repository }}/releases\"
            }" \
            "$SLACK_WEBHOOK_URL"

      - name: Notify Discord
        if: env.DISCORD_WEBHOOK_URL != ''
        env:
          DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
        run: |
          curl -X POST -H 'Content-type: application/json' \
            --data "{
              \"content\": \"${{ steps.status.outputs.emoji }} **Nana SOS Build #${{ github.run_number }}** — **${{ steps.status.outputs.state }}**\n- macOS/iOS: \`${{ needs.build-macos-ios.result }}\`\n- Windows: \`${{ needs.build-windows.result }}\`\n- Linux/Android: \`${{ needs.build-linux-android.result }}\`\n- [View Workflow Run](${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }})\"
            }" \
            "$DISCORD_WEBHOOK_URL"

      - name: Notify Team via Email
        if: env.SMTP_USERNAME != ''
        uses: dawidd6/action-send-mail@v3
        env:
          SMTP_USERNAME: ${{ secrets.SMTP_USERNAME }}
        with:
          server_address: smtp.gmail.com
          server_port: 465
          secure: true
          username: ${{ secrets.SMTP_USERNAME }}
          password: ${{ secrets.SMTP_PASSWORD }}
          subject: "${{ steps.status.outputs.emoji }} Nana SOS Build #${{ github.run_number }} ${{ steps.status.outputs.state }}"
          to: team@nanasos.app
          from: "Nana SOS CI/CD <${{ secrets.SMTP_USERNAME }}>"
          body: |
            Build #${{ github.run_number }} finished with status: ${{ steps.status.outputs.state }}

            - macOS & iOS: ${{ needs.build-macos-ios.result }}
            - Windows: ${{ needs.build-windows.result }}
            - Linux & Android: ${{ needs.build-linux-android.result }}
            - Desktop Release: ${{ needs.publish-desktop-release.result }}

            Inspect logs: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
```
