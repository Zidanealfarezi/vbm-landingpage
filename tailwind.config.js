// Bangun ulang style.css setelah mengubah class di index.html atau scan_portfolio.js:
//   npm i --no-save --no-package-lock tailwindcss@3.4.17 @tailwindcss/forms@0.5.9 @tailwindcss/container-queries@0.1.1
//   npx tailwindcss -i tailwind.css -o style.css --minify
/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./index.html', './scan_portfolio.js'],
    plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#FFDE00",
                "brand-black": "#0A0A0A",
                "brand-charcoal": "#1A1A1A",
                "background-light": "#f6f7f8",
                "background-dark": "#0A0A0A",
            },
            fontFamily: {
                "display": ["Inter", "sans-serif"],
                "heading": ["Archivo Black", "sans-serif"]
            },
            borderRadius: {
                "DEFAULT": "0px",
                "lg": "2px",
                "xl": "4px",
                "full": "9999px"
            },
        },
    },
};
