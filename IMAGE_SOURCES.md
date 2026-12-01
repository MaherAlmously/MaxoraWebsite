# Image and video sources

Every third-party image and video in this repository, with its origin and license. Add a row
here whenever you add one — this file is the record that the site has the right to use them.

## Licensing

All third-party photography and footage is from **[Pexels](https://www.pexels.com)** under the
**[Pexels License](https://www.pexels.com/license/)**, which covers videos on the same terms as
photos:

- Free to use, including commercially.
- No attribution required (credited here anyway, because the photographers earned it).
- Modification and resizing permitted.
- Must not be resold unmodified, used as a trademark, or used to imply endorsement.

Images were chosen so that no third-party logo, app interface, or brand mark is the subject,
which keeps the "no implied endorsement" term comfortably satisfied.

## Package photography

Downloaded at `w=1600` via the Pexels CDN (`?auto=compress&cs=tinysrgb&w=1600`), then served
through `next/image`, which re-encodes to WebP at the width each layout actually needs — a
640px card image lands at roughly 15–30 KB.

AVIF is deliberately **not** enabled: `next@15.5.20` is affected by
[GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4), an unauthenticated RCE
in the Image Optimization API reachable only when AVIF is on. Turn it on in `next.config.ts`
once Next is upgraded past 15.5.24.

| File | Used for | Source | Photographer | Dimensions | Size |
|---|---|---|---|---|---|
| `public/images/packages/website-informative.jpg` | Informative website package | [pexels.com/photo/450035](https://www.pexels.com/photo/computer-set-up-on-a-workspace-450035/) | Mateusz Dach | 1600×1067 | 141 KB |
| `public/images/packages/website-ecommerce.jpg` | Ecommerce website package | [pexels.com/photo/29205862](https://www.pexels.com/photo/online-shopping-with-credit-card-and-laptop-29205862/) | Sadi Hockmuller | 1600×1066 | 92 KB |
| `public/images/packages/app-launch.jpg` | Launch App package | [pexels.com/photo/3471423](https://www.pexels.com/photo/person-writing-on-white-paper-3471423/) | Fabian Wiktor | 1600×1201 | 235 KB |
| `public/images/packages/app-scale.jpg` | Scale App package | [pexels.com/photo/160107](https://www.pexels.com/photo/macbook-pro-160107/) | Negative Space | 1600×1067 | 109 KB |

All four retrieved 2026-11-24.

## Hero footage

The homepage hero rotates through the eleven clips below. Each one plays end to end, dissolves
into the next over 1.4s, and the order is shuffled per visit, so two people never see the same
sequence and nobody sees the same clip twice in a row. All eleven are 1600x900, H.264, silent,
and dark with a bright subject, so the headline sits on the same tonal ground throughout.

Clips are fetched one at a time, about three seconds before each is needed, so a visitor who
leaves immediately pays for one clip. A full cycle of all eleven runs a little under two minutes
and costs roughly 5.3 MB. The rotation stops the moment the hero scrolls out of view or the tab
goes to the background, and fetches nothing while it is stopped, so only someone actually
watching the hero pays for more than the first clip.

These files are the heaviest thing the site serves, so `next.config.ts` caches `/video/*` for a
year as `immutable`. The names are not content-hashed: a changed clip has to ship under a new
filename, or caches will keep serving the old one.

| File | Source | Creator | Length | Size |
|---|---|---|---|---|
| `hero-terminal.mp4` | [pexels.com/video/6804117](https://www.pexels.com/video/a-computer-code-running-on-screen-6804117/) | cottonbro studio | 12s | 504 KB |
| `hero-code-editor.mp4` | [pexels.com/video/6804121](https://www.pexels.com/video/running-codes-on-a-computer-6804121/) | cottonbro studio | 8s | 939 KB |
| `hero-code-typing.mp4` | [pexels.com/video/11274330](https://www.pexels.com/video/close-up-on-coding-on-laptop-screen-11274330/) | Raddy | 12s | 422 KB |
| `hero-code-js.mp4` | [pexels.com/video/11274341](https://www.pexels.com/video/close-up-of-a-computer-screen-with-javascript-code-11274341/) | Raddy | 12s | 312 KB |
| `hero-workspace.mp4` | [pexels.com/video/30284959](https://www.pexels.com/video/nighttime-software-development-workspace-30284959/) | IsaaK Alexandre KaRslian | 11s | 415 KB |
| `hero-network-mesh.mp4` | [pexels.com/video/3129671](https://www.pexels.com/video/digital-projection-of-abstract-geometrical-lines-3129671/) | Pressmaster | 14s | 590 KB |
| `hero-network-nodes.mp4` | [pexels.com/video/30308684](https://www.pexels.com/video/futuristic-3d-network-animation-30308684/) | Nico Tographe | 10s | 766 KB |
| `hero-processor.mp4` | [pexels.com/video/7141174](https://www.pexels.com/video/close-up-shot-of-a-electronic-processor-7141174/) | MrColo | 12s | 587 KB |
| `hero-server.mp4` | [pexels.com/video/7140931](https://www.pexels.com/video/close-up-shot-of-a-electronic-device-7140931/) | MrColo | 9s | 229 KB |
| `hero-cpu.mp4` | [pexels.com/video/7140928](https://www.pexels.com/video/close-up-of-a-cpu-7140928/) | MrColo | 9s | 395 KB |
| `hero-cables.mp4` | [pexels.com/video/1085656](https://www.pexels.com/video/blue-colored-cables-1085656/) | Dima Krivoy | 12s | 184 KB |

Each clip ships with a `-poster.jpg` beside it, 41 to 141 KB, a frame pulled from the encoded
clip itself rather than from the source. Only the first clip's poster is ever rendered.

Retrieved 2026-11-30, except `hero-network-mesh.mp4`, which has been in the repo since
2026-11-24. The set is deliberately split across software (a terminal running a build, three
editors mid-keystroke, a developer at a night desk), abstract network visuals, and hardware, so
the rotation does not read as one stock shoot. Candidates were rejected for being bright-screen
rather than dark, for sitting warm against the brand's cyan, for showing a face, or for being
too expensive to compress: a particle-field data tunnel would not go below 1.2 MB and was cut.

Code editors and terminals are visible in several clips, and package names and a CDN host can be
read in them. They are incidental to the shot rather than its subject, so the "no implied
endorsement" term still holds.

Re-encoded from the 4K and 1440p sources with:

```
ffmpeg -ss <in> -t <len> -i src.mp4 -an -r 24   -vf "scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900"   -c:v libx264 -profile:v high -preset slow -crf 33   -pix_fmt yuv420p -movflags +faststart hero-<name>.mp4
ffmpeg -ss <t> -i hero-<name>.mp4 -frames:v 1 -q:v 5 hero-<name>-poster.jpg
```

The trim window per clip was chosen to land on footage that is in focus and moving. CRF is
deliberately high: the clip renders at half to two thirds opacity behind two scrim layers, so
artefacts are not visible. Audio is stripped, there was none to keep. Four clips needed more:
`hero-code-typing.mp4` and `hero-code-js.mp4` are cropped to the laptop screen so the bright room
behind it stays out, `hero-workspace.mp4` is a horizontal band cropped out of a vertical source,
`hero-code-editor.mp4` is denoised and encoded at CRF 38 because dense text plus grain is
expensive to compress, and `hero-network-nodes.mp4` and `hero-cables.mp4` are darkened and
desaturated to sit with the rest.

`HeroVideo` mounts no `<video>` at all under `prefers-reduced-motion` or Save-Data: the rotation
stops, a poster frame stands in, and no clip is ever downloaded. See the comments in
`src/components/home/hero-video.tsx` for how the dissolve avoids a visible seam and why the first
draw happens after mount.

## Existing assets (not third-party stock)

| Path | Origin |
|---|---|
| `public/logo-mark.png`, `public/maxora-logo.jpg` | Maxora brand marks |
| `public/clients/*` | Client logos, used with those clients' permission |
| `public/portfolio/*` | Screenshots of Maxora's own delivered work |
| `public/souqly-icon.png`, `public/app-store-icon.jpg`, `public/google-play-logo.jpg` | Souqly product assets and store badges |
| `public/images/services/*` | Pre-existing legacy `/store` catalog art |

> `public/images/services/*` predates this file and its provenance is not recorded. It is only
> used by the unlinked, `noindex` legacy `/store` catalog. Worth confirming before any of it is
> reused on an indexed page.
