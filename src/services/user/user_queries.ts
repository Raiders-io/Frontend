import type {
  Paginated,
  PaginationParams,
  Username,
} from "@/utils/types/common"
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryKey,
  type UseInfiniteQueryResult,
} from "@tanstack/react-query"
import { userService } from "./user_service"
import { lessonService } from "@/services/lesson_service"
import { examService } from "@/services/exam_service"
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue"
import type {
  LessonStatus,
  PublicProfile,
  RelationshipStatus,
  UpdateMePayload,
} from "@/utils/types/user"
import { useAuthStore } from "@/utils/stores/auth_store"
import axios from "axios"
import { isNotFound } from "@/utils/utils/misc"

const USERNAME_CHECK_DEBOUNCE_MS = 400
const INFINITE_PAGE_SIZE = 10

export const userKeys = {
  all: ["user"] as const,

  me: () => [...userKeys.all, "me"] as const,

  profiles: () => [...userKeys.all, "profile"] as const,
  profile: (identifier: string) =>
    [...userKeys.profiles(), identifier] as const,

  avatar: (identifier?: string, version?: string | null) =>
    [
      ...(identifier === undefined
        ? userKeys.me()
        : userKeys.profile(identifier)),
      "avatar",
      version ?? null,
    ] as const,

  background: (identifier?: string, version?: string | null) =>
    [
      ...(identifier === undefined
        ? userKeys.me()
        : userKeys.profile(identifier)),
      "background",
      version ?? null,
    ] as const,

  friendships: () => [...userKeys.all, "friendships"] as const,
  relationship: (userId: string) =>
    [...userKeys.all, "relationship", userId] as const,

  usernameAvailable: (username: string) =>
    [...userKeys.all, "username-available", username] as const,

  search: (query: string) => [...userKeys.all, "search", query] as const,

  lessonStatus: (lessonId: string) =>
    [...userKeys.all, "lesson-status", lessonId] as const,

  list: (name: string, scope: string, params?: PaginationParams) =>
    [...userKeys.all, "list", name, scope, params ?? {}] as const,

  infiniteList: (name: string, scope: string) =>
    [...userKeys.all, "infinite", name, scope] as const,
}

export function useUpdateMe() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateMePayload) => userService.updateMe(payload),
    onSuccess: (me) => {
      qc.setQueryData(userKeys.me(), me)
      qc.invalidateQueries({ queryKey: userKeys.profiles() })
    },
  })
}

export function useUsernameAvailability(username: Username, enabled = true) {
  const debounced = useDebouncedValue(username, USERNAME_CHECK_DEBOUNCE_MS)
  const settled = debounced === username

  const query = useQuery({
    queryKey: userKeys.usernameAvailable(debounced),
    queryFn: ({ signal }) =>
      userService.checkUsernameAvailable(debounced, signal),
    enabled: enabled && settled,
    staleTime: 1000 * 30,
    retry: false,
  })

  return {
    isChecking: enabled && (!settled || query.isFetching),
    result: enabled && settled ? query.data : undefined,
    isError: enabled && settled && query.isError,
  }
}

export function useAvatar(identifier?: string, version?: string | null) {
  return useQuery({
    queryKey: userKeys.avatar(identifier, version),
    queryFn: () => userService.fetchAvatar(identifier!, version!),
    enabled: Boolean(identifier) && Boolean(version),
    staleTime: Infinity,
  })
}

export function useBackground(identifier?: string, version?: string | null) {
  return useQuery({
    queryKey: userKeys.background(identifier, version),
    queryFn: () => userService.fetchBackground(identifier, version),
    enabled: Boolean(identifier) && Boolean(version),
    staleTime: Infinity,
  })
}

function useFriendMutation(
  action: (userId: string) => Promise<unknown>,
  next?: RelationshipStatus,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: action,
    onMutate: async (userId: string) => {
      if (!next) return undefined
      await qc.cancelQueries({ queryKey: userKeys.relationship(userId) })
      const previous = qc.getQueryData<RelationshipStatus>(
        userKeys.relationship(userId),
      )
      qc.setQueryData(userKeys.relationship(userId), next)
      return { previous }
    },
    onError: (_err, userId, ctx) => {
      if (ctx?.previous)
        qc.setQueryData(userKeys.relationship(userId), ctx.previous)
    },
    onSettled: (_data, _err, userId) => {
      qc.invalidateQueries({ queryKey: userKeys.relationship(userId) })
      qc.invalidateQueries({ queryKey: userKeys.friendships() })
    },
  })
}

export const useSendFriendRequest = () =>
  useFriendMutation((id) => userService.sendFriendRequest(id), "pending_sent")
export const useAcceptFriendRequest = () =>
  useFriendMutation((id) => userService.acceptFriendRequest(id), "friends")
