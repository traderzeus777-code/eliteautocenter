# Elite Autocenter website concept

A single-page site with an car that spins as you drag it and a film for each service. Plain HTML, CSS and JavaScript: no build step.

## Run it locally

```
npx serve .
```

Opening `index.html` by double-clicking will not load the car. It needs a local server.

## Files

| File | What it does |
|---|---|
| `index.html` | Page content, styles, service list and estimate form |
| `spin-*-a.json`, `spin-*-b.json` | 48 rendered angles of the car per paint colour (12 load first, then 36) |
| `spin-first.webp` | First angle, shown while the rest loads |
| `s-*.mp4`, `s-*-0.jpg`, `s-*.jpg` | Film, first frame and final still for each service |
| `intro-*.webp`, `logo.png`, `icon.png`, `shop*.jpg` | Logo and shop photos |

## Before the official launch

- Get the owner's approval for the design, logo and photos
- Remove the "Design concept" banner in `index.html`
- Remove `<meta name="robots" content="noindex">` in `index.html`
- Confirm the street address
- Connect the estimate form, which currently only prepares a message to copy

## Credits

Car: 3D render adapted from "McLaren Senna Free" by Black Snow, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Logos, paint and parts changed. Keep the credit in the site footer. Placeholder: replace with a car model whose source is certain before the official launch.

The Elite Autocenter name, logo and shop photos belong to their owners.
