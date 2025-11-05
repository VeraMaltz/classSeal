import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cyber: {
          blue: "#00F0FF",
          purple: "#BD00FF",
          pink: "#FF006E",
          green: "#00FF9F",
          yellow: "#FFD60A",
          dark: "#0A0E27",
          darker: "#050816",
          accent: "#FF00E5",
        },
        neon: {
          cyan: "#00FFFF",
          magenta: "#FF00FF",
          blue: "#0080FF",
          purple: "#8000FF",
          orange: "#FF8800",
        },
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #BD00FF 0%, #00F0FF 100%)',
        'neon-gradient': 'linear-gradient(135deg, #FF006E 0%, #FFD60A 50%, #00FF9F 100%)',
        'purple-gradient': 'linear-gradient(135deg, #8000FF 0%, #BD00FF 100%)',
        'dark-gradient': 'linear-gradient(180deg, #0A0E27 0%, #050816 100%)',
        'grid-cyber': 'linear-gradient(rgba(0, 240, 255, 0.08) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(0, 240, 255, 0.08) 1.5px, transparent 1.5px)',
        'radial-glow': 'radial-gradient(circle at center, rgba(189, 0, 255, 0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'neon-blue': '0 0 20px rgba(0, 240, 255, 0.6), 0 0 40px rgba(0, 240, 255, 0.4), inset 0 0 20px rgba(0, 240, 255, 0.1)',
        'neon-purple': '0 0 20px rgba(189, 0, 255, 0.6), 0 0 40px rgba(189, 0, 255, 0.4), inset 0 0 20px rgba(189, 0, 255, 0.1)',
        'neon-pink': '0 0 20px rgba(255, 0, 110, 0.6), 0 0 40px rgba(255, 0, 110, 0.4)',
        'neon-green': '0 0 20px rgba(0, 255, 159, 0.6), 0 0 40px rgba(0, 255, 159, 0.4)',
        'cyber-card': '0 8px 32px rgba(0, 240, 255, 0.2), 0 2px 8px rgba(189, 0, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        'cyber-hover': '0 12px 48px rgba(189, 0, 255, 0.35), 0 4px 16px rgba(0, 240, 255, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        'inner-glow': 'inset 0 2px 12px rgba(0, 240, 255, 0.3)',
      },
      animation: {
        'pulse-neon': 'pulse-neon 2.5s ease-in-out infinite',
        'float-slow': 'float-slow 8s ease-in-out infinite',
        'float-med': 'float-slow 6s ease-in-out infinite',
        'glow-rotate': 'glow-rotate 4s linear infinite',
        'slide-up': 'slide-up 0.6s ease-out',
        'slide-in-right': 'slide-in-right 0.5s ease-out',
        'glitch': 'glitch 1s ease-in-out infinite',
        'scan-line': 'scan-line 3s linear infinite',
        'border-flow': 'border-flow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { 
            boxShadow: '0 0 20px rgba(0, 240, 255, 0.5), 0 0 40px rgba(0, 240, 255, 0.3)',
            filter: 'brightness(1) saturate(1)',
          },
          '50%': { 
            boxShadow: '0 0 30px rgba(189, 0, 255, 0.8), 0 0 60px rgba(189, 0, 255, 0.5)',
            filter: 'brightness(1.3) saturate(1.2)',
          },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px) rotate(0deg)' },
          '33%': { transform: 'translateY(-12px) translateX(8px) rotate(1deg)' },
          '66%': { transform: 'translateY(-6px) translateX(-8px) rotate(-1deg)' },
        },
        'glow-rotate': {
          '0%': { transform: 'rotate(0deg)', filter: 'hue-rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)', filter: 'hue-rotate(360deg)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(120px)', opacity: '0', filter: 'blur(10px)' },
          '100%': { transform: 'translateY(0)', opacity: '1', filter: 'blur(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'glitch': {
          '0%, 100%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-3px, 3px)' },
          '40%': { transform: 'translate(-3px, -3px)' },
          '60%': { transform: 'translate(3px, 3px)' },
          '80%': { transform: 'translate(3px, -3px)' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)', opacity: '0.8' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
        'border-flow': {
          '0%, 100%': { 
            'border-color': 'rgba(0, 240, 255, 0.5)',
            boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)',
          },
          '50%': { 
            'border-color': 'rgba(189, 0, 255, 0.8)',
            boxShadow: '0 0 25px rgba(189, 0, 255, 0.5)',
          },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [],
} satisfies Config;
