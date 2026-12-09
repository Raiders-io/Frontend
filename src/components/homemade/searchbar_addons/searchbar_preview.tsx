import { Fragment } from "react"
import { useLocation } from "react-router-dom"
import { LoaderCircle } from "lucide-react"
import SkeletonCard from "@/components/ui/skeletonCard"
import { useSearchResource } from "@/utils/hooks/useSearchResource"
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue"
import { getSearchItemKey, renderSearchItem } from "@/utils/utils/searchItem"
import { PATHS } from "@/utils/router/paths"
import { useSearchBar } from "@/components/homemade/searchbar_addons/searchbar_context"
import i18next from 'i18next'

const PREVIEW_DELAY = 300
const MIN_QUERY_LENGTH = 1

interface SearchBarPreviewProps {
  isFocus: boolean
}

/**
 * Live results dropdown rendered under the search bar. Reads the query and
 * resource from the bar's context. Shows the result count, including 0.
 */
export const SearchBarPreview = ({ isFocus }: SearchBarPreviewProps) => {
  const { query, resource } = useSearchBar()
  const location = useLocation()
  // On the search page the results are already rendered by the page itself.
  const isSearchPage = location.pathname.startsWith(PATHS.search)
  const debouncedQuery = useDebouncedValue(query, PREVIEW_DELAY)
  const enabled =
    !isSearchPage && isFocus && debouncedQuery.trim().length >= MIN_QUERY_LENGTH

  const { items, total, loading, error } = useSearchResource({
    resource: resource?.value,
    query: debouncedQuery,
    limit: null,
    enabled,
  })

  if (!enabled) return null

  return (
    <div
      className="absolute inset-x-0 top-full z-50 mt-2 rounded-md border bg-popover p-2 text-popover-foreground shadow-md"
      onMouseDown={(e) => e.preventDefault()} // keep focus in the input
    >
      <p className="px-2 pb-2 text-sm font-medium">
        {loading ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          i18next.t('totalVal', '{{total}} {{val}}', { total, val: total === 1 ? "Search Result" : "Search Results" })
        )}
      </p>
      <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} className="w-full max-h-20" />
          ))
        ) : error ? (
          <p className="px-2 py-1 text-sm text-muted-foreground">
            {i18next.t('couldNotLoadResults', 'Could not load results')}
          </p>
        ) : items.length === 0 ? (
          <p className="px-2 py-1 text-sm text-muted-foreground">
            {i18next.t('noResultsFound', 'No results found')}
          </p>
        ) : (
          items.map((item) => (
            <Fragment key={getSearchItemKey(item)}>
              {renderSearchItem(item, "preview", "w-full max-h-20")}
            </Fragment>
          ))
        )}
      </div>
    </div>
  )
}
