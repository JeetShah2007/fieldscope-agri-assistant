/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Field & soil palette — grounded in the subject rather than a
        // generic SaaS look. Moss for growth/health, wheat for harvest and
        // calls to action, soil brown for structure, clay red reserved for
        // disease/alert states, rain blue for weather.
        parchment: "#F5F0E1",
        moss: {
          50: "#EEF3EC",
          100: "#D6E3D1",
          300: "#93B589",
          500: "#4C7A45",
          700: "#2E4F2A",
          900: "#1B2F19",
        },
        wheat: {
          100: "#FBF0D2",
          300: "#EFCE7C",
          500: "#DDA92C",
          700: "#A87A17",
        },
        soil: {
          300: "#B79C82",
          500: "#7A5B3F",
          700: "#4E3826",
          900: "#2E2015",
        },
        clay: {
          100: "#F6DCD2",
          500: "#BC5A38",
          700: "#8C3F26",
        },
        rain: {
          100: "#DCEAF0",
          400: "#6FA5BE",
          600: "#3E7690",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        data: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