export const useDeclineFriendRequest = () =>
  useFriendMutation((id) => userService.declineFriendRequest(id), "none")
export const useCancelFriendRequest = () =>
  useFriendMutation((id) => userService.cancelFriendRequest(id), "none")
export const useRemoveFriend = () =>
  useFriendMutation((id) => userService.unfriend(id), "none")

export function useMe() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: () => userService.fetchMe(),
    enabled: !!token,
  })
}

export function useProfile(identifier?: string) {
  return useQuery<PublicProfile>({
    queryKey:
      identifier === undefined ? userKeys.me() : userKeys.profile(identifier),
    queryFn: () =>
      identifier === undefined
        ? userService.fetchMe()
        : userService.fetchProfile(identifier),
    retry: (count, error) =>
      count < 2 &&
      !(axios.isAxiosError(error) && error.response?.status === 404),
    refetchOnWindowFocus: false,
  })
}

export function useFriendships() {
  return useQuery({
    queryKey: userKeys.friendships(),
    queryFn: async () => {
      const [friends, received, sent] = await Promise.all([
        userService.fetchFriends(),
        userService.fetchReceivedRequests(),
        userService.fetchSentRequests(),
      ])
      return { friends, received, sent }
    },
  })
}

export function useRelationship(userId: string, enabled = true) {
  return useQuery({
    queryKey: userKeys.relationship(userId),
    queryFn: () => userService.fetchRelationshipStatus(userId),
    enabled,
  })
}

export function usePaginatedList<T>(
  key: QueryKey,
  fetcher: (params: PaginationParams) => Promise<Paginated<T>>,
  page: number,
  limit = 10,
) {
  return useQuery({
    queryKey: [...key, { page, limit }],
    queryFn: () => fetcher({ page, limit }),
    placeholderData: keepPreviousData,
  })
}

export function useInfiniteList<T>(
  key: QueryKey,
  fetcher: (params: PaginationParams) => Promise<Paginated<T>>,
  enabled = true,
  limit = INFINITE_PAGE_SIZE,
) {
  return useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => fetcher({ page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.currentPage < meta.lastPage ? meta.currentPage + 1 : undefined,
    enabled,
  })
}

export function getTotalPaginated<T>(
  query: UseInfiniteQueryResult<InfiniteData<Paginated<T>>, Error>,
): number | undefined {
  if (query.isError && isNotFound(query.error)) return 0
  return query.data?.pages[0]?.meta.total
}

export function useCreatedLessons(userId: string) {
  return useInfiniteList(
    userKeys.infiniteList("created-lessons", userId),
    (params) => lessonService.getLessonByAuthor(userId, params),
    Boolean(userId),
  )
}

export function useCreatedExams(userId: string) {
  return useInfiniteList(
    userKeys.infiniteList("created-exams", userId),
    (params) => examService.getExamsByAuthor(userId, params),
    Boolean(userId),
  )
}

export function useOngoingLessons() {
  return useInfiniteList(
    userKeys.infiniteList("ongoing-lessons", "me"),
    (params) => userService.fetchOngoingLessons(params),
  )
}

export function useCompletedLessons() {
  return useInfiniteList(
    userKeys.infiniteList("completed-lessons", "me"),
    (params) => userService.fetchCompletedLessons(params),
  )
}

export function useLessonStatus(lessonId: string, enabled = true) {
  return useQuery({
    queryKey: userKeys.lessonStatus(lessonId),
    queryFn: () => userService.fetchLessonStatus(lessonId),
    enabled,
  })
}

function useLessonSubscriptionMutation(
  action: (lessonId: string) => Promise<unknown>,
  next: LessonStatus,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: action,
    onMutate: async (lessonId: string) => {
      await qc.cancelQueries({ queryKey: userKeys.lessonStatus(lessonId) })
      const previous = qc.getQueryData<LessonStatus>(
        userKeys.lessonStatus(lessonId),
      )
      qc.setQueryData(userKeys.lessonStatus(lessonId), next)
      return { previous }
    },
    onError: (_err, lessonId, ctx) => {
      if (ctx?.previous)
        qc.setQueryData(userKeys.lessonStatus(lessonId), ctx.previous)
    },
    onSettled: (_data, _err, lessonId) => {
      qc.invalidateQueries({ queryKey: userKeys.lessonStatus(lessonId) })
      qc.invalidateQueries({
        queryKey: [...userKeys.all, "infinite", "ongoing-lessons"],
      })
    },
  })
}

export const useSubscribeLesson = () =>
  useLessonSubscriptionMutation(
    (id) => userService.subscribeLesson(id),
    "ongoing",
  )
export const useUnsubscribeLesson = () =>
  useLessonSubscriptionMutation(
    (id) => userService.unsubscribeLesson(id),
    "none",
  )
