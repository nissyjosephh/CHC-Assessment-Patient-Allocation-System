/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // NHS Digital Design System colour tokens
        "nhs-blue": "#005EB8",
        "nhs-dark-blue": "#003087",
        "nhs-bright-blue": "#0072CE",
        "nhs-light-blue": "#41B6E6",
        "nhs-aqua": "#00A9CE",
        "nhs-green": "#009639",
        "nhs-light-green": "#78BE20",
        "nhs-red": "#DA291C",
        "nhs-orange": "#ED8B00",
        "nhs-yellow": "#FAE100",
        "nhs-warm-yellow": "#FFB81C",
        "nhs-grey-1": "#425563",
        "nhs-grey-2": "#768692",
        "nhs-grey-3": "#AEB7BD",
        "nhs-grey-4": "#D8DDE0",
        "nhs-grey-5": "#F0F4F5",
        "nhs-text": "#212B32",
      },
      fontFamily: {
        sans: ['"Noto Sans"', "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
