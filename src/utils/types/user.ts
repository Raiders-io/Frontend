import type { Username } from "./common"

export interface PublicProfile {
  id: string
  username: Username
  firstname: string | null
  lastname: string | null
  bio: string | null
  currentStreak: number
  lessonsCompletedCount: number
  longestStreak: number
  avatarUpdatedAt: string | null
  backgroundUpdatedAt: string | null
}

export interface PrivateProfile extends PublicProfile {
  lastActivityDate: string | null
}

export type Profile = PrivateProfile | PublicProfile

export interface UpdateMePayload {
  username?: Username
  firstname?: string | null
  lastname?: string | null
  bio?: string | null
  avatar?: File | Blob
  background?: File | Blob
}

export type FriendshipStatus = "pending" | "accepted"

export type RelationshipStatus =
  "self" | "none" | "friends" | "pending_sent" | "pending_received"

export interface Friendship {
  id: number
  user_id: string
  friend_id: string
  status: FriendshipStatus
  created_at: string | null
  updated_at: string | null
}

export interface ReceivedFriendRequest extends Friendship {
  user: PublicProfile
}

export interface SentFriendRequest extends Friendship {
  friend: PublicProfile
}

export type LessonStatus = "none" | "ongoing" | "completed"

export interface LessonCompleted {
  id: number
  userId: string
  lessonId: string
  completedAt: string
  createdAt: string | null
  updatedAt: string | null
  scorePercent?: number | null
  examId: string
}

export interface LessonOngoing {
  id: number
  userId: string
  lessonId: string
  startedAt: string
  createdAt: string | null
  updatedAt: string | null
}

export interface CreatedLesson {
  id: string
  title: string
  created_at: string
}

export interface CreatedExam {
  id: string
  title: string
  created_at: string
}
