import type { ReactNode } from "react"
import { CalendarCheck, CalendarClock, Trophy } from "lucide-react"
import { useCompletedLessons, useOngoingLessons } from "@/services/user/user_queries"
import { useLesson } from "@/services/lesson_service"
import { formatDate } from "../../pages/user/utils"
import { CarouselSection } from "./CarrouselSection"
import LessonCard from "../lesson/LessonCard"
import { Skeleton } from "../ui/skeleton"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { changePageLessonView } from "@/utils/router/changePage"
import { useTranslation } from 'react-i18next'

type LessonData = NonNullable<ReturnType<typeof useLesson>["data"]>

function LessonCardById({
  lessonId,
  renderActions,
}: {
  lessonId: string
  renderActions: (lesson: LessonData) => ReactNode
}) {
  const { data: lesson, isLoading, isError } = useLesson(lessonId)

  if (isLoading) return <Skeleton className="h-full min-h-32 rounded-lg" />
  if (isError || !lesson) return null

  return <LessonCard lesson={lesson} actions={renderActions(lesson)} />
}

function OngoingActions({ lesson, startedAt }: { lesson: LessonData; startedAt: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <Badge variant="secondary" className="gap-1 font-normal">
        <CalendarClock className="size-3" />
        {t('started', 'Started')} {formatDate(startedAt)}
      </Badge>
      <Button size="sm" onClick={() => changePageLessonView(lesson.author.username, lesson.slug)} >{t('continue', 'Continue')}</Button>
    </div>
  )
}

function CompletedActions({
  lesson,
  completedAt,
  score,
}: {
  lesson: LessonData
  completedAt: string
  score?: number | null
}) {
  const { t } = useTranslation()
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="gap-1 font-normal">
          <CalendarCheck className="size-3" />
          {t('finished', 'Finished')} {formatDate(completedAt)}
        </Badge>
        {score != null && (
          <Badge className="gap-1">
            <Trophy className="size-3" />{t('score', '{{score}}%', { score })}</Badge>
        )}
      </div>
      <Button size="sm" variant="outline" onClick={() => changePageLessonView(lesson.author.username, lesson.slug)} >{t('see', 'See')}</Button>
    </div>
  )
}

export function MyLearning() {
  const { t } = useTranslation()
  const ongoing = useOngoingLessons()
  const completed = useCompletedLessons()

  return (
    <div className="space-y-10">
      <CarouselSection
        title={t('ongoingLessons', 'Ongoing lessons')}
        query={ongoing}
        getKey={(l) => l.id}
        emptyText="No ongoing lessons at the moment."
        errorText="Failed to load lessons."
        renderItem={(l) => (
          <LessonCardById
            lessonId={l.lessonId}
            renderActions={(lesson) => (
              <OngoingActions lesson={lesson} startedAt={l.startedAt} />
            )}
          />
        )}
      />
      <CarouselSection
        title={t('completedLessons', 'Completed lessons')}
        query={completed}
        getKey={(l) => l.id}
        emptyText="No completed lessons at the moment."
        errorText="Failed to load lessons."
        renderItem={(l) => (
          <LessonCardById
            lessonId={l.lessonId}
            renderActions={(lesson) => (
              <CompletedActions
                lesson={lesson}
                completedAt={l.completedAt}
                score={l.score}
              />
            )}
          />
        )}
      />
    </div>
  )
}