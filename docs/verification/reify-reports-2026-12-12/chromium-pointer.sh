#!/bin/sh
# Headless Chrome otherwise reports no pointing device on this host.
exec /home/qvost/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome --ignore-certificate-errors --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 "$@"
