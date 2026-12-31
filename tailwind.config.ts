import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          sovereign: "#0E4D34",
          hover: "#093826",
          subtle: "#E8F2ED",
        },
        brass: {
          accent: "#C8A253",
          subtle: "#FBF6EC",
        },
        danger: {
          tender: "#9E2A2B",
          subtle: "#FDF2F2",
        },
        warning: {
          gap: "#D48B28",
          subtle: "#FEF8ED",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
