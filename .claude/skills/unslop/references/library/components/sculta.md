# Sculta: make the 3D model yourself

[Sculta](https://github.com/wrong-nebula/sculta) (GPL-3.0-or-later, wrong-nebula) is a headless 3D modeling engine for agents. You write a short declarative script, and it gives you a watertight mesh plus a preview PNG, then exports `.glb` for the web (also `.stl`, `.3mf`, `.step`, `.obj`). It runs from npm as WebAssembly: no GPU, no Blender, no API key. Use it when a page needs a 3D object and nobody has handed you a model. Then show the `.glb` with `r3f.md` (React) or plain Three.js / `<model-viewer>`.

**Licence:** run it through `npx` or install it into the project. Never copy Sculta's source or its `SKILL.md` into this repo. The models it exports are your own output.

Notes checked against `sculta-3d@0.4.6` (December 2026). Run `npx -y sculta-3d@0.4.6 spec` for the full language. It is twelve lines, so read it before the first script. Topic pages: `spec --topic deform|curves|uv|remesh|scene`.

## When it earns its weight
- **Yes:** hard-surface objects built from simple shapes: a product stand-in (bottle, mug, speaker, device body), a podium or display stage, a brand object (an extruded logo with `text3d` or `extrude2d`), an architectural fragment, a gear or mechanism, a stylised icon in 3D.
- **No:** organic or sculpted forms (faces, characters, animals, fabric), rigged or animated models, and photoreal scans. Sculta builds polyhedra with booleans, so use a real asset for those. Also no if a 2D image or a CSS 3D transform would do the job: the `r3f.md` weight rules still apply.

## Run it

```bash
npx -y sculta-3d@0.4.6 eval --strict --critique --out model.glb --render preview.png --view iso --size 640 model.sculta
```

Pin the version. Add `--scene` when the file holds more than one named part, because without it only the last-modified part is exported. Exit `3` means the strict manifold check failed.

**Optional MCP server** for iterative sessions (tools `eval`, `inspect`, `tx` checkpoints/rollback, `export`). This changes the agent's config, so ask the user first:

```bash
claude mcp add sculta -- npx -y -p sculta-3d@0.4.6 sculta-mcp
```

## The loop (fits unslop Phase 5's render-and-critique)
1. **Plan the object** from the brief: real dimensions, parts, and one material per part. Pick units with `units("cm")`; the default is metres.
2. **Write the whole object in one script.** Use variables, `def` macros and list comprehensions rather than copied lines. Prefix helper meshes with `_` so they are not exported.
3. **Eval with `--strict --critique`.** Every part must read `WT=ok NM=0`. **Read the `lint[...]` lines too:** a warning such as `FLOATING_SHELL` still exits `0`.
4. **Look at the preview PNG** (`--view quad` to check proportions, `iso` for the hero angle). Fix the proportions and re-run. The preview's lighting is a flat studio check, so judge the shape here and the look in the browser.
5. **Export once** to `.glb`, compress it (`npx gltfjsx model.glb --transform`, see `r3f.md`), and put it on the page.

## Language cheat sheet

```
units("cm")                                          # m|cm|mm|um|in|ft; Z is up while you model
body = box(sx,sy,sz) | cyl(r,h,segs=64) | cone(r0,r1,h) | sphere(r) | torus(R,r) | pipe(ro,ri,h)
       revolve([(r,z),...],segs=64)                  # lathe a profile: bottles, mugs, vases, lamps
       extrude2d([(x,y),...],z0,z1,holes=)  loft(...)  tube([(x,y,z),...],r=)  arc_tube(...)  text3d("A",height=,depth=)
ops:   | add(b,at=) | cut(b,at=) | intersect(b) | mirror(x) | array(n,step) | radial(n,r=)
       | shell(t,open_top=true) | bevel(top_rim|outer_rim|vertical|sharp|all, w, segs=3) | subsurf(1)
place: | move(x,y,z) | rot(rx,ry,rz) | on(base) | align(z,min,0)      # on() stacks a part on another
look:  | mat("name", color=(r,g,b), metallic=0, roughness=0.5, transmission=0, emissive=(r,g,b)) | smooth(35)
uv:    | unwrap()                                    # only if you will put an image texture on it
```

## What the exported GLB is like (checked)
- **Y-up, in metres.** The export converts Z-up to Y-up and your units to metres, so a 10 cm mug is `0.1` units tall in Three.js. Wrap it in drei `<Center>` / `<Bounds fit clip observe>` or set the camera from its bounds. Don't guess a scale.
- **Colours are sRGB in the script** and written to glTF in linear, as the spec requires. Pass your design-token colours as 0–1 sRGB.
- **Positions and normals only, no UVs,** unless you call `unwrap()`. Material colour, roughness, metalness and transmission all come through as glTF PBR.
- **Named nodes** match your part names (`--scene`), so `nodes.cap` in `gltfjsx` output can be animated or recoloured on its own.
- Small: a 1,000-face mug is about 40 KB before compression.

## Gotchas
- **No byte-order mark (BOM).** Windows PowerShell 5.1 `Set-Content -Encoding utf8` writes one, and Sculta fails with `unexpected character` on line 1. Write the script from a bash heredoc, or use `[IO.File]::WriteAllText(path, text)`. An editor that keeps an existing BOM keeps the problem, so delete the file and recreate it.
- **Overlap joined parts; don't make them just touch.** A handle that only touches the wall gives `FLOATING_SHELL`. Push it a few millimetres into the wall.
- **Make cutters taller than the target** so no faces are coplanar. Bevel before you `shell`.
- `cyl`/`box` are centred on the origin; use `on(base)` or `align(z,min,0)` to sit things on the ground.

## Example: a mug (verified, 1 part, watertight)

```
units("cm")
_handle = arc_tube(center=(3.9,0,5), rx=2.6, rz=2.6, start=-90, end=90, r=0.45)
mug = revolve([(0,0),(4,0),(4.2,0.4),(4.2,9.5),(4,10),(0,10)], segs=64) | bevel(outer_rim, 0.15) | shell(0.35, open_top=true) | add(_handle) | mat("glaze", color=(0.86,0.42,0.28), roughness=0.35) | smooth(35)
```

Multi-part version (product on a podium, export with `--scene`):

```
podium = cyl(0.6, 0.12, segs=96) | bevel(top_rim, 0.02, segs=3) | mat("stone", color=(0.92,0.90,0.86), roughness=0.8) | smooth(35)
bottle = revolve([(0,0),(0.12,0),(0.13,0.02),(0.13,0.34),(0.06,0.42),(0.04,0.5),(0,0.5)], segs=64) | on(podium) | mat("glass", color=(0.55,0.75,0.7), roughness=0.05, transmission=0.9) | smooth(40)
cap = cyl(0.045, 0.07, segs=48) | on(bottle) | mat("brass", color=(0.8,0.62,0.3), metallic=1, roughness=0.3)
```

## Slop check
- The model must be **the brand's object** at believable proportions, not a generic primitive with a bevel. A lone bevelled cube or sphere is the 3D version of a stock icon.
- Use 2–3 materials from the project palette, with roughness varied between them. One glossy material over everything looks like a render-engine default.
- Enough segments that curves don't facet at hero size (`segs=64`–`96` for round silhouettes), and `smooth()` on curved parts. Then `decimate()` if the file is heavy.
- Lighting and the a11y fallback (static image, `aria-label`, reduced motion) follow `r3f.md`.
