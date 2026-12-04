import { create } from "zustand"

interface SearchState {
  /** Last resource picked in the search bar ("" until the user picks one). */
  resource: string
  setResource: (resource: string) => void
}

/** Keeps the selected resource alive across route changes. */
export const useSearchStore = create<SearchState>()((set) => ({
  resource: "",
  setResource: (resource) => set({ resource }),
}))
