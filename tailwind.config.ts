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
        // Primary Twilio colors
        primary: {
          red: '#FF1233',
          navy: '#000D25',
          white: '#FFFFFF',
        },
        // Accent colors
        accent: {
          'red-light': '#F77786',
          'red-medium': '#F83D53',
          'red-dark': '#DB132A',
          'red-darker': '#B10F23',
          'red-darkest': '#430B12',
          'red-black': '#1D0508',
          'blue': '#1866EE',
          'blue-dark': '#081F47',
          'navy': '#000D25',
          'gray-lightest': '#F3F4F7',
          'gray-light': '#DDE0E6',
          'gray-medium': '#4D5777',
          'gray-dark': '#191F36',
        },
        // Semantic colors using Twilio palette
        twilio: {
          primary: '#FF1233',
          secondary: '#000D25',
          accent: '#1866EE',
          success: '#F77786',
          warning: '#F83D53',
          error: '#DB132A',
          info: '#1866EE',
          light: '#F3F4F7',
          dark: '#191F36',
        }
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        'twilio-gradient': 'linear-gradient(135deg, #FF1233 0%, #F83D53 100%)',
        'twilio-dark-gradient': 'linear-gradient(135deg, #000D25 0%, #191F36 100%)',
      },
      fontFamily: {
        'twilio': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'twilio': '0 4px 20px rgba(255, 18, 51, 0.15)',
        'twilio-lg': '0 10px 40px rgba(255, 18, 51, 0.2)',
      }
    },
  },
  plugins: [],
};

export default config;