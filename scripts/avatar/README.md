# Ask AI avatar

The character on the Ask AI start screen (`components/portfolio/david-avatar.tsx`) is rendered in Blender from these scripts. The frames are in `public/avatar/`.

## Needs

- Blender 5.3 with the MPFB extension (MakeHuman Plugin for Blender), from extensions.blender.org.
- MakeHuman CC0 asset packs, loaded into MPFB: `makehuman_system_assets`, `bodyparts05` (not used for the final beard), `faceunits01` (ARKit face controls) and `makehuman_system_poses`.

## Build and render

```sh
B=/Applications/Blender.app/Contents/MacOS/Blender
cd scripts/avatar
$B -b --python build.py                 # body, face shape, rig, skin, eyes, brows, lashes, teeth, shirt -> david.blend
$B -b david.blend --python look.py      # skin and eye colour, strand beard -> david_look.blend
for p in idle blink wave wave1 wave2 listening thinking thinkface; do
  $B -b david_look.blend --python render.py -- $p $PWD/out/$p.webp
done
cp out/*.webp ../../public/avatar/
```

- `build.py`: macro shape and face targets, after David's own avatar.
- `look.py`: skin tone, brown eyes, and a geometry nodes beard grown from a `beard` vertex group (it sits on a hair curves object, which Cycles renders).
- `poses.py`: bone directions per pose in world space.
- `render.py`: ARKit expressions per pose, studio lights, Cycles, transparent 512 px WebP.
