/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "background": "#E1D5C8",
      "foreground": "#241E19",
      "border": "#CBBEAF",
      "card": "#F5EEE5",
      "cardForeground": "#241E19",
      "popover": "#FBF7F1",
      "popoverForeground": "#241E19",
      "primary": "#234FE3",
      "primaryForeground": "#FFFFFF",
      "secondary": "#626128",
      "secondaryForeground": "#FFFCF3",
      "muted": "#E9DFD4",
      "mutedForeground": "#5F564F",
      "accent": "#982525",
      "accentForeground": "#FFFAF2",
      "destructive": "#8D2522",
      "destructiveForeground": "#FFFFFF",
      "input": "#AFA090",
      "ring": "#234FE3",
      "chart1": "#234FE3",
      "chart2": "#982525",
      "chart3": "#626128",
      "chart4": "#C7844B",
      "chart5": "#AA96B4",
      "sidebar": "#D9CCBD",
      "sidebarForeground": "#241E19",
      "sidebarBorder": "#BFB09F",
      "sidebarPrimary": "#234FE3",
      "sidebarPrimaryForeground": "#FFFFFF",
      "sidebarAccent": "#CFC1B2",
      "sidebarAccentForeground": "#241E19",
      "sidebarRing": "#234FE3"
    },
    "dark": {
      "background": "#211C19",
      "foreground": "#F4E9DC",
      "border": "#4C4036",
      "card": "#2A231E",
      "cardForeground": "#F4E9DC",
      "popover": "#312820",
      "popoverForeground": "#F9F0E5",
      "primary": "#91A5FF",
      "primaryForeground": "#171C30",
      "secondary": "#55552B",
      "secondaryForeground": "#F4EDD8",
      "muted": "#3A3029",
      "mutedForeground": "#C9B9A9",
      "accent": "#A94F4A",
      "accentForeground": "#FFF7F0",
      "destructive": "#9E3F39",
      "destructiveForeground": "#FFF7F0",
      "input": "#5E5146",
      "ring": "#91A5FF",
      "chart1": "#91A5FF",
      "chart2": "#EA8278",
      "chart3": "#BDBA66",
      "chart4": "#E0A367",
      "chart5": "#CDB9D6",
      "sidebar": "#1B1714",
      "sidebarForeground": "#F4E9DC",
      "sidebarBorder": "#493D34",
      "sidebarPrimary": "#91A5FF",
      "sidebarPrimaryForeground": "#1B1A29",
      "sidebarAccent": "#332A23",
      "sidebarAccentForeground": "#F4E9DC",
      "sidebarRing": "#91A5FF"
    }
  },
  "fontFamily": {
    "sans": [
      "DM Sans",
      "sans-serif"
    ],
    "display": [
      "Space Grotesk",
      "DM Sans",
      "sans-serif"
    ],
    "serif": [
      "Playfair Display",
      "Georgia",
      "serif"
    ],
    "mono": [
      "DM Mono",
      "monospace"
    ]
  },
  "radius": "0.375rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
