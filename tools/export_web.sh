#!/usr/bin/env bash
# Export the "Web" preset (single-thread HTML5) to build/web/index.html.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/web
godot --headless --path . --import --quit
godot --headless --path . --export-release "Web" build/web/index.html
ls -la build/web
