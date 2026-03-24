import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#165c36",
          greenDeep: "#104528",
          greenSoft: "#2f6c49",
          gold: "#d8a12d",
          goldSoft: "#f2e1b2",
          mist: "#f5f2ea",
          surface: "#fffdf8",
          ink: "#13261a",
        },
        /** UMaT institutional portal palette */
        portal: {
          green: "#004d26",
          "green-dark": "#003519",
          "green-light": "#0a6b3d",
        },
      },
      boxShadow: {
        card: "0 12px 30px rgba(16, 24, 40, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
