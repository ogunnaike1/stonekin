#!/bin/bash
# bash optimise_glb.sh ../models : 2.5 MB of raw export becomes about 170 KB each
cd "$1" || exit 1
for f in *.raw.glb; do
  npx --yes @gltf-transform/cli@4.5.1 optimize "$f" "${f%.raw.glb}.glb" --compress meshopt --texture-compress webp --texture-size 1024 --join false --flatten false --instance false --palette false
done
