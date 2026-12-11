#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
base_apk="${BASE_APK:-$repo_root/releases/android/Andi-Kore-Office-3-Plus-v89.apk}"
output_apk="${OUTPUT_APK:-$repo_root/dist/Andi-Kore-Office-v90-Beta.apk}"
keystore="${KEYSTORE_PATH:-}"
alias_name="${KEY_ALIAS:-}"

for command_name in zip zipalign apksigner; do
  command -v "$command_name" >/dev/null 2>&1 || {
    echo "Perintah $command_name tidak ditemukan." >&2
    exit 1
  }
done

[[ -f "$base_apk" ]] || { echo "APK dasar tidak ditemukan: $base_apk" >&2; exit 1; }
[[ -f "$keystore" ]] || { echo "KEYSTORE_PATH tidak valid." >&2; exit 1; }
[[ -n "$alias_name" ]] || { echo "KEY_ALIAS belum diisi." >&2; exit 1; }
[[ -n "${KEYSTORE_PASSWORD:-}" ]] || { echo "KEYSTORE_PASSWORD belum diisi." >&2; exit 1; }
[[ -n "${KEY_PASSWORD:-}" ]] || { echo "KEY_PASSWORD belum diisi." >&2; exit 1; }

work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT
mkdir -p "$repo_root/dist"

cp "$base_apk" "$work_dir/unsigned.apk"
(
  cd "$repo_root/src"
  zip -q -u "$work_dir/unsigned.apk" \
    assets/public/shim/ai-anywhere.js \
    assets/public/shim/android-shim.js \
    assets/public/shim/ak-tools.js \
    assets/public/shim/guard.js \
    assets/public/ak-theme.js
)

# Tanda tangan lama tidak lagi sah setelah aset diganti.
zip -q -d "$work_dir/unsigned.apk" 'META-INF/*.RSA' 'META-INF/*.SF' 'META-INF/*.MF' || true
zipalign -f -p 4 "$work_dir/unsigned.apk" "$work_dir/aligned.apk"
apksigner sign \
  --ks "$keystore" \
  --ks-key-alias "$alias_name" \
  --ks-pass "env:KEYSTORE_PASSWORD" \
  --key-pass "env:KEY_PASSWORD" \
  --out "$output_apk" \
  "$work_dir/aligned.apk"
apksigner verify --verbose --print-certs "$output_apk"
sha256sum "$output_apk" > "$output_apk.sha256"
echo "Selesai: $output_apk"
