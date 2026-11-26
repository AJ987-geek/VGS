/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lime: '#C0FF72',
        green: '#7ED957',
        ink: '#0A0A0A',
        bg: '#FAFAFA',
        card: '#FFFFFF',
        muted: '#6B7280',
        danger: '#EF4444',
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        banner: '24px',
        badge: '12px',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(10, 10, 10, 0.05)',
        chunky: '0 4px 0 #0A0A0A',
        float: '0 12px 30px -4px rgba(10, 10, 10, 0.12)',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      minHeight: {
        tap: '44px',
      },
      minWidth: {
        tap: '44px',
      }
    },
  },
  plugins: [],
}

