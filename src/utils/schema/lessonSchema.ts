import { z } from "zod"
import type { Lesson } from "../types/lesson"

export const tagSchema = z.object({
  name: z.string().min(1, "Tag name is required"),
  id: z.number().int().positive(),
})
export type Tag = z.infer<typeof tagSchema>

export const TITLE_MAX_LENGTH = 100
export const DESCRIPTION_MAX_LENGTH = 5000

export const CreateLessonSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(
      TITLE_MAX_LENGTH,
      `Title must be ${TITLE_MAX_LENGTH} characters or fewer`,
    ),
  description: z
    .string()
    .max(
      DESCRIPTION_MAX_LENGTH,
      `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`,
    )
    .optional(),
  tags: tagSchema.array().min(1, "At least one tag is required"),
  privacy: z.boolean(),
  files: z.array(z.string()).optional(),
})
export type CreateLessonPayload = z.infer<typeof CreateLessonSchema>

export const UpdateLessonSchema = z
  .object({
    title: z
      .string()
      .min(1)
      .max(
        TITLE_MAX_LENGTH,
        `Title must be ${TITLE_MAX_LENGTH} characters or fewer`,
      )
      .optional(),
    description: z
      .string()
      .max(
        DESCRIPTION_MAX_LENGTH,
        `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`,
      )
      .optional(),
    tags: tagSchema.array().min(1).optional(),
    privacy: z.boolean().optional(),
    files: z.array(z.string()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  })
export type UpdateLessonPayload = z.infer<typeof UpdateLessonSchema>

export const FileOperationSchema = z.object({
  files: z.array(z.string()).min(1, "At least one file identifier is required"),
})
export type FileOperationPayload = z.infer<typeof FileOperationSchema>

export const LessonSearchParamsSchema = z.object({
  title: z.string().optional(),
  tags: z.array(z.string()).optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
  sortBy: z
    .enum(["created_at", "updated_at", "title", "name", "pertinence"])
    .optional(),
  direction: z.enum(["asc", "desc"]).optional(),
})
export type LessonSearchParamsZod = z.infer<typeof LessonSearchParamsSchema>

export const CreateLessonResponseSchema = z.object({
  lessonId: z.string(),
})
export type CreateLessonResponse = z.infer<typeof CreateLessonResponseSchema>

export const EMPTY_LESSON_VALUES: CreateLessonPayload = {
  title: "",
  description: "",
  privacy: false,
  tags: [],
  files: [],
}

export function LessonToSchema(item: Lesson): Partial<CreateLessonPayload> {
  return {
    title: item.title,
    description: item.description,
    tags: item.tags,
    privacy: item.isPrivate,
    files: item.files?.forEach((f) => f.filename) ?? [],
  }
}
