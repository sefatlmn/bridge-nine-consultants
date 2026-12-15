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
      "textHighlight": "#EBCB8C",
      "muted": "#E9DFD4",
      "mutedForeground": "#5F564F",
      "accent": "#982525",
      "accentForeground": "#FFFAF2",
      "destructive": "#8D2522",
      "destructiveForeground": "#FFFFFF",
      "input": "#827260",
      "ring": "#234FE3",
      "chart1": "#234FE3",
      "chart2": "#982525",
      "chart3": "#626128",
      "chart4": "#975A32",
      "chart5": "#80638A",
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
      "textHighlight": "#604A28",
      "muted": "#3A3029",
      "mutedForeground": "#C9B9A9",
      "accent": "#D98984",
      "accentForeground": "#241E19",
      "destructive": "#EB8077",
      "destructiveForeground": "#241E19",
      "input": "#817264",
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
      "DM Sans",
      "sans-serif"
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
