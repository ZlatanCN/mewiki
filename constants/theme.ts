const AUTH_THEME = {
  light: {
    container: "#FFF8F3",
    card: "#fff",
    input: "#fff",
    inputBorder: "#E1E8ED",
    inputBorderError: "#FF6B6B",
    title: "#2D3436",
    subtitle: "#636E72",
    text: "#2D3436",
    error: "#FF6B6B",
    button: "#FF6B6B",
    buttonDisabled: "#FFB6B6",
    switchText: "#4ECDC4",
  },
  dark: {
    container: "#1A1A2E",
    card: "#16213E",
    input: "#0F3460",
    inputBorder: "#4A5568",
    inputBorderError: "#FF6B6B",
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
    text: "#E8E8E8",
    error: "#FF6B6B",
    button: "#E94560",
    buttonDisabled: "#8B3A3A",
    switchText: "#4ECDC4",
  },
} as const;

const HOME_THEME = {
  light: { background: "#FFF8F3" },
  dark: { background: "#1A1A2E" },
} as const;

const CAT_CARD_THEME = {
  light: {
    card: "#fff",
    name: "#2D3436",
    location: "#636E72",
  },
  dark: {
    card: "#1E1E2E",
    name: "#E8E8E8",
    location: "#A0A0A0",
  },
} as const;

export { AUTH_THEME, HOME_THEME, CAT_CARD_THEME };
