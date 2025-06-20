import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Brand colors
        brand: {
          green: "#3CAB5C", // From the logo
          dark: "#0A2E1A", // Dark green that complements the logo
          light: "#FFFFFF",
        },
        // Tech theme colors - updated to align with brand green
        tech: {
          dark: "#0A2E1A", // Deep green-black
          darker: "#051A0F", // Almost black with green tint
          purple: "#6D28D9", // Deep purple - kept for accent
          blue: "#2563EB", // Electric blue - kept for accent
          cyan: "#06B6D4", // Bright cyan - kept for accent
          indigo: "#4F46E5", // Rich indigo - kept for accent
          violet: "#7C3AED", // Vibrant violet - kept for accent
          green: "#3CAB5C", // From the logo
          emerald: "#10B981", // Complementary green
          teal: "#14B8A6", // Teal that works with green
          neon: "#22D3EE", // Neon cyan/blue - kept for accent
          glow: "#A5F3FC", // Glowing light cyan - kept for accent
          forest: "#064E3B", // Deep forest green
          mint: "#A7F3D0", // Light mint green
        },
        // Gradient stops - updated to align with brand green
        gradient: {
          start: "#3CAB5C", // Brand green
          mid: "#10B981", // Emerald green
          end: "#14B8A6", // Teal
          accent: "#6D28D9", // Purple accent
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        glow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        glow: "glow 2s ease-in-out infinite",
        pulse: "pulse 3s ease-in-out infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "tech-gradient": "linear-gradient(to right, #3CAB5C, #10B981, #14B8A6)",
        "tech-gradient-vertical": "linear-gradient(to bottom, #3CAB5C, #10B981, #14B8A6)",
        "cyber-grid":
          "linear-gradient(rgba(60, 171, 92, 0.1) 1px, transparent 1px), linear-gradient(to right, rgba(60, 171, 92, 0.1) 1px, transparent 1px)",
        "golden-ratio-grid":
          "repeating-linear-gradient(to right, rgba(60, 171, 92, 0.05), rgba(60, 171, 92, 0.05) 1px, transparent 1px, transparent calc(100% / 1.618)), repeating-linear-gradient(to bottom, rgba(60, 171, 92, 0.05), rgba(60, 171, 92, 0.05) 1px, transparent 1px, transparent calc(100% / 1.618))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
