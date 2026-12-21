# Verdant graphics checks

For the most detail, choose **Settings → Rendering → 4K · HDR lighting** on a computer with a dedicated graphics card. Turn on **Weather, particles and light**. Press **F8** with a unit selected to inspect the model in perspective. Press **F8** again to return to the overhead view. The game works offline.

| Rendering mode | What it loads |
| --- | --- |
| 4K · HDR lighting | The scene fits inside 3840 × 2160 in landscape. Floating-point lighting on supported devices is tone-mapped for SDR screens. |
| Native · up to 4K | Uses the same fine materials on suitable hardware. Output follows screen size and pixel density. |
| High detail | Uses 2048-square terrain and building maps. |
| Automatic | Reduces work on phones and software renderers. |
| Performance and Compatibility | Use procedural terrain. Compatibility uses the Canvas map. |

## Match captures

These screenshots use the released game offline with the same French citadel on valley seed 574. The weather and rendering mode differ.

| Capture | Verification |
| --- | --- |
| [Citadel in sunlight at 3840 × 2160](verdant-citadel-4k.jpg) | Native mode loaded six 4096-square terrain images at a smaller viewport. After resizing, the WebGL buffer and screenshot both measured 3840 × 2160. The context stayed active with no GL error. |
| [Court in perspective](verdant-court.jpg) | F8 brought the camera down to the selected manor. The towers, training yard, market and walking units remain visible without the command panels. |
| [Spring rain at 1280 × 720](verdant-rain.jpg) | Automatic chose the lighter 960 × 540 scene on the software renderer. The controls and weather overlay followed the full viewport. |

## [Woodland at 3840 × 2160](verdant-4k.jpg)

The fixed-camera landscape test rendered 292,328 triangles with six 4096-square images loaded into WebGL and no GL errors. The test isolates terrain, vegetation and lighting. Starting an entire match directly in the highest 4K mode exceeded the 200-second test timeout on the four-core software renderer. Use Automatic on a machine without GPU acceleration.

## Surfaces and memory

The downloads include seven terrain materials at 2048 and 4096 pixels per side. Each material has a color map and an OpenGL normal map that controls the direction of reflected light. Both Poly Haven catalog tools returned matching 4K file descriptors. Each JPEG matched the advertised length, digest and dimensions before WebP encoding at the original 4096 × 4096 size. [File manifest](../hdtextures/landscape-sources.json) · [CC0 credits](../hdtextures/credits.txt)

An uncompressed pair of 4096-square RGBA textures with mipmaps occupies about 171 MiB of graphics memory. The game loads one pair at a time for grass, gravel and a regional surface, then adds snow for winter. Snow is released when the cover recedes. A failed high-resolution decode retries the pair at 2048. Phones and browsers reporting less than 4 GiB of device memory keep the smaller terrain maps. Automatic on mobile skips scan decoding altogether. The single HTML file still contains all the encoded images, so loading the file also uses memory.

Rain follows the wind. Individual impacts on wet ground have different centers and lifetimes. Distant ripples fade to avoid shimmer. Puddles catch light at shallow angles. Shadows stay sharp at contact and soften as the distance to the casting object grows. Terrain, grass, foliage and airborne leaves share a moving gust pattern.

The same patch of woodland in a fixed-camera WebGL test shows how the seasonal palette changes.

| Spring | Autumn |
| --- | --- |
| ![New green growth beneath the trees](verdant-spring.jpg) | ![Russet canopy and dry meadow in the same clearing](verdant-autumn.jpg) |

## Geometry and controls

The framing tests check actual model bounds, projected tower height, blade sweep, unit height, terrain elevation and the free space around the HUD. They leave world distances, attack ranges and collision sizes unchanged. In an 844 × 390 landscape check, the usable vertical interval was 45 to 250 CSS pixels. Previously the watchtower extended from −95 to 260 and the windmill from −100 to 301. Both fit after the camera change. Canvas tests included seven sizes from 640 × 320 to 3840 × 2160, including 390 × 844 portrait.

A read-only Blender MCP session inspected 15 Whitecross gate meshes in the closed, halfway and open positions. The drawbridge was 2.256 m wide and 2.060 m long with 1,626 triangles and no collapsed triangles. Both chains extended symmetrically.

In a mobile Chromium session, the production game stayed offline after loading. A double-tap sent a Legionary to the destination. A triple-tap cleared its goal and selection. The next tap selected a farm. These checks used touch emulation. Separate checks loaded 2.11.4 saves in the desktop and mobile layouts and verified the map, heroes, relics, ranks, orders, inventory and preferences.

## Repeating the checks

Install dependencies with **npm ci**. Run **npm run build** to generate the standalone game. Run **npm test** for regression checks. On a POSIX shell, **EMPIRE_SCENARIOS=1 npm test** adds four full simulations. This release passed 301 checks with those scenarios enabled. See the [economy report](economy-audit.md) for measured outcomes and limits.

The WebGL checks used Chromium software rendering. They cover rendering correctness. They do not measure performance on a dedicated GPU, an Android handset or native Windows hardware.

## Development tools

The source revisions below identify tools used or evaluated for this build. No external model, server or Poly Haven account is needed to play.

| Project | Workspace use |
| --- | --- |
| [DCC-MCP Poly Haven](https://github.com/dcc-mcp/dcc-asset-polyhaven/tree/33e0f471041c370a5659a9091904dbc12d100914/skill/polyhaven-assets) | Project-local skill, file inventory and source validation |
| [Meshy Poly Haven](https://github.com/meshy-dev/meshy-dcc-core/tree/76f6b6657382450da4aab766e1f7932ec664bb3e/python/meshy_dcc_core/skills/polyhaven-assets) | Separate project-local skill, catalog cross-check and HTTPS downloads |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender/tree/ed60f22a78d1a30e57178622092dcb6bda0fa9e6) | Local inspection with Blender 4.3.2 and MCP for Blender 2.7.0 |
| [MapAnything](https://github.com/facebookresearch/map-anything/tree/b9e220cd778b8559e8a868a553bc6890e684ae94) | Source and configuration only |
| [UniRig](https://github.com/VAST-AI-Research/UniRig/tree/6793c6640ff01c8fb389f3993434124bb43d2933) | Source and configuration only |
| [HunyuanImage 3.0](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0/tree/6e9113a692a27a0751d82aba3b2015a876646c03) | Source and configuration only |

The last three projects are separate machine-learning toolkits. This build environment lacked a CUDA GPU and their inference runtimes. Their weights were not installed and they did not generate any of the game's assets.
