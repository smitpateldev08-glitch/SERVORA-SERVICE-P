/** @type {import('tailwindcss').Config} */
export default {
  // Dark mode settings
  darkMode: 'class',

  // Content scan paths
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        // Pehli file se brand-purple
        'brand-purple': '#5b21b6', 
        
        // Dusri file se primary colors
        primary: {
          700: '#7e22ce',
          800: '#6b21a8',
        }
      },
    },
  },
  
  plugins: [],
}