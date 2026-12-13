import { useCallback, useMemo } from "react"
import { userService } from "@/services/user/user_service"
import type { PublicProfile } from "@/utils/types/user"
import { useSearch } from "@/utils/hooks/useSearch"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"
import type { SearchSortValue } from "../types/component"
import type { SearchParams } from "../types/common"

interface UseSearchUserOptions {
  query?: string
  limit?: number | null
  enabled?: boolean
}

export function useSearchUser({
  query: queryOverride,
  limit: limitOverride,
  enabled = true,
}: UseSearchUserOptions = {}) {
  const {
    query: urlQuery,
    tags,
    sort,
    order,
    page,
    limit,
  } = useSearchQueryParams()

  const isPreview = queryOverride !== undefined
  const query = queryOverride ?? urlQuery

  const params = useMemo<SearchParams>(
    () => ({
      query: query,
      tags,
      sortBy: sort as SearchSortValue,
      direction: order as "asc" | "desc",
      page: isPreview ? 1 : page,
      limit: limitOverride === null ? undefined : (limitOverride ?? limit),
    }),
    [query, tags, sort, order, page, limit, limitOverride, isPreview],
  )

  const fetcher = useCallback(
    (p: SearchParams, signal?: AbortSignal) =>
      userService.searchUsers(p, signal),
    [],
  )

  return useSearch<SearchParams, PublicProfile>(params, fetcher, enabled)
}
