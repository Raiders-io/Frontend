import api from "@/utils/lib/axios"
import { examApi } from "@/utils/lib/exam_api/requests"
import type { Paginated, PaginationParams } from "@/utils/types/common"
import type {
  ExamSearchParams,
  ExamSummary,
  PaginatedExamResponse,
} from "@/utils/types/exam"
import { useQuery } from "@tanstack/react-query"

export function useExam(examId: string) {
  return useQuery({
    queryKey: ["exam", examId],
    queryFn: () => examApi.getExam(examId),
    enabled: !!examId,
    staleTime: 2 * 60 * 1000,
  })
}

export const examService = {
  getExams: async (
    params: ExamSearchParams,
    signal?: AbortSignal,
  ): Promise<PaginatedExamResponse> => {
    const { data } = await api.get<PaginatedExamResponse>(
      "/api/v1/exam-authorings",
      {
        params,
        signal,
      },
    )
    return data
  },

  getExamsByAuthor: async (
    authorId: string,
    params: PaginationParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<ExamSummary>> => {
    const page = params.page ?? 1
    const limit = params.limit ?? 10
    const { data } = await api.get<PaginatedExamResponse>(
      "/api/v1/exam-authorings",
      {
        params: { author_id: authorId, page, limit, q: "" },
        signal,
      },
    )

    const currentPage = data.meta.page ?? page
    const perPage = data.meta.limit ?? limit
    const total = data.meta.total ?? data.data.length
    const lastPage = perPage > 0 ? Math.max(1, Math.ceil(total / perPage)) : 1

    return {
      data: data.data,
      meta: {
        total,
        perPage,
        currentPage,
        lastPage,
        firstPage: 1,
        firstPageUrl: "",
        lastPageUrl: "",
        nextPageUrl: currentPage < lastPage ? `?page=${currentPage + 1}` : null,
        previousPageUrl: currentPage > 1 ? `?page=${currentPage - 1}` : null,
      },
    }
  },

  getExamsForLesson: async (
    lessonUuid: string,
    signal?: AbortSignal,
  ): Promise<ExamSummary[]> => {
    const { data } = await api.get<PaginatedExamResponse>(
      "/api/v1/exam-authorings",
      {
        params: { lesson_related_id: lessonUuid, page: 1, limit: 50, q: "" },
        signal,
      },
    )
    return data.data
  },
}
