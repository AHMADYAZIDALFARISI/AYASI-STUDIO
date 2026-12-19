#!/bin/sh
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for name in AYASI Setup; do
 flag=''
 if [ "$name" = Setup ]; then flag=-DINSTALL; fi
 gcc -x assembler-with-cpp $flag -c launcher.s -o "$tmp/x.o"
 ld -mi386pep --image-base 0x400000 --no-insert-timestamp -e start "$tmp/x.o" -o "$name.exe"
done
