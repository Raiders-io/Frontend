/* eslint-disable react-hooks/set-state-in-effect */
import { InputGroup } from "@/components/ui/input-group"
import type { SearchResourceOption } from "@/utils/types/component"
import React, { useEffect, useState } from "react"
import { SearchBarSorting } from "@/components/homemade/searchbar_addons/searchbar_sorting"
import { SearchBarResource } from "@/components/homemade/searchbar_addons/searchbar_resource"
import { SearchBarAddons } from "@/components/homemade/searchbar_addons/searchbar_addons"
import { SearchBarInput } from "@/components/homemade/searchbar_addons/searchbar_input"
import { SearchBarContext } from "@/components/homemade/searchbar_addons/searchbar_context"
import { SearchBarPreview } from "@/components/homemade/searchbar_addons/searchbar_preview"
import { cn } from "@/utils/lib/shadcn"

interface SearchBarProps {
  search: string
  onSearch: (value: string) => void
  resource?: SearchResourceOption
  onResourceChange?: (value: SearchResourceOption) => void
  className?: string
  children?: React.ReactNode
  /** Renders the live results dropdown under the bar. */
  preview?: boolean
  /** The preview only shows while the bar is focused. */
  isFocus?: boolean
}

const SearchBar = ({
  search,
  onSearch,
  children,
  resource,
  onResourceChange,
  className,
  preview = false,
  isFocus = false,
}: SearchBarProps) => {
  const [query, setQuery] = useState(search)
  const [currResource, setCurrResource] = useState(resource)

  const handleQueryChange = (val: string) => {
    setQuery(val)
    onSearch(val)
  }

  const handleResourceChange = (val: SearchResourceOption) => {
    setCurrResource(val)
    if (onResourceChange) {
      onResourceChange(val)
    }
  }

  useEffect(() => {
    setQuery(search)
  }, [search])
  useEffect(() => {
    setCurrResource(resource)
  }, [resource])

  return (
    <SearchBarContext.Provider
      value={{
        query,
        setQuery: handleQueryChange,
        resource: currResource,
        setResource: handleResourceChange,
      }}
    >
      <div className={cn("relative w-full", className)}>
        <InputGroup>{children}</InputGroup>
        {preview && <SearchBarPreview isFocus={isFocus} />}
      </div>
    </SearchBarContext.Provider>
  )
}

export {
  SearchBar,
  SearchBarInput,
  SearchBarAddons,
  SearchBarResource,
  SearchBarSorting,
}
