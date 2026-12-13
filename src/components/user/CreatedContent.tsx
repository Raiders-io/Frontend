import ExamCard from "../exam/ExamCard"
import LessonCard from "../lesson/LessonCard"
import { CarouselSection } from "./CarrouselSection"
import {
  useCreatedExams,
  useCreatedLessons,
} from "@/services/user/user_queries"
import { LessonSubscribeButton } from "./LessonSubscribeButton"

export function CreatedContent({ userId }: { userId: string }) {
  const lessons = useCreatedLessons(userId)
  const exams = useCreatedExams(userId)

  return (
    <div className="space-y-10">
      <CarouselSection
        title="Lessons created"
        getKey={(l) => l.lessonId}
        query={lessons}
        emptyText="No lessons created yet."
        errorText="Failed to load lessons."
        renderItem={(lesson) => (
          <LessonCard
            lesson={lesson}
            actions={
              <LessonSubscribeButton
                lessonId={lesson.lessonId}
                authorId={lesson.authorId}
              />
            }
          />
        )}
      />
      <CarouselSection
        title="Exams created"
        getKey={(e) => e.id}
        query={exams}
        emptyText="No exams created yet."
        errorText="Failed to load exams."
        renderItem={(exam) => <ExamCard exam={exam} />}
      />
    </div>
  )
}
