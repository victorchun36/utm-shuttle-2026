# UTM Shuttle Bus · 2026/2027

Unofficial campus shuttle map and timetable, served by GitHub Pages:
https://victorchun36.github.io/utm-shuttle-2026/

## Build

The page uses Tailwind CSS classes, compiled ahead of time into `assets/app.css` (no runtime CDN).
After changing any class in `index.html`, rebuild the stylesheet and commit it together with the HTML:

```sh
npm install          # once (installs the pinned Tailwind CLI 3.4.17)
npx tailwindcss -i src/input.css -o assets/app.css --minify
# same as: npm run build:css
```

Classes that only exist in JavaScript-built markup are also listed in `tailwind.config.js` → `safelist`.

## License

MIT, see `LICENSE`.
