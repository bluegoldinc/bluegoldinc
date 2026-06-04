# assets/ — drop your images here

The About and "Why us" cards now pull their pictures from this folder.
Until a file exists, the card shows a dashed placeholder with the expected filename.

Just save your images with these exact names (any standard web image — `.png`, `.png`, or `.webp`;
if you use a different extension, update the `src` / `data-img` in `index.html`).

## "AI that works for you, not the other way around" (About)
| File              | Card                                                        |
|-------------------|-------------------------------------------------------------|
| `about-1.png`     | "Our team is made of people deeply immersed in the field"   |
| `about-2.png`     | "We understand how autonomy works, because we live in it"   |
| `about-3.png`     | Wide card — "BLUE GOLD INC is founded on the experience…"    |

## "Why us"
| File              | Card                                                        |
|-------------------|-------------------------------------------------------------|
| `why-1.png`       | "At the core of BLUE GOLD INC — powerful deployment support" |
| `why-2.png`       | "We know how to present agents to decision-makers…"         |
| `why-3.png`       | "We dive into the details and reason through every step…"   |
| `why-4.png`       | Wide card — "…symbiosis with real-world deployment…"        |
| `why-5.png`       | Wide card — "These evaluations are entirely our initiative…"|

## Recommended sizes
- Small / strip cards (`about-1/2`, `why-1/2/3`): ~800×900px (portrait-ish) or ~1000×700.
- Wide cards (`about-3`, `why-4/5`): ~1000×700px (landscape).
- Images are shown with `object-fit: cover`, so they fill the slot and crop to fit.

Tip: keep them under ~300 KB each (export as optimized JPG/WebP) for fast loading.
