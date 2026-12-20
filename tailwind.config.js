/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["index.html"],
  // Classes that only appear inside JS-built markup; listed explicitly so a future refactor of the
  // template strings cannot silently drop them from the static build.
  safelist: [
    "bg-[var(--content)]",
    "bg-[var(--primary)]",
    "animate-spin",
    "scale-110",
    "hidden",
    "flex",
    "inline-flex",
    "opacity-45",
    "hover:opacity-80",
    "hover:opacity-85",
    "hover:opacity-90"
  ],
  theme: {
    extend: {}
  },
  plugins: []
};
