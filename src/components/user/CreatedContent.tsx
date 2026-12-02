
import LessonCard from "../lesson/LessonCard"
import { CarouselSection } from "./CarrouselSection"
import { useCreatedLessons} from "@/services/user/user_queries"

export function CreatedContent({ userId }: { userId: string }) {
  const lessons = useCreatedLessons(userId)

  return (
    <div className="space-y-10">
      <CarouselSection
        title="Lessons created"
        getKey={(l) => l.lessonId}
        query={lessons}
        emptyText="No lessons created yet."
        errorText="Failed to load lessons."
        renderItem={(l) => (
          <LessonCard lesson={l} variant="small" className="h-full" />
        )}
      />
    </div>
  )
}