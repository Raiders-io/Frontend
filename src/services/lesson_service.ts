import api from "@/utils/lib/axios"
import { isAxiosError } from "axios"
import type { PaginationParams } from "@/utils/types/common"
import type {
  Lesson,
  LessonSearchParams,
  Paginated,
  Tag,
  file,
} from "@/utils/types/lesson"
import type {
  CreateLessonPayload,
  CreateLessonResponse,
  FileOperationPayload,
  UpdateLessonPayload,
} from "@/utils/schema/lessonSchema"
import { useQuery } from "@tanstack/react-query"

export function useLesson(lessonId: string) {
  return useQuery({
    queryKey: ["lesson", lessonId],
    queryFn: () => lessonService.getLessonById(lessonId),
    enabled: !!lessonId,
    staleTime: 2 * 60 * 1000,
  })
}

export const lessonService = {
  // visibility omitted -> all lessons of the caller; "public"/"private" -> filtered before pagination.
  getAllLessons: async (
    params: PaginationParams & { visibility?: "public" | "private" } = {},
  ): Promise<Paginated<Lesson>> => {
    const { data } = await api.get<Paginated<Lesson>>("/api/v1/lessons", {
      params,
    })
    return data
  },

  getLessonByAuthor: async (
    author: string,
    params: PaginationParams = {},
  ): Promise<Paginated<Lesson>> => {
    const { data } = await api.get<Paginated<Lesson>>(
      `/api/v1/lessons/cnt/${author}`,
      { params },
    )
    return data
  },

  getLessonByAuthorAndContent: async (
    author: string,
    content: string,
  ): Promise<Lesson> => {
    const { data } = await api.get<Lesson>(
      `/api/v1/lessons/cnt/${author}/${content}`,
    )
    return data
  },

  getLessonById: async (id: string): Promise<Lesson> => {
    const { data } = await api.get<Lesson>(`/api/v1/lessons/byId/${id}`)
    return data
  },

  createLesson: async (
    payload: CreateLessonPayload,
  ): Promise<CreateLessonResponse> => {
    const { data } = await api.post<CreateLessonResponse>(
      "/api/v1/lessons",
      payload,
    )
    return data
  },

  updateLessonById: async (
    id: string,
    payload: UpdateLessonPayload,
  ): Promise<string> => {
    const { data } = await api.put<string>(
      `/api/v1/lessons/byId/${id}`,
      payload,
    )
    return data
  },

  updateLessonByAuthorAndContent: async (
    author: string,
    content: string,
    payload: UpdateLessonPayload,
  ): Promise<string> => {
    const { data } = await api.put<string>(
      `/api/v1/lessons/cnt/${author}/${content}`,
      payload,
    )
    return data
  },

  deleteLessonById: async (id: string): Promise<string> => {
    const { data } = await api.delete<string>(`/api/v1/lessons/byId/${id}`)
    return data
  },

  deleteLessonByAuthorAndContent: async (
    author: string,
    content: string,
  ): Promise<string> => {
    const { data } = await api.delete<string>(
      `/api/v1/lessons/cnt/${author}/${content}`,
    )
    return data
  },

  searchLessons: async (
    params: LessonSearchParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<Lesson>> => {
    const { data } = await api.get<Paginated<Lesson>>("/api/v1/search", {
      params,
      paramsSerializer: {
        indexes: null, // Ensures tags array is serialized correctly (e.g., tags=a&tags=b)
      },
      signal,
    })
    return data
  },

  getAllTags: async (): Promise<Tag[]> => {
    const { data } = await api.get<Tag[]>("/api/v1/lessons/tags")
    return data
  },

  // ==========================================
  // Files (Relations only)
  // ==========================================

  getFilesByLessonId: async (lessonId: string): Promise<file[]> => {
    try {
      const { data } = await api.get<file[]>(
        `/api/v1/lessons/byId/${lessonId}/files`,
      )
      return data
    } catch (error) {
      // The backend answers 404 when the lesson has no attached files, which is
      // an empty list for the caller, not a failure.
      if (isAxiosError(error) && error.response?.status === 404) return []
      throw error
    }
  },

  attachFilesToLesson: async (
    lessonId: string,
    payload: FileOperationPayload,
  ): Promise<unknown> => {
    const { data } = await api.post(
      `/api/v1/lessons/byId/${lessonId}/files`,
      payload,
    )
    return data
  },

  detachFilesFromLesson: async (
    lessonId: string,
    payload: FileOperationPayload,
  ): Promise<unknown> => {
    // Axios requires the `data` property to send a body with a DELETE request
    const { data } = await api.delete(
      `/api/v1/lessons/byId/${lessonId}/files`,
      {
        data: payload,
      },
    )
    return data
  },

  getFileByLessonIdAndName: async (
    lessonId: string,
    filename: string,
  ): Promise<file> => {
    const { data } = await api.get<file>(
      `/api/v1/lessons/byId/${lessonId}/files/${filename}`,
    )
    return data
  },

  getLessonsByFile: async (filename: string): Promise<Lesson[]> => {
    const { data } = await api.get<Lesson[]>(
      `/api/v1/lessons/files/${filename}`,
    )
    return data
  },

  deleteFileByName: async (filename: string): Promise<unknown> => {
    const { data } = await api.delete(`/api/v1/lessons/files/${filename}`)
    return data
  },
}
