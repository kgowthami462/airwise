import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0F7F4',
          100: '#D8EBE2',
          200: '#B3D7C5',
          300: '#7E9F85',
          400: '#52796F',
          500: '#2D5A46',
          600: '#1B4332',
          700: '#143828',
          800: '#0D2818',
          900: '#06170D',
        },
        sage: {
          50: '#F6F9F6',
          100: '#E8EFE9',
          200: '#D2DFD4',
          300: '#B2C7B6',
          400: '#8FA994',
          500: '#718D77',
          600: '#556E5A',
          700: '#3F5243',
          800: '#2A362C',
        },
        ivory: {
          50: '#FDFAF5',
          100: '#FAF6ED',
          200: '#F5ECE0',
          300: '#EADECF',
          400: '#DFD0BD',
          500: '#D2C1AC',
        },
        aqi: {
          good: '#10B981', // 0-50
          satisfactory: '#84CC16', // 51-100
          moderate: '#F59E0B', // 101-200
          poor: '#F97316', // 201-300
          veryPoor: '#EF4444', // 301-400
          severe: '#991B1B', // 401-500
          hazardous: '#581C87', // >500
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
