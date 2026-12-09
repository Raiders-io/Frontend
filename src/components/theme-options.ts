import {
  Coffee,
  Gem,
  Leaf,
  Monitor,
  Moon,
  Sun,
  Tv,
  type LucideIcon,
} from "lucide-react"
import type { Theme } from "@/components/theme-provider"

export type ThemeOption = {
  value: Theme
  /** Translation key for the label; `label` is the English fallback. */
  labelKey: string
  label: string
  icon: LucideIcon
  /**
   * Theme classes used to paint the mockup preview. Each class scopes its own
   * palette, so a preview shows its theme even while another one is active.
   * "system" shows a light half next to a dark half.
   */
  previewSchemes: string[]
}

export const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", labelKey: "themeLight", label: "Light", icon: Sun, previewSchemes: ["light"] },
  { value: "dark", labelKey: "themeDark", label: "Dark", icon: Moon, previewSchemes: ["dark"] },
  {
    value: "system",
    labelKey: "themeSystem",
    label: "System",
    icon: Monitor,
    previewSchemes: ["light", "dark"],
  },
  { value: "coffee", labelKey: "themeCoffee", label: "Coffee", icon: Coffee, previewSchemes: ["coffee"] },
  { value: "autumn", labelKey: "themeAutumn", label: "Autumn", icon: Leaf, previewSchemes: ["autumn"] },
  { value: "retro", labelKey: "themeRetro", label: "Retro", icon: Tv, previewSchemes: ["retro"] },
  { value: "luxury", labelKey: "themeLuxury", label: "Luxury", icon: Gem, previewSchemes: ["luxury"] },
]
