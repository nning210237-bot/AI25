import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        teach: {
          50: "#eef7fa",
          100: "#d9edf2",
          500: "#3c91a6",
          700: "#245f70",
          900: "#173d48",
        },
      },
    },
  },
  plugins: [],
};
export default config;
