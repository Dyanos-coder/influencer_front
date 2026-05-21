/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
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
        border: "var(--color-border)", /* gray-200 */
        input: "var(--color-input)", /* gray-200 */
        ring: "var(--color-ring)", /* amber-600 */
        background: "var(--color-background)", /* cream */
        foreground: "var(--color-foreground)", /* charcoal */
        primary: {
          DEFAULT: "var(--color-primary)", /* amber-600 */
          foreground: "var(--color-primary-foreground)", /* white */
        },
        secondary: {
          DEFAULT: "var(--color-secondary)", /* teal-700 */
          foreground: "var(--color-secondary-foreground)", /* white */
        },
        destructive: {
          DEFAULT: "var(--color-destructive)", /* red-600 */
          foreground: "var(--color-destructive-foreground)", /* white */
        },
        muted: {
          DEFAULT: "var(--color-muted)", /* soft-beige */
          foreground: "var(--color-muted-foreground)", /* warm-gray */
        },
        accent: {
          DEFAULT: "var(--color-accent)", /* red-600 */
          foreground: "var(--color-accent-foreground)", /* white */
        },
        popover: {
          DEFAULT: "var(--color-popover)", /* white */
          foreground: "var(--color-popover-foreground)", /* charcoal */
        },
        card: {
          DEFAULT: "var(--color-card)", /* soft-beige */
          foreground: "var(--color-card-foreground)", /* charcoal */
        },
        success: {
          DEFAULT: "var(--color-success)", /* emerald-600 */
          foreground: "var(--color-success-foreground)", /* white */
        },
        warning: {
          DEFAULT: "var(--color-warning)", /* amber-600 */
          foreground: "var(--color-warning-foreground)", /* white */
        },
        error: {
          DEFAULT: "var(--color-error)", /* red-600 */
          foreground: "var(--color-error-foreground)", /* white */
        },
        info: {
          DEFAULT: "var(--color-info)", /* blue-600 */
          foreground: "var(--color-info-foreground)", /* white */
        },
        brand: {
          primary: "var(--color-brand-primary)", /* terracotta-orange */
          'primary-foreground': "var(--color-brand-primary-foreground)", /* white */
          secondary: "var(--color-brand-secondary)", /* golden-sand */
          'secondary-foreground': "var(--color-brand-secondary-foreground)", /* charcoal */
          accent: "var(--color-brand-accent)", /* sea-green */
          'accent-foreground': "var(--color-brand-accent-foreground)", /* white */
        },
        text: {
          primary: "var(--color-text-primary)", /* deep-charcoal */
          secondary: "var(--color-text-secondary)", /* medium-gray */
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        headline: ['Bricolage Grotesque', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        cta: ['DM Sans', 'sans-serif'],
        accent: ['Crimson Text', 'serif'],
      },
      boxShadow: {
        'warm': '0 4px 12px rgba(217, 119, 6, 0.08)',
        'warm-lg': '0 8px 24px rgba(217, 119, 6, 0.12)',
        'brand': '0 4px 12px rgba(232, 116, 75, 0.15)',
        'brand-lg': '0 8px 25px rgba(232, 116, 75, 0.2)',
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
        "slide-in": {
          from: { transform: "translateX(-100%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { transform: "translateY(30px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "scale-up": {
          from: { transform: "scale(0.8)", opacity: "0" },
          to: { transform: "scale(1)", opacity: "1" },
        },
        "bounce-once": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "slide-in": "slide-in 0.3s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.5s ease-out",
        "scale-up": "scale-up 0.3s ease-out",
        "bounce-once": "bounce-once 0.6s ease-in-out",
      },
    },
  },
  plugins: [],
}