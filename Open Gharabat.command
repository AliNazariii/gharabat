#!/bin/zsh
# Finder launcher for the local Gharabat server on macOS.
set -eu
project_dir=${0:A:h}
runtime_dir="$project_dir/.runtime"
app_url="http://127.0.0.1:4387/"
service_label="ir.gharabat.local"

is_ready() {
  /usr/bin/curl --noproxy '*' -fs --max-time 2 "$app_url" |
    /usr/bin/grep -Fq '<title>قرابت | پیشخوان</title>'
}

if ! is_ready; then
  export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
  node_bin=$(command -v node) || {
    print -u2 'برای اجرای قرابت، Node.js نسخهٔ ۲۲٫۱۳ یا جدیدتر لازم است.'
    exit 1
  }
  mkdir -p "$runtime_dir"
  if /bin/launchctl list "$service_label" >/dev/null 2>&1; then
    /bin/launchctl start "$service_label"
  else
    /bin/launchctl submit -l "$service_label" \
      -o "$runtime_dir/server.log" -e "$runtime_dir/server-error.log" \
      -- /usr/bin/env HOST=127.0.0.1 PORT=4387 "$node_bin" "$project_dir/server.mjs"
  fi
  for attempt in {1..40}; do
    is_ready && break
    sleep 0.25
  done
fi

if ! is_ready; then
  print -u2 "قرابت روی پورت ۴۳۸۷ باز نشد. گزارش سرور در این فایل است:"
  print -u2 "$runtime_dir/server-error.log"
  exit 1
fi
/usr/bin/open "$app_url"
