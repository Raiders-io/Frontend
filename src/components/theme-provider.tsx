import { createContext, useContext, useEffect, useState } from "react"

export type Theme =
  "dark" | "light" | "system" | "coffee" | "autumn" | "retro" | "luxury"

/** Themes whose palette is dark, so dark-only UI (logos, editors) should adapt. */
export const DARK_THEMES: Theme[] = ["dark", "coffee", "luxury"]

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme,
  )

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove(
      "light",
      "dark",
      "coffee",
      "autumn",
      "retro",
      "luxury",
    )

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      root.dataset.scheme = systemTheme
      return
    }

    root.classList.add(theme)
    root.dataset.scheme = DARK_THEMES.includes(theme) ? "dark" : "light"
  }, [theme])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}

export const isThemeDark = () => {
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
  const { theme } = useTheme()
  return (
    DARK_THEMES.includes(theme) ||
    (theme === "system" && systemTheme === "dark")
  )
}
