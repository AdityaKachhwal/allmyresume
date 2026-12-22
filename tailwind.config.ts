import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { fontFamily: { display: ['"Bricolage Grotesque"', "sans-serif"], sans: ["Figtree", "system-ui", "sans-serif"] } } },
  plugins: [],
};
export default config;
