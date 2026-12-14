import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface ActionSettingsState {
  showViewButton: boolean
  showDownloadButton: boolean
  showVisibilityButton: boolean
  showDeleteButton: boolean
  setShowViewButton: (value: boolean) => void
  setShowDownloadButton: (value: boolean) => void
  setShowVisibilityButton: (value: boolean) => void
  setShowDeleteButton: (value: boolean) => void
  setAllSettings: (settings: {
    showViewButton?: boolean
    showDownloadButton?: boolean
    showVisibilityButton?: boolean
    showDeleteButton?: boolean
  }) => void
  resetToDefaults: () => void
}

export const useActionSettingsStore = create<ActionSettingsState>()(
  persist(
    (set) => ({
      // Default values - all buttons visible by default
      showViewButton: true,
      showDownloadButton: true,
      showVisibilityButton: true,
      showDeleteButton: true,

      setShowViewButton: (value) => set({ showViewButton: value }),

      setShowDownloadButton: (value) => set({ showDownloadButton: value }),

      setShowVisibilityButton: (value) => set({ showVisibilityButton: value }),

      setShowDeleteButton: (value) => set({ showDeleteButton: value }),

      setAllSettings: (settings) =>
        set({
          showViewButton: settings.showViewButton ?? true,
          showDownloadButton: settings.showDownloadButton ?? true,
          showVisibilityButton: settings.showVisibilityButton ?? true,
          showDeleteButton: settings.showDeleteButton ?? true,
        }),

      resetToDefaults: () =>
        set({
          showViewButton: true,
          showDownloadButton: true,
          showVisibilityButton: true,
          showDeleteButton: true,
        }),
    }),
    {
      name: "action-settings-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
