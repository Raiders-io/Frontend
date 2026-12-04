import { useCallback, useMemo } from "react"
import { userService } from "@/services/user/user_service"
import type { PublicProfile } from "@/utils/types/user"
import { useSearch } from "@/utils/hooks/useSearch"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"

interface UseSearchUserOptions {
  query?: string
  limit?: number | null
  enabled?: boolean
}

interface SearchUserParams {
  q: string
  page: number
  limit?: number
}

/**
 * Searches users by username / name. Reads `q`, `page` and `limit` from the
 * URL unless overridden (previews pass their own query and limit).
 */
export function useSearchUser({
  query: queryOverride,
  limit: limitOverride,
  enabled = true,
}: UseSearchUserOptions = {}) {
  const { query: urlQuery, page, limit } = useSearchQueryParams()

  const isPreview = queryOverride !== undefined
  const query = queryOverride ?? urlQuery

  const params = useMemo<SearchUserParams>(
    () => ({
      q: query,
      page: isPreview ? 1 : page,
      limit: limitOverride === null ? undefined : (limitOverride ?? limit),
    }),
    [query, page, limit, limitOverride, isPreview],
  )

  const fetcher = useCallback(
    async (p: SearchUserParams, signal?: AbortSignal) => {
      const res = await userService.searchUsers(p.q, { page: p.page, limit: p.limit }, signal)
      return {
        data: Array.isArray(res?.data) ? res.data : [],
        meta: { total: res?.meta?.total ?? 0 },
      }
    },
    [],
  )

  return useSearch<SearchUserParams, PublicProfile>(params, fetcher, enabled)
}
