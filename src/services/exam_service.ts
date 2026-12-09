import api from "@/utils/lib/axios"
import { examApi } from "@/utils/lib/exam_api/requests"
import type { ExamSearchParams, ExamSummary, PaginatedExamResponse } from "@/utils/types/exam"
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
    const { data } = await api.get<PaginatedExamResponse>("/api/v1/exam-authorings", {
      params,
      signal,
    })
    return data
  },

  getExamsForLesson: async (
    lessonUuid: string,
    signal?: AbortSignal,
  ): Promise<ExamSummary[]> => {
    const { data } = await api.get<PaginatedExamResponse>("/api/v1/exam-authorings", {
      params: { lesson_related_id: lessonUuid, page: 1, limit: 50, q: "" },
      signal,
    })
    return data.data
  },
}
