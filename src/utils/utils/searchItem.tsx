import LessonCard from "@/components/lesson/LessonCard"
import ExamCard from "@/components/exam/ExamCard"
import FileCard from "@/components/search/FileCard"
import UserCard from "@/components/user/UserCard"
import type { Lesson } from "@/utils/types/lesson"
import type { ExamSummary } from "@/utils/types/exam"
import type { FileObject } from "@/utils/types/object"
import type { PublicProfile } from "@/utils/types/user"
import type { SerializedSearchItem } from "@/utils/types/component"
import type { SearchableItem } from "@/utils/hooks/useSearchResource"
import { LessonSubscribeButton } from "@/components/user/LessonSubscribeButton"

/** Variants shared by every search card (LessonCard, FileCard, ExamCard, UserCard). */
export type SearchCardVariant = "default" | "preview"

/** Renders a search result with the card matching its `kind`. */
export function renderSearchItem(
  item: SerializedSearchItem<SearchableItem>,
  variant: SearchCardVariant = "default",
  className?: string,
) {
  switch (item.kind) {
    case "lesson": {
      const lesson = item.data as Lesson
      return (
        <LessonCard
          lesson={lesson}
          variant={variant}
          className={className}
          actions={
            <LessonSubscribeButton
              lessonId={lesson.lessonId}
              authorId={lesson.authorId}
              variant={variant === "preview" ? "small" : "default"}
            />
          }
        />
      )
    }
    case "exam":
      return (
        <ExamCard
          exam={item.data as ExamSummary}
          variant={variant}
          className={className}
        />
      )
    case "file":
      return (
        <FileCard
          file={item.data as FileObject}
          variant={variant}
          className={className}
        />
      )
    case "user":
      return (
        <UserCard
          user={item.data as PublicProfile}
          variant={variant}
          className={className}
        />
      )
    default:
      return null
  }
}

/** Stable React key for a search result, based on its `kind`. */
export function getSearchItemKey(
  item: SerializedSearchItem<SearchableItem>,
): string {
  switch (item.kind) {
    case "lesson":
      return (item.data as Lesson).lessonId
    case "exam":
      return (item.data as ExamSummary).id
    case "file":
      return (item.data as FileObject).name
    case "user":
      return (item.data as PublicProfile).id
    default:
      return "None"
  }
}
