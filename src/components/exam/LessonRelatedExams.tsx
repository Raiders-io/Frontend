import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import ExamCard from "@/components/exam/ExamCard"
import { PATHS } from "@/utils/router/paths"
import { lessonExamService } from "@/services/lesson_exam_service"
import type { ExamSummary } from "@/utils/types/exam"
import { useTranslation } from 'react-i18next'

export function LessonRelatedExams({ lessonUuid }: { lessonUuid: string }) {
  const { t } = useTranslation()
  const [exams, setExams] = useState<ExamSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    lessonExamService
      .list(lessonUuid, controller.signal)
      .then(setExams)
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Could not load exams for lesson", error)
          setExams([])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [lessonUuid])

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{t('lessonRelated', 'Lesson related')}</h2>
          <p className="text-sm text-muted-foreground">{t('examsLinkedToThisLesson', 'Exams linked to this lesson.')}</p>
        </div>
        <Link className="text-sm underline underline-offset-4" to={PATHS.examAuthoringForLesson(lessonUuid)}>
          {t('createAnExam', 'Create an exam')}
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t('loadingExams', 'Loading exams…')}</p>
      ) : exams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6">
          <p className="text-sm text-muted-foreground">{t('noExamsLinkedToThisLesson', 'No exams linked to this lesson.')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} variant="preview" />
          ))}
        </div>
      )}
    </section>
  )
}
