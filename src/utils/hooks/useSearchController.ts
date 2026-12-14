import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"
import { useLocation } from "react-router-dom"
import type {
  SearchResourceOption,
  SearchSort,
  SearchSortValue,
} from "@/utils/types/component"
import type { Tag } from "@/utils/types/lesson"
import { useTagStore } from "@/utils/stores/tag_store"
import { useSearchStore } from "@/utils/stores/search_store"
import { changePageSearch } from "@/utils/router/changePage"

const TIMER = 300

export function useSearchController(
  resources?: SearchResourceOption[],
  sortOptions?: { label: string; value: SearchSortValue }[],
) {
  const location = useLocation()
  const focus = useRef(false)
  const [isFocus, setIsFocus] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState<string>("")
  const isSearchPage = useMemo(
    () => location.pathname.startsWith("/search"),
    [location.pathname],
  )
  const rememberedResource = useSearchStore((s) => s.resource)
  const rememberResource = useSearchStore((s) => s.setResource)
  const tagRef = useTagStore((s) => s.tags)
  const fetchData = useTagStore((s) => s.fetchData)
  const loading = useTagStore((s) => s.loading)
  const isFetched = useTagStore((s) => s.isFetched)

  const {
    query,
    resource: urlResource,
    tags,
    sort,
    order,
    setQuery,
    setResource,
    setTags,
    setSort,
  } = useSearchQueryParams()

  // The resource in use: the URL one on the search page, otherwise the one
  // the user picked last (so it survives navigating between pages).
  const resource = urlResource || rememberedResource

  useEffect(() => {
    if (!isFetched && !loading) {
      fetchData()
    }
  }, [fetchData, isFetched, loading])

  // Keep the memory in sync with the search page URL, and make the URL carry
  // the remembered resource when the page is opened without one.
  useEffect(() => {
    if (!isSearchPage) return
    if (urlResource) rememberResource(urlResource)
    else if (rememberedResource)
      setResource(rememberedResource, { replace: true })
  }, [
    isSearchPage,
    urlResource,
    rememberedResource,
    rememberResource,
    setResource,
  ])

  useEffect(() => {
    if (isSearchPage && !focus.current) setSearch(query)
  }, [query, isSearchPage])

  useEffect(() => {
    if (!isSearchPage) return
    const timer = setTimeout(() => {
      if (search !== query) setQuery(search)
    }, TIMER)
    return () => clearTimeout(timer)
  }, [search, query, isSearchPage, setQuery])

  useEffect(() => {
    const handleFastKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "k") {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener("keydown", handleFastKey)
    return () => window.removeEventListener("keydown", handleFastKey)
  }, [])

  const currResource = useMemo(
    () => resources?.find((r) => r.value === resource) || resources?.[0],
    [resources, resource],
  )

  const currTags = useMemo(() => {
    if (!tags || tags.length === 0) return []
    return tags
      .map((tag) => tagRef.find((t) => t.name === tag))
      .filter(Boolean) as Tag[]
  }, [tags, tagRef])

  const currSort = useMemo<SearchSort>(() => {
    const defaultVal = sortOptions?.[0]?.value || ("" as SearchSortValue)
    return {
      value: (sort as SearchSortValue) || defaultVal,
      isAscending: order === "asc",
    }
  }, [sort, order, sortOptions])

  const changeResource = (newResource: string) => {
    rememberResource(newResource)
    if (isSearchPage) setResource(newResource)
  }

  const handleEnterKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      if (!isSearchPage) {
        const params = new URLSearchParams()
        if (search) params.set("q", search)
        if (resource) params.set("resource", resource)
        if (tags && tags.length > 0) params.set("tags", tags.join(","))
        if (sort) params.set("sort", sort)
        if (order) params.set("order", order)
        changePageSearch(`${params.toString()}`)
      } else {
        setQuery(search)
      }
    }
  }

  const onResourceChange = (newResource: SearchResourceOption) => {
    changeResource(newResource.value)
  }

  const onSortChange = (newSort: SearchSort) => {
    setSort(newSort.value, newSort.isAscending)
  }

  const onTagsChange = (newTags: Tag[]) => {
    setTags(newTags.map((tag) => tag.name))
  }

  const onQueryChange = (value: string) => {
    const match = value.match(/^@(\w+)\s+(.*)$/)
    if (match) {
      const [, tag, queryText] = match
      const lowerTag = tag.toLowerCase()
      // Accept the plural form too: "@lessons" matches "lesson".
      const candidates = [lowerTag, lowerTag.replace(/s$/, "")]
      const matchedRes = resources?.find((r) =>
        candidates.includes(r.value.toLowerCase()),
      )
      if (matchedRes) {
        setSearch(queryText)
        changeResource(matchedRes.value)
        return
      }
    }
    setSearch(value)
  }

  const onFocus = () => {
    focus.current = true
    setIsFocus(true)
  }
  const onBlur = () => {
    focus.current = false
    setIsFocus(false)
  }

  return {
    searchInputRef,
    search,
    currResource,
    currTags,
    currSort,
    isFocus,
    tagRef,
    handleEnterKey,
    onResourceChange,
    onSortChange,
    onTagsChange,
    onQueryChange,
    onFocus,
    onBlur,
  }
}
