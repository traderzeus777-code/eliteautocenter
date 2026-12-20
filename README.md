# Elite Autocenter website concept

A single-page site with an interactive 3D garage. Plain HTML, CSS and JavaScript: no build step.

## Run it locally

```
npx serve .
```

Opening `index.html` by double-clicking will not load the 3D car. It needs a local server.

## Files

| File | What it does |
|---|---|
| `index.html` | Page content, styles, service list and estimate form |
| `showroom.js` | The 3D car, camera, lighting and what each service changes |
| `garage.js` | The 3D shop around the car |
| `car.json` | The 3D car model |
| `poster.jpg` | Still image shown while the 3D loads |
| `ppf`, `tin*`, `det*`, `sus`, `cf`, `perf`, `mod`, `cus`, `pms` (.jpg) | Close-up service images |
| `*.mp4` with matching `*-0.jpg` | Short service films and their first frames |
| `build*.jpg`, `shop*.jpg`, `logo.png`, `icon.png` | Images |

## Before the official launch

- Get the owner's approval for the design, logo and photos
- Remove the "Design concept" banner in `index.html`
- Remove `<meta name="robots" content="noindex">` in `index.html`
- Confirm the street address
- Connect the estimate form, which currently only prepares a message to copy

## Credits

3D car adapted from "Car Concept", © 2024 Darmstadt Graphics Group GmbH, by Eric Chadwick, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Logos, paint and parts changed. Keep the credit in the site footer.

The Elite Autocenter name, logo and shop photos belong to their owners.
