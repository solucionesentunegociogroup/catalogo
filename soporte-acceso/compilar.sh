#!/bin/zsh
# Arma «Soporte Tecnico.exe» con el NSIS que descarga electron-builder.
set -e
cd "${0:A:h}"
N=$(ls -d ~/Library/Caches/electron-builder/nsis-3*/nsis-3*(N) ~/Library/Caches/electron-builder/nsis/nsis-3*(N) | head -1)
LC_ALL=en_US.UTF-8 NSISDIR="$N" "$N/mac/makensis" -V2 -INPUTCHARSET UTF8 "-DSALIDA=${1:-$PWD/Soporte Tecnico.exe}" soporte.nsi
