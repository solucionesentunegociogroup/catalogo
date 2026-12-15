#!/bin/zsh
# Arma «Soporte Tecnico.app» (Intel y Apple Silicon) y su .zip en la carpeta indicada.
set -e
cd "${0:A:h}"
DEST="${1:-$PWD}"
APP="$(mktemp -d)/Soporte Tecnico.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
clang -fobjc-arc -O2 -arch arm64 -arch x86_64 -mmacosx-version-min=11.0 -framework Cocoa soporte.m -o "$APP/Contents/MacOS/soporte"
cp soporte.icns "$APP/Contents/Resources/"
cat > "$APP/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Soporte técnico</string>
<key>CFBundleIdentifier</key><string>com.solucionesentunegocio.soporte</string>
<key>CFBundleExecutable</key><string>soporte</string>
<key>CFBundleIconFile</key><string>soporte</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>11.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
P
codesign --force --sign - "$APP"
ditto -c -k --keepParent "$APP" "$DEST/Soporte Tecnico (Mac).zip"
