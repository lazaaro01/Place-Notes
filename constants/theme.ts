export const lightTheme = {
  colors: {
    primary: "#6366f1", // Indigo 500
    primaryDark: "#4338ca",
    secondary: "#ec4899", // Pink 500
    background: "#f8fafc", // Slate 50
    surface: "#ffffff",
    text: "#0f172a", // Slate 900
    textSecondary: "#64748b", // Slate 500
    border: "#e2e8f0",
    success: "#22c55e",
    warning: "#f59e0b",
    error: "#ef4444",
    cardMap: "rgba(255, 255, 255, 0.9)",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
  },
  borderRadius: {
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    round: "9999px",
  },
  dark: false,
};

export const darkTheme = {
  colors: {
    primary: "#818cf8", // Indigo 400
    primaryDark: "#6366f1",
    secondary: "#f472b6", // Pink 400
    background: "#0f172a", // Slate 900
    surface: "#1e293b", // Slate 800
    text: "#f8fafc", // Slate 50
    textSecondary: "#94a3b8", // Slate 400
    border: "#334155", // Slate 700
    success: "#4ade80",
    warning: "#fbbf24",
    error: "#f87171",
    cardMap: "rgba(30, 41, 59, 0.9)",
  },
  spacing: lightTheme.spacing,
  borderRadius: lightTheme.borderRadius,
  dark: true,
};

export type ThemeType = typeof lightTheme;

// Default export for backwards compatibility
export const theme = lightTheme;