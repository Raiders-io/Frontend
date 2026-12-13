import z from "zod"

export interface PaginationMeta {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  firstPage: number
  firstPageUrl: string
  lastPageUrl: string
  nextPageUrl: string | null
  previousPageUrl: string | null
}

export const PAGE_SIZE = 10

export const infinitePages = {
  initialPageParam: 1,
  getNextPageParam: ({ meta }: Paginated<unknown>) =>
    meta.currentPage < meta.lastPage ? meta.currentPage + 1 : undefined,
}

export interface Paginated<T> {
  meta: PaginationMeta
  data: T[]
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface SearchParams {
  query?: string
  tags?: string[]
  page?: number
  limit?: number
  sortBy?: "created_at" | "updated_at" | "title" | "name" | "pertinence"
  direction?: "asc" | "desc"
}

export const USERNAME_MAX_LENGTH = 20

export const usernameSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(USERNAME_MAX_LENGTH, `Maximum ${USERNAME_MAX_LENGTH} characters.`)
  .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, and underscore only.")

export type Username = z.infer<typeof usernameSchema>

export type UsernameUnavailableReason = "reserved" | "invalid" | "taken"

export type UsernameCheckResult =
  { available: true } | { available: false; reason: UsernameUnavailableReason }

export const USERNAME_REASON_MESSAGES: Record<
  UsernameUnavailableReason,
  string
> = {
  reserved: "This username is reserved.",
  invalid: "Letters, numbers, and underscore only.",
  taken: "This username is already taken.",
}

export type CardVariant = "preview" | "default" | "small"
