import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { accent: "#351505", cream: "#F8E8C5", caramel: "#B9783E" } } },
  plugins: []
};
export default config;
