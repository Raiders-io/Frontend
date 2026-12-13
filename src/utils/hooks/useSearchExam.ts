import { useCallback, useMemo } from "react"
import { examService } from "@/services/exam_service"
import { mockExams } from "@/utils/mock"
import type { ExamSearchParams, ExamSummary } from "@/utils/types/exam"
import { useSearch } from "@/utils/hooks/useSearch"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"

interface UseSearchExamOptions {
  query?: string
  /** `null` drops the limit param entirely (backend default). */
  limit?: number | null
  enabled?: boolean
  useMock?: boolean
}

type ExamSearchRequest = ExamSearchParams & { useMock: boolean }

export function useSearchExam({
  query: queryOverride,
  limit: limitOverride,
  enabled = true,
  useMock = false,
}: UseSearchExamOptions = {}) {
  const { query: urlQuery, page, limit } = useSearchQueryParams()

  const isPreview = queryOverride !== undefined
  const query = queryOverride ?? urlQuery

  const params = useMemo<ExamSearchRequest>(
    () => ({
      q: query,
      page: isPreview ? 1 : page,
      limit: limitOverride === null ? undefined : (limitOverride ?? limit),
      useMock,
    }),
    [query, page, limit, limitOverride, isPreview, useMock],
  )

  const fetcher = useCallback(
    async (searchParams: ExamSearchRequest, signal?: AbortSignal) => {
      if (!searchParams.useMock) {
        return examService.getExams(
          {
            q: searchParams.q,
            page: searchParams.page,
            limit: searchParams.limit,
          },
          signal,
        )
      }

      const exams = mockExams
      const normalizedQuery = (searchParams.q ?? "").trim().toLowerCase()
      const matchingExams = exams.filter((exam) => {
        const title = exam.title?.toLowerCase() ?? ""
        const description = exam.description?.toLowerCase() ?? ""
        return (
          title.includes(normalizedQuery) ||
          description.includes(normalizedQuery)
        )
      })

      // Without a limit the whole match list is one page.
      const pageSize = searchParams.limit ?? matchingExams.length
      const startIndex = (searchParams.page - 1) * pageSize
      return {
        data: matchingExams.slice(startIndex, startIndex + pageSize),
        meta: { total: matchingExams.length },
      }
    },
    [],
  )

  return useSearch<ExamSearchRequest, ExamSummary>(params, fetcher, enabled)
}
