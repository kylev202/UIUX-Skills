# React Bits component catalog

Index of all 222 free components in [React Bits](https://reactbits.dev) ([repo](https://github.com/DavidHDev/react-bits)), snapshot December 2026. React Bits is by David Haz.

**Licence: MIT + Commons Clause.** You can install these into an app, site or product, commercial included. You may **not** copy their source into this repo, a template pack or anything that redistributes the components themselves. So this file holds only names, our own notes and install commands. Install components into the *project* when you need them.

## Install

The project needs React. Pick the variant that matches the project: `JS` or `TS`, then `CSS` or `TW` (Tailwind).

```bash
npx shadcn@latest add @react-bits/<Name>-TS-TW      # shadcn CLI (namespace registry)
npx shadcn@latest add https://reactbits.dev/r/<Name>-TS-TW.json   # same, by URL
npx jsrepo@latest add https://reactbits.dev/r/<Name>-TS-TW       # jsrepo CLI
```

Then read the installed file: props, defaults and the usage example live at the top. Restyle it to the project's tokens. Don't ship it with demo colours like `#5227FF`.

No React (a plain HTML, Astro or Vue site)? Use `effects/` in this library (our own vanilla versions of the common effects). Vue Bits (vue-bits.dev), Svelte Bits and Solid Bits are sister ports.

## How to choose (read before picking)

1. **Start from the brief, not the catalog.** Pick an effect only when it carries an idea from the brief (e.g. "precision" -> `Crosshair`, "listening" -> `MagicRings`). If you can't say why it belongs, leave it out.
2. **Budget:** at most one `bg-hero` and one `cursor` per page, and usually zero cursors. Use no more than two motion effects above the fold.
3. **Risk column:** `L` = quiet and functional, a safe default. `M` = needs a reason in `decisions.md`. `H` = a loud trope or a heavy scene: only when the concept is built around it, and the critic must sign off. `Aurora`, `Particles`, `SplashCursor`, `GradientText`, `DecryptedText` and `GlitchText` are on the AI-slop atlas. Treat them as banned unless the brief demands them.
4. **Weight:** `WebGL` components cost GPU and battery. Lazy-mount them, pause them off-screen, render a static fallback under `prefers-reduced-motion`, and don't stack two WebGL canvases in one viewport. `DOM` components are the cheapest.
5. **Accessibility:** cursor effects are mouse-only, so never put meaning in them. Respect `prefers-reduced-motion` on every component (most expose a prop or need a wrapper check). Keep text readable over animated backgrounds (run the contrast script on the worst frame).
6. **Prefer the quiet workhorses:** `SplitText`, `BlurText`, `ScrollReveal`, `AnimatedContent`, `FadeContent`, `GradualBlur`, `Noise`, `SpotlightCard`, `TiltedCard`, `GlareHover`, `Magnet`, `LogoLoop`, `Counter`, `PillNav`, `Stepper`, `HoldButton`, `FuseButton`, `WarmTooltip`.

Roles: `bg-hero` hero background · `bg-section` quiet section texture · `cursor` cursor effect · `reveal` scroll/entrance · `hover` hover treatment · `text-hero` headline effect · `text-accent` small text effect · `nav` navigation · `gallery` image/card showcase · `card` card treatment · `control` input/control · `feedback` toast/like/sparks · `agent-ui` AI/agent interface parts · `logo` logo/wordmark treatment · `marquee` loops · `number` numbers/gauges · `overlay` texture/blur overlays · `playful` novelty and easter eggs.

## Quick index by role

- **agent-ui**: CallChip (L), LatticeLoader (L), PromptBar (L), RefineFrame (L), StatusMark (L), ThoughtLine (L), VoicePill (L), Orb (M), Strands (M)
- **bg-hero**: Grainient (L), SideRays (L), AcidSquares (M), Beams (M), CRTWarp (M), ColorBends (M), DarkVeil (M), Dither (M), FaultyTerminal (M), Ferrofluid (M), GhostFibers (M), GradientBlinds (M), GradientWaves (M), GridScan (M), HoloMosaic (M), Iridescence (M), LightPillar (M), LightRays (M), LiquidChrome (M), MagicRings (M), MicroSlats (M), MoltenMetal (M), PixelBlast (M), Plasma (M), PlasmaWave (M), Prism (M), Silk (M), SlicedWaves (M), Topography (M), AeroShards (H), Antigravity (H), Aurora (H), Balatro (H), CrystalizedBall (H), EvilEye (H), FluidGlass (H), Galaxy (H), Hyperspeed (H), LaserFlow (H), LetterGlitch (H), LightTunnel (H), Lightfall (H), Lightning (H), LineSpiral (H), LiquidEther (H), NeonGlyphs (H), Particles (H), PrismaticBurst (H), SoftAurora (H)
- **bg-section**: DotField (L), DotGrid (L), FloatingLines (L), LineWaves (L), RippleGrid (L), Threads (L), Waves (L), Cubes (M), CursorGrid (M), FluxLines (M), GradientASCII (M), MagnetLines (M), PatternWaves (M), PixelSnow (M), Radar (M), Scanner (M), ShapeGrid (M), ShapeWaves (M), WebThreads (M), MetaBalls (H)
- **card**: FlipCard (L), SpotlightCard (L), TiltedCard (L), GlassSurface (M), HoloCard (M), MagicBento (M), ModelViewer (M), ProfileCard (M), ReflectiveCard (H)
- **control**: AnimatedList (L), BellToggle (L), CodeSlots (L), FuseButton (L), GlideSelect (L), HoldButton (L), PeekRating (L), RubberSegment (L), ScrubField (L), SlideCommit (L), SpecularButton (L), SpringCheck (L), SquishSwitch (L), Stepper (L), SwipeRow (L), CometDial (M), ElasticSlider (M), JellyRadio (M), OptionWheel (M), WakeSlider (M), CurvedInput (H), FlyingButton (H), SlingButton (H)
- **cursor**: Crosshair (M), ImageTrail (M), TargetCursor (M), BlobCursor (H), GhostCursor (H), GlowCursor (H), PixelTrail (H), Ribbons (H), SplashCursor (H), SwarmCursor (H), TextCursor (H)
- **feedback**: PulseHeart (L), SwipeToast (L), WarmTooltip (L), ClickSpark (M)
- **gallery**: AccordionGallery (L), Carousel (L), Masonry (L), BounceCards (M), CardSwap (M), ChromaGrid (M), CircularCarousel (M), CircularGallery (M), DepthCarousel (M), DriftWall (M), FlexCarousel (M), FlyingPosters (M), GridMotion (M), InfiniteSpiral (M), MorphSlider (M), OrbitImages (M), Stack (M), DomeGallery (H), InfiniteMenu (H)
- **hover**: BorderGlow (L), GlareHover (L), Magnet (L), DecayCard (M), DitherVeil (M), GridDistortion (M), HalftoneReveal (M), PixelCard (M), PixelTransition (M), RippleDistortion (M), ShapeBlur (M), StarBorder (M), ElectricBorder (H)
- **logo**: MetallicPaint (M), TechText (M), ElasticMesh (H), ElectricLogo (H), NeonLogo (H)
- **marquee**: LogoLoop (L), CurvedLoop (M), ScrollVelocity (M), TextLoop (M)
- **nav**: BranchedMenu (L), LineSidebar (L), PillNav (L), StaggeredMenu (L), BubbleMenu (M), CardNav (M), Dock (M), FlowingMenu (M), GlassIcons (M), GooeyNav (M)
- **number**: CountUp (L), Counter (L), SloshGauge (M)
- **overlay**: GradualBlur (L), Noise (L)
- **playful**: Ballpit (M), FallingText (M), Folder (M), FolderFloat (M), Lanyard (M), Shredder (M), StickerPeel (M), TearTicket (M), DodgeField (H), PaperCrumple (H)
- **reveal**: AnimatedContent (L), FadeContent (L), ScrollExpand (L), ScrollFloat (L), ScrollReveal (L), ScrollStack (L), PixelSwap (M)
- **text-accent**: CircularText (M), ScrambledText (M), ShinyText (M), TrueFocus (M), DecryptedText (H), FuzzyText (H), GlitchText (H), GradientText (H)
- **text-hero**: BlurText (L), SplitText (L), ASCIIText (M), DepthText (M), EchoText (M), FoldText (M), MaskedHeading (M), RotatingText (M), Shuffle (M), SplitFlapText (M), StrokeText (M), TextPressure (M), TextType (M), VariableProximity (M), WarpText (M), ParticleText (H)

## Text animations (33)

| Component | Role | Risk | Tech | Deps | Our note |
|---|---|---|---|---|---|
| [ASCIIText](https://reactbits.dev/text-animations/ascii-text) | text-hero | M | WebGL | - | 3D ASCII headline; dev/retro. |
| [BlurText](https://reactbits.dev/text-animations/blur-text) | text-hero | L | DOM | motion | Blur-to-sharp reveal; safe headline entrance. |
| [CircularText](https://reactbits.dev/text-animations/circular-text) | text-accent | M | DOM | motion | Text on a rotating circle; badges, stickers. |
| [CountUp](https://reactbits.dev/text-animations/count-up) | number | L | DOM | motion | Number count-up; stats once, not everywhere. |
| [CurvedLoop](https://reactbits.dev/text-animations/curved-loop) | marquee | M | DOM | - | Text marquee on a curve. |
| [DecryptedText](https://reactbits.dev/text-animations/decrypted-text) | text-accent | H | Canvas | motion | Hacker decrypt effect; trope. |
| [DepthText](https://reactbits.dev/text-animations/depth-text) | text-hero | M | DOM | - | Extruded parallax type; bold display. |
| [EchoText](https://reactbits.dev/text-animations/echo-text) | text-hero | M | DOM | - | Ghost copies settling into a word. |
| [FallingText](https://reactbits.dev/text-animations/falling-text) | playful | M | DOM | matter-js | Letters fall into a draggable pile (matter-js). |
| [FoldText](https://reactbits.dev/text-animations/fold-text) | text-hero | M | DOM | gsap | Paper-fold line reveal; editorial. |
| [FuzzyText](https://reactbits.dev/text-animations/fuzzy-text) | text-accent | H | Canvas | - | Vibrating fuzzy text; 404 pages. |
| [GlitchText](https://reactbits.dev/text-animations/glitch-text) | text-accent | H | DOM | - | RGB glitch; trope. |
| [GradientText](https://reactbits.dev/text-animations/gradient-text) | text-accent | H | DOM | - | Animated gradient text; the default AI headline, avoid. |
| [MaskedHeading](https://reactbits.dev/text-animations/masked-heading) | text-hero | M | DOM | gsap | Image/mesh inside headline, word reveal. |
| [ParticleText](https://reactbits.dev/text-animations/particle-text) | text-hero | H | Canvas | - | Text from particles; heavy trope. |
| [RotatingText](https://reactbits.dev/text-animations/rotating-text) | text-hero | M | DOM | motion | Cycling phrase in headline; use for real alternatives only. |
| [ScrambledText](https://reactbits.dev/text-animations/scrambled-text) | text-accent | M | DOM | gsap | Text distorts near cursor. |
| [ScrollFloat](https://reactbits.dev/text-animations/scroll-float) | reveal | L | DOM | gsap | Per-character float on scroll. |
| [ScrollReveal](https://reactbits.dev/text-animations/scroll-reveal) | reveal | L | DOM | gsap | Paragraph unblurs on scroll; manifesto sections. |
| [ScrollVelocity](https://reactbits.dev/text-animations/scroll-velocity) | marquee | M | DOM | motion | Marquee tied to scroll speed; bold brands. |
| [ShinyText](https://reactbits.dev/text-animations/shiny-text) | text-accent | M | Canvas | - | Light sheen across text; badges, small labels. |
| [Shuffle](https://reactbits.dev/text-animations/shuffle) | text-hero | M | Canvas | @gsap/react, gsap | Character shuffle reveal. |
| [SplitFlapText](https://reactbits.dev/text-animations/split-flap-text) | text-hero | M | DOM | - | Departure-board flaps; travel, timing. |
| [SplitText](https://reactbits.dev/text-animations/split-text) | text-hero | L | DOM | @gsap/react, gsap | Staggered char/word entrance; workhorse. |
| [StrokeText](https://reactbits.dev/text-animations/stroke-text) | text-hero | M | DOM | gsap | Outline draws then fills; display headlines. |
| [TechText](https://reactbits.dev/text-animations/tech-text) | logo | M | Canvas | - | Wordmark to dashed vector paths on hover. |
| [TextCursor](https://reactbits.dev/text-animations/text-cursor) | cursor | H | DOM | - | Text/emoji cursor trail; toy. |
| [TextLoop](https://reactbits.dev/text-animations/text-loop) | marquee | M | DOM | gsap | Text marquee on SVG paths. |
| [TextPressure](https://reactbits.dev/text-animations/text-pressure) | text-hero | M | DOM | - | Variable-font pressure on cursor; type-led brands. |
| [TextType](https://reactbits.dev/text-animations/text-type) | text-hero | M | DOM | gsap | Typewriter; overused in AI heroes, prefer for terminals. |
| [TrueFocus](https://reactbits.dev/text-animations/true-focus) | text-accent | M | DOM | motion | Focus box moves word to word. |
| [VariableProximity](https://reactbits.dev/text-animations/variable-proximity) | text-hero | M | DOM | - | Variable-font weight by cursor distance. |
| [WarpText](https://reactbits.dev/text-animations/warp-text) | text-hero | M | WebGL | ogl | WebGL warp around pointer. |

## Animations (39)

| Component | Role | Risk | Tech | Deps | Our note |
|---|---|---|---|---|---|
| [AnimatedContent](https://reactbits.dev/animations/animated-content) | reveal | L | DOM | gsap | Scroll-in wrapper; keep to one preset per page. |
| [BlobCursor](https://reactbits.dev/animations/blob-cursor) | cursor | H | WebGL | three | Three.js liquid blob cursor; toy-like, desktop only. |
| [ClickSpark](https://reactbits.dev/animations/click-spark) | feedback | M | Canvas | - | Sparks on click; fine for playful brands, small doses. |
| [Crosshair](https://reactbits.dev/animations/crosshair) | cursor | M | Canvas | - | Measuring crosshair; suits dev tools, portfolios for engineers. |
| [CrystalizedBall](https://reactbits.dev/animations/crystalized-ball) | bg-hero | H | WebGL | ogl | Glass orb with electric rim; heavy hero centrepiece. |
| [Cubes](https://reactbits.dev/animations/cubes) | bg-section | M | WebGL | - | Cursor-facing 3D cube grid; techy section filler. |
| [CursorGrid](https://reactbits.dev/animations/cursor-grid) | bg-section | M | WebGL | - | Grid cells light behind cursor; subtle if low opacity. |
| [DitherVeil](https://reactbits.dev/animations/dither-veil) | hover | M | WebGL | ogl | 1-bit image that reveals colour under cursor; editorial. |
| [ElasticMesh](https://reactbits.dev/animations/elastic-mesh) | logo | H | WebGL | - | Inflatable squishy wordmark; playful brands only. |
| [ElectricBorder](https://reactbits.dev/animations/electric-border) | hover | H | WebGL | - | Lightning border; gaming/energy themes, one element max. |
| [ElectricLogo](https://reactbits.dev/animations/electric-logo) | logo | H | WebGL | ogl | Logo outlined in lightning; launch pages, not product UI. |
| [FadeContent](https://reactbits.dev/animations/fade-content) | reveal | L | DOM | gsap | Fade-in wrapper with texture options; default to plain fade. |
| [GhostCursor](https://reactbits.dev/animations/ghost-cursor) | cursor | H | WebGL | - | Smoke trail cursor; atmosphere pieces only. |
| [GlareHover](https://reactbits.dev/animations/glare-hover) | hover | L | DOM | - | Light sweep on hover; good for cards and CTAs. |
| [GlowCursor](https://reactbits.dev/animations/glow-cursor) | cursor | H | WebGL | - | Light trail cursor; dark moody sites only. |
| [GradualBlur](https://reactbits.dev/animations/gradual-blur) | overlay | L | DOM | - | Progressive edge blur for scroll containers; very useful. |
| [HalftoneReveal](https://reactbits.dev/animations/halftone-reveal) | hover | M | WebGL | - | Halftone image that resolves under cursor; print-feel sites. |
| [ImageTrail](https://reactbits.dev/animations/image-trail) | cursor | M | DOM | gsap | Images spawn along cursor path; fashion/portfolio heroes. |
| [LaserFlow](https://reactbits.dev/animations/laser-flow) | bg-hero | H | WebGL | - | Light beam pouring onto content; dramatic launch heroes. |
| [LogoLoop](https://reactbits.dev/animations/logo-loop) | marquee | L | DOM | - | Logo marquee with hover pause; standard social proof. |
| [Magnet](https://reactbits.dev/animations/magnet) | hover | L | DOM | - | Element eases toward cursor; nice on primary buttons. |
| [MetaBalls](https://reactbits.dev/animations/meta-balls) | bg-section | H | WebGL | - | Merging liquid blobs; dated if overused. |
| [MetallicPaint](https://reactbits.dev/animations/metallic-paint) | logo | M | WebGL | - | Liquid chrome over logo; premium/tech wordmarks. |
| [NeonLogo](https://reactbits.dev/animations/neon-logo) | logo | H | WebGL | - | Neon heat-map logo; nightlife/gaming. |
| [Noise](https://reactbits.dev/animations/noise) | overlay | L | Canvas | - | Film grain overlay; cheap way to kill flat gradients. |
| [OrbitImages](https://reactbits.dev/animations/orbit-images) | gallery | M | DOM | - | Images orbit a path; integrations/ecosystem sections. |
| [PixelSwap](https://reactbits.dev/animations/pixel-swap) | reveal | M | DOM | - | Pixel-wave content swap; retro or game brands. |
| [PixelTrail](https://reactbits.dev/animations/pixel-trail) | cursor | H | WebGL | - | Gooey pixel cursor trail; toy. |
| [PixelTransition](https://reactbits.dev/animations/pixel-transition) | hover | M | Canvas | - | Pixel dissolve card swap; retro feel. |
| [Ribbons](https://reactbits.dev/animations/ribbons) | cursor | H | WebGL | - | Ribbon cursor trail; toy. |
| [RippleDistortion](https://reactbits.dev/animations/ripple-distortion) | hover | M | WebGL | ogl | Water ripple over content; image heroes. |
| [ScrollExpand](https://reactbits.dev/animations/scroll-expand) | reveal | L | DOM | - | Media frame grows to full bleed on scroll; strong storytelling. |
| [ShapeBlur](https://reactbits.dev/animations/shape-blur) | hover | M | WebGL | - | Logo defocuses under pointer; subtle brand moment. |
| [SplashCursor](https://reactbits.dev/animations/splash-cursor) | cursor | H | WebGL | - | Fluid ink sim cursor; the classic AI-landing trope, avoid. |
| [StarBorder](https://reactbits.dev/animations/star-border) | hover | M | Canvas | - | Light travelling a button outline; one CTA max. |
| [StickerPeel](https://reactbits.dev/animations/sticker-peel) | playful | M | WebGL | - | Peelable sticker; fun easter egg, not core UI. |
| [Strands](https://reactbits.dev/animations/strands) | agent-ui | M | WebGL | - | Siri-like glowing orb; voice/AI assistant states. |
| [SwarmCursor](https://reactbits.dev/animations/swarm-cursor) | cursor | H | WebGL | - | Particle swarm cursor; toy. |
| [TargetCursor](https://reactbits.dev/animations/target-cursor) | cursor | M | DOM | - | Reticle snaps to targets; game/dev portfolios. |

## Backgrounds (67)

| Component | Role | Risk | Tech | Deps | Our note |
|---|---|---|---|---|---|
| [AcidSquares](https://reactbits.dev/backgrounds/acid-squares) | bg-hero | M | WebGL | - | Glossy square field under coloured lights. |
| [AeroShards](https://reactbits.dev/backgrounds/aero-shards) | bg-hero | H | WebGL | vgpu | Glass shard ribbons; heavy WebGPU-style scene. |
| [Antigravity](https://reactbits.dev/backgrounds/antigravity) | bg-hero | H | WebGL | - | Particle ring around cursor; AI-landing trope. |
| [Aurora](https://reactbits.dev/backgrounds/aurora) | bg-hero | H | WebGL | - | Soft aurora band; the most overused AI hero, avoid by default. |
| [Balatro](https://reactbits.dev/backgrounds/balatro) | bg-hero | H | WebGL | - | Swirling pixel paint; game-flavoured. |
| [Ballpit](https://reactbits.dev/backgrounds/ballpit) | playful | M | WebGL | - | Physics ball pit; playful brands, kids, events. |
| [Beams](https://reactbits.dev/backgrounds/beams) | bg-hero | M | WebGL | - | Glossy dark ribbons catching light; premium dark heroes. |
| [CRTWarp](https://reactbits.dev/backgrounds/crt-warp) | bg-hero | M | WebGL | - | Curved CRT plasma; retro-tech concept pages. |
| [ColorBends](https://reactbits.dev/backgrounds/color-bends) | bg-hero | M | WebGL | three | Flowing colour bends; vivid creative heroes. |
| [DarkVeil](https://reactbits.dev/backgrounds/dark-veil) | bg-hero | M | WebGL | - | Silky light veil in dark; quiet premium hero. |
| [Dither](https://reactbits.dev/backgrounds/dither) | bg-hero | M | WebGL | - | Dithered waves with palettes; retro/editorial. |
| [DotField](https://reactbits.dev/backgrounds/dot-field) | bg-section | L | WebGL | - | Dot field with lens; restrained texture. |
| [DotGrid](https://reactbits.dev/backgrounds/dot-grid) | bg-section | L | WebGL | - | Springy dot grid; subtle interactive texture. |
| [EvilEye](https://reactbits.dev/backgrounds/evil-eye) | bg-hero | H | WebGL | ogl | Procedural eye; horror/occult concepts only. |
| [FaultyTerminal](https://reactbits.dev/backgrounds/faulty-terminal) | bg-hero | M | WebGL | - | Glitchy glyph terminal; security/hacker themes. |
| [Ferrofluid](https://reactbits.dev/backgrounds/ferrofluid) | bg-hero | M | WebGL | - | Magnetic fluid spikes; striking hardware/science hero. |
| [FloatingLines](https://reactbits.dev/backgrounds/floating-lines) | bg-section | L | WebGL | - | Fine line waves; calm SaaS backdrop. |
| [FluxLines](https://reactbits.dev/backgrounds/flux-lines) | bg-section | M | WebGL | - | Magnetic flux lines; physics/energy brands. |
| [Galaxy](https://reactbits.dev/backgrounds/galaxy) | bg-hero | H | WebGL | - | Starfield flight; space trope. |
| [GhostFibers](https://reactbits.dev/backgrounds/ghost-fibers) | bg-hero | M | WebGL | - | Glowing fibres with depth of field; elegant dark hero. |
| [GradientASCII](https://reactbits.dev/backgrounds/gradient-ascii) | bg-section | M | WebGL | - | Gradient glows in ASCII; dev-tool character. |
| [GradientBlinds](https://reactbits.dev/backgrounds/gradient-blinds) | bg-hero | M | WebGL | - | Satin blinds with spotlight; refined, distinctive. |
| [GradientWaves](https://reactbits.dev/backgrounds/gradient-waves) | bg-hero | M | WebGL | - | Lit satin waves; calmer alternative to Aurora. |
| [Grainient](https://reactbits.dev/backgrounds/grainient) | bg-hero | L | WebGL | - | Grainy flowing gradient; tasteful default if you need one. |
| [GridDistortion](https://reactbits.dev/backgrounds/grid-distortion) | hover | M | WebGL | - | Image breaks into blocks under cursor. |
| [GridMotion](https://reactbits.dev/backgrounds/grid-motion) | gallery | M | DOM | - | Tilted tile wall that drifts; portfolio intros. |
| [GridScan](https://reactbits.dev/backgrounds/grid-scan) | bg-hero | M | WebGL | - | 3D grid room with scan light; sci-fi/security. |
| [HoloMosaic](https://reactbits.dev/backgrounds/holo-mosaic) | bg-hero | M | WebGL | - | Holographic tiles; collectibles, fashion. |
| [Hyperspeed](https://reactbits.dev/backgrounds/hyperspeed) | bg-hero | H | WebGL | three | Light-trail highway; speed trope, heavy. |
| [Iridescence](https://reactbits.dev/backgrounds/iridescence) | bg-hero | M | WebGL | - | Iridescent liquid; cosmetics, fashion. |
| [LetterGlitch](https://reactbits.dev/backgrounds/letter-glitch) | bg-hero | H | WebGL | - | Glitching letter field; hacker trope. |
| [LightPillar](https://reactbits.dev/backgrounds/light-pillar) | bg-hero | M | WebGL | - | Pillar of light; single focal hero. |
| [LightRays](https://reactbits.dev/backgrounds/light-rays) | bg-hero | M | WebGL | - | Volumetric rays from an edge; cinematic, good behind headlines. |
| [LightTunnel](https://reactbits.dev/backgrounds/light-tunnel) | bg-hero | H | WebGL | - | Fibre-optic tunnel; heavy. |
| [Lightfall](https://reactbits.dev/backgrounds/lightfall) | bg-hero | H | WebGL | - | Falling light streaks; heavy. |
| [Lightning](https://reactbits.dev/backgrounds/lightning) | bg-hero | H | WebGL | - | Lightning strikes; energy/gaming only. |
| [LineSpiral](https://reactbits.dev/backgrounds/line-spiral) | bg-hero | H | WebGL | - | Spiral line tunnel; hypnotic, heavy. |
| [LineWaves](https://reactbits.dev/backgrounds/line-waves) | bg-section | L | WebGL | - | Silky line waves; quiet backdrop. |
| [LiquidChrome](https://reactbits.dev/backgrounds/liquid-chrome) | bg-hero | M | WebGL | - | Chrome ribbons; Y2K/premium tech. |
| [LiquidEther](https://reactbits.dev/backgrounds/liquid-ether) | bg-hero | H | WebGL | - | Cursor fluid; trope. |
| [MagicRings](https://reactbits.dev/backgrounds/magic-rings) | bg-hero | M | WebGL | - | Pulsing rings; audio/AI listening states. |
| [MagnetLines](https://reactbits.dev/backgrounds/magnet-lines) | bg-section | M | WebGL | - | Lines swing to cursor; playful-technical texture. |
| [MicroSlats](https://reactbits.dev/backgrounds/micro-slats) | bg-hero | M | WebGL | ogl | Slat sea in perspective; distinctive, architectural. |
| [MoltenMetal](https://reactbits.dev/backgrounds/molten-metal) | bg-hero | M | WebGL | - | Caustic filaments; hardware, energy. |
| [NeonGlyphs](https://reactbits.dev/backgrounds/neon-glyphs) | bg-hero | H | WebGL | - | Floating neon glyphs; cyberpunk. |
| [Orb](https://reactbits.dev/backgrounds/orb) | agent-ui | M | WebGL | - | Breathing colour ring; AI assistant presence. |
| [Particles](https://reactbits.dev/backgrounds/particles) | bg-hero | H | WebGL | - | Particle field with lines; generic trope, avoid. |
| [PatternWaves](https://reactbits.dev/backgrounds/pattern-waves) | bg-section | M | WebGL | ogl | Halftone surface draped like silk; editorial-tech. |
| [PixelBlast](https://reactbits.dev/backgrounds/pixel-blast) | bg-hero | M | WebGL | - | Dithered pixel clouds; game/retro. |
| [PixelSnow](https://reactbits.dev/backgrounds/pixel-snow) | bg-section | M | WebGL | - | Pixel snowfall; seasonal only. |
| [Plasma](https://reactbits.dev/backgrounds/plasma) | bg-hero | M | WebGL | - | Satin light folds; moody dark hero. |
| [PlasmaWave](https://reactbits.dev/backgrounds/plasma-wave) | bg-hero | M | WebGL | - | Twin plasma ribbons; energetic hero. |
| [Prism](https://reactbits.dev/backgrounds/prism) | bg-hero | M | WebGL | - | Spectral prism; optics, AI, creative. |
| [PrismaticBurst](https://reactbits.dev/backgrounds/prismatic-burst) | bg-hero | H | WebGL | - | Prismatic ray burst; loud. |
| [Radar](https://reactbits.dev/backgrounds/radar) | bg-section | M | WebGL | - | Radar sweep with contacts; monitoring/security. |
| [RippleGrid](https://reactbits.dev/backgrounds/ripple-grid) | bg-section | L | WebGL | - | Grid rippling like water; restrained. |
| [Scanner](https://reactbits.dev/backgrounds/scanner) | bg-section | M | WebGL | - | Scan-beam interference lines; tech. |
| [ShapeGrid](https://reactbits.dev/backgrounds/shape-grid) | bg-section | M | Canvas | - | Shape grid lighting under cursor. |
| [ShapeWaves](https://reactbits.dev/backgrounds/shape-waves) | bg-section | M | WebGL | vgpu | Geometric shapes on waves; playful-geometric. |
| [SideRays](https://reactbits.dev/backgrounds/side-rays) | bg-hero | L | WebGL | - | Light shafts from a corner; subtle and flattering. |
| [Silk](https://reactbits.dev/backgrounds/silk) | bg-hero | M | WebGL | - | Glossy satin folds; luxury, beauty. |
| [SlicedWaves](https://reactbits.dev/backgrounds/sliced-waves) | bg-hero | M | WebGL | - | Light sliced into bars; music/data. |
| [SoftAurora](https://reactbits.dev/backgrounds/soft-aurora) | bg-hero | H | WebGL | - | Perlin aurora; same trope as Aurora. |
| [Threads](https://reactbits.dev/backgrounds/threads) | bg-section | L | WebGL | - | Fine threads parting around cursor; calm. |
| [Topography](https://reactbits.dev/backgrounds/topography) | bg-hero | M | WebGL | - | Glowing contour landscape; outdoors, maps, data. |
| [Waves](https://reactbits.dev/backgrounds/waves) | bg-section | L | WebGL | - | Dense swaying lines; calm texture. |
| [WebThreads](https://reactbits.dev/backgrounds/web-threads) | bg-section | M | WebGL | - | Woven light threads; network/graph brands. |

## Components (48)

| Component | Role | Risk | Tech | Deps | Our note |
|---|---|---|---|---|---|
| [AccordionGallery](https://reactbits.dev/components/accordion-gallery) | gallery | L | DOM | gsap | Expanding panels with parallax; solid showcase. |
| [AnimatedList](https://reactbits.dev/components/animated-list) | control | L | DOM | - | Keyboard-friendly animated list. |
| [BorderGlow](https://reactbits.dev/components/border-glow) | hover | L | DOM | - | Directional glowing border on cards. |
| [BounceCards](https://reactbits.dev/components/bounce-cards) | gallery | M | DOM | - | Fanned photo cards; personal/portfolio. |
| [BubbleMenu](https://reactbits.dev/components/bubble-menu) | nav | M | DOM | gsap | Circular expanding menu; playful mobile nav. |
| [CardNav](https://reactbits.dev/components/card-nav) | nav | M | DOM | - | Nav that opens into link cards; marketing sites. |
| [CardSwap](https://reactbits.dev/components/card-swap) | gallery | M | DOM | - | Auto-cycling 3D card stack; feature tours. |
| [Carousel](https://reactbits.dev/components/carousel) | gallery | L | DOM | - | Swipeable cards with autoplay; general purpose. |
| [ChromaGrid](https://reactbits.dev/components/chroma-grid) | gallery | M | DOM | - | Greyscale grid, colour under spotlight; team pages. |
| [CircularCarousel](https://reactbits.dev/components/circular-carousel) | gallery | M | DOM | - | 3D image ring with momentum. |
| [CircularGallery](https://reactbits.dev/components/circular-gallery) | gallery | M | WebGL | - | Curved draggable gallery. |
| [Counter](https://reactbits.dev/components/counter) | number | L | DOM | - | Odometer digits; pricing, stats, dashboards. |
| [CurvedInput](https://reactbits.dev/components/curved-input) | control | H | DOM | - | Arc-shaped input; novelty, hurts usability. |
| [DecayCard](https://reactbits.dev/components/decay-card) | hover | M | WebGL | - | Image melts under pointer; art/editorial. |
| [DepthCarousel](https://reactbits.dev/components/depth-carousel) | gallery | M | DOM | gsap | Cards receding on a 3D rail. |
| [Dock](https://reactbits.dev/components/dock) | nav | M | DOM | - | macOS dock magnification; app-like portfolios. |
| [DomeGallery](https://reactbits.dev/components/dome-gallery) | gallery | H | DOM | @use-gesture/react | Images on a dome; immersive but heavy. |
| [DriftWall](https://reactbits.dev/components/drift-wall) | gallery | M | DOM | - | Endless perspective tile wall. |
| [ElasticSlider](https://reactbits.dev/components/elastic-slider) | control | M | DOM | - | Rubbery slider; delightful settings UI. |
| [FlexCarousel](https://reactbits.dev/components/flex-carousel) | gallery | M | WebGL | ogl | Image row through liquid-glass edges. |
| [FlowingMenu](https://reactbits.dev/components/flowing-menu) | nav | M | DOM | - | Full-height menu with marquee reveals; agencies. |
| [FluidGlass](https://reactbits.dev/components/fluid-glass) | bg-hero | H | WebGL | - | Refracting 3D glass object; heavy hero. |
| [FlyingPosters](https://reactbits.dev/components/flying-posters) | gallery | M | WebGL | - | Twisting 3D posters on scroll; events, film. |
| [Folder](https://reactbits.dev/components/folder) | playful | M | WebGL | - | Openable folder with pages; file/portfolio metaphors. |
| [GlassIcons](https://reactbits.dev/components/glass-icons) | nav | M | WebGL | - | Liquid-glass icon tiles; app grids. |
| [GlassSurface](https://reactbits.dev/components/glass-surface) | card | M | WebGL | - | Refractive glass panel; nav bars, overlays. |
| [GooeyNav](https://reactbits.dev/components/gooey-nav) | nav | M | WebGL | - | Gooey active pill; playful nav. |
| [HoloCard](https://reactbits.dev/components/holo-card) | card | M | WebGL | - | Holographic foil trading card; collectibles, rewards. |
| [InfiniteMenu](https://reactbits.dev/components/infinite-menu) | gallery | H | WebGL | - | Draggable sphere of tiles; heavy. |
| [InfiniteSpiral](https://reactbits.dev/components/infinite-spiral) | gallery | M | DOM | - | Image helix loop. |
| [Lanyard](https://reactbits.dev/components/lanyard) | playful | M | WebGL | three | Swinging 3D badge; event/conference pages. |
| [LineSidebar](https://reactbits.dev/components/line-sidebar) | nav | L | DOM | - | List nav with proximity highlight; docs sidebars. |
| [MagicBento](https://reactbits.dev/components/magic-bento) | card | M | Canvas | - | Bento with edge light; feature grids, avoid default bento slop. |
| [Masonry](https://reactbits.dev/components/masonry) | gallery | L | DOM | - | Masonry with lightbox; image-heavy sites. |
| [ModelViewer](https://reactbits.dev/components/model-viewer) | card | M | WebGL | @react-three/drei, @react-three/fiber, three | Framed 3D model viewer; product pages (R3F). |
| [MorphSlider](https://reactbits.dev/components/morph-slider) | gallery | M | WebGL | gsap, ogl | Displacement image transitions. |
| [OptionWheel](https://reactbits.dev/components/option-wheel) | control | M | DOM | - | Scroll-wheel picker; mobile-style pickers. |
| [PillNav](https://reactbits.dev/components/pill-nav) | nav | L | DOM | - | Pill nav with rolling labels; polished default. |
| [PixelCard](https://reactbits.dev/components/pixel-card) | hover | M | Canvas | - | Pixels twinkle in on hover. |
| [ProfileCard](https://reactbits.dev/components/profile-card) | card | M | DOM | - | Tilting foil profile card; team/personal. |
| [ReflectiveCard](https://reactbits.dev/components/reflective-card) | card | H | WebGL | - | Metal card reflecting camera; novelty, needs permission. |
| [ScrollStack](https://reactbits.dev/components/scroll-stack) | reveal | L | DOM | - | Pinned stacking cards on scroll; feature stories. |
| [SpecularButton](https://reactbits.dev/components/specular-button) | control | L | WebGL | - | Glass button with gliding highlight. |
| [SpotlightCard](https://reactbits.dev/components/spotlight-card) | card | L | DOM | - | Pointer spotlight card; tasteful default. |
| [Stack](https://reactbits.dev/components/stack) | gallery | M | DOM | motion | Draggable card pile; testimonials, photos. |
| [StaggeredMenu](https://reactbits.dev/components/staggered-menu) | nav | L | DOM | gsap | Full-screen menu with stagger; mobile nav. |
| [Stepper](https://reactbits.dev/components/stepper) | control | L | DOM | - | Multi-step flow; onboarding, forms. |
| [TiltedCard](https://reactbits.dev/components/tilted-card) | card | L | DOM | - | Tilt with glare and layers; product cards. |

## Micro-interactions (35)

| Component | Role | Risk | Tech | Deps | Our note |
|---|---|---|---|---|---|
| [BellToggle](https://reactbits.dev/micro/bell-toggle) | control | L | DOM | motion | Notification toggle with bell ring. |
| [BranchedMenu](https://reactbits.dev/micro/branched-menu) | nav | L | DOM | - | Tree menu tracing to selection; docs, settings. |
| [CallChip](https://reactbits.dev/micro/call-chip) | agent-ui | L | DOM | - | Tool-call chip with timer and result state. |
| [CodeSlots](https://reactbits.dev/micro/code-slots) | control | L | DOM | motion | OTP input with paste/autofill. |
| [CometDial](https://reactbits.dev/micro/comet-dial) | control | M | DOM | motion | Flickable dial; audio/creative tools. |
| [DodgeField](https://reactbits.dev/micro/dodge-field) | playful | H | DOM | motion | Element dodges pointer; joke UI only. |
| [FlipCard](https://reactbits.dev/micro/flip-card) | card | L | DOM | motion | 3D flip card on click/drag. |
| [FlyingButton](https://reactbits.dev/micro/flying-button) | control | H | WebGL | - | Rocket button with WebGL smoke; heavy novelty. |
| [FolderFloat](https://reactbits.dev/micro/folder-float) | playful | M | DOM | matter-js | Notes spring from folder (matter-js). |
| [FuseButton](https://reactbits.dev/micro/fuse-button) | control | L | DOM | - | Done state with undo fuse; great destructive-action UX. |
| [GlideSelect](https://reactbits.dev/micro/glide-select) | control | L | DOM | - | Select with gliding highlight. |
| [HoldButton](https://reactbits.dev/micro/hold-button) | control | L | DOM | - | Hold-to-confirm; destructive or payment actions. |
| [JellyRadio](https://reactbits.dev/micro/jelly-radio) | control | M | DOM | motion | Squishy radio chips. |
| [LatticeLoader](https://reactbits.dev/micro/lattice-loader) | agent-ui | L | DOM | - | Agent status row with stopwatch. |
| [PaperCrumple](https://reactbits.dev/micro/paper-crumple) | playful | H | WebGL | three | Crumple an image in 3D; novelty. |
| [PeekRating](https://reactbits.dev/micro/peek-rating) | control | L | DOM | - | Star rating with lift preview. |
| [PromptBar](https://reactbits.dev/micro/prompt-bar) | agent-ui | L | Canvas | motion | Full chat composer (@, /, model picker, mic). |
| [PulseHeart](https://reactbits.dev/micro/pulse-heart) | feedback | L | DOM | - | Like button with count tick. |
| [RefineFrame](https://reactbits.dev/micro/refine-frame) | agent-ui | L | Canvas | - | Image generation stages without layout shift. |
| [RubberSegment](https://reactbits.dev/micro/rubber-segment) | control | L | DOM | motion | Segmented control with stretchy thumb. |
| [ScrubField](https://reactbits.dev/micro/scrub-field) | control | L | DOM | motion | Drag-to-scrub number field; design tools. |
| [Shredder](https://reactbits.dev/micro/shredder) | playful | M | Canvas | - | Drag rows into a shredder; delete with flair. |
| [SlideCommit](https://reactbits.dev/micro/slide-commit) | control | L | DOM | motion | Slide to confirm with progress. |
| [SlingButton](https://reactbits.dev/micro/sling-button) | control | H | DOM | motion | Slingshot send button; novelty. |
| [SloshGauge](https://reactbits.dev/micro/slosh-gauge) | number | M | DOM | - | Liquid tank gauge; quotas, hydration, storage. |
| [SpringCheck](https://reactbits.dev/micro/spring-check) | control | L | DOM | motion | Checkbox with strike-through; todo lists. |
| [SquishSwitch](https://reactbits.dev/micro/squish-switch) | control | L | DOM | motion | Switch with squash and stretch. |
| [StatusMark](https://reactbits.dev/micro/status-mark) | agent-ui | L | DOM | motion | Idle-progress-done status glyph. |
| [SwipeRow](https://reactbits.dev/micro/swipe-row) | control | L | DOM | motion | Swipe-to-reveal row actions; mobile lists. |
| [SwipeToast](https://reactbits.dev/micro/swipe-toast) | feedback | L | DOM | motion | Dismissible toast with time fuse. |
| [TearTicket](https://reactbits.dev/micro/tear-ticket) | playful | M | DOM | motion | Tear-off ticket stub; events, rewards. |
| [ThoughtLine](https://reactbits.dev/micro/thought-line) | agent-ui | L | DOM | motion | Collapsible reasoning trace header. |
| [VoicePill](https://reactbits.dev/micro/voice-pill) | agent-ui | L | Canvas | - | Mic button to live equalizer capsule. |
| [WakeSlider](https://reactbits.dev/micro/wake-slider) | control | M | DOM | motion | Bar slider with speed wake. |
| [WarmTooltip](https://reactbits.dev/micro/warm-tooltip) | feedback | L | DOM | motion | Tooltip group with warm-up delay; correct tooltip behaviour. |
