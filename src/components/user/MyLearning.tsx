import type { ReactNode } from "react"
import { CalendarCheck, CalendarClock, FileText, Trophy } from "lucide-react"
import { useCompletedLessons, useOngoingLessons } from "@/services/user/user_queries"
import { useLesson } from "@/services/lesson_service"
import { formatDate } from "../../pages/user/utils"
import { CarouselSection } from "@/components/user/CarrouselSection"
import LessonCard from "@/components/lesson/LessonCard"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatBadge, getStatTier } from "@/components/user/ProfileStats"
import { changePageLessonView, changePageExamPaper } from "@/utils/router/changePage"
import { cn } from "@/utils/lib/shadcn"
import { useExam } from "@/services/exam_service"

type LessonData = NonNullable<ReturnType<typeof useLesson>["data"]>

function getFrameClass(score?: number | null) {
  if (score == null) return "border-border bg-muted/30"
  const { tier } = getStatTier("examScore", score)
  if (tier === 9) return "border-fuchsia-400/50 bg-gradient-to-r from-fuchsia-500/10 via-amber-400/10 to-sky-400/10"
  if (tier >= 7) return "border-amber-400/40 bg-amber-400/5"
  return "border-border bg-muted/30"
}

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

function ScoreMedal({ score }: { score: number }) {
  const value = Math.min(100, Math.max(0, Math.round(score)))
  const { tier, name } = getStatTier("examScore", value)

  return (
    <div
      className="flex shrink-0 flex-col items-center gap-0.5"
      title={name}
    >
      <StatBadge statKey="examScore" tier={tier} size="sm" />
      <span className="text-xs font-semibold tabular-nums leading-none">{value}%</span>
    </div>
  )
}

function CompletedActions({
  lesson,
  completedAt,
  scorePercent,
  examId,
}: {
  lesson: LessonData
  completedAt: string
  scorePercent?: number | null
  examId: string
}) {
  const { data: exam, isLoading } = useExam(examId)
  const examTitle = exam?.title ?? (isLoading ? "…" : "Exam")

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-lg border px-3 py-2",
          getFrameClass(scorePercent),
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-[10px] leading-none font-medium tracking-wide uppercase">
            Exam
          </p>
          <p className="mt-1 truncate text-sm leading-tight font-medium" title={examTitle}>
            {examTitle}
          </p>
          <p className="text-muted-foreground mt-1 flex items-center gap-1 text-[11px] leading-none">
            <CalendarCheck className="size-3" />
            {formatDate(completedAt)}
          </p>
        </div>

        {scorePercent != null ? (
          <ScoreMedal score={scorePercent} />
        ) : (
          <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
            <Trophy className="size-3.5" />
            No score
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          size="sm"
          variant="ghost"
          className="h-8 w-full text-xs"
          onClick={() => changePageLessonView(lesson.author.username, lesson.slug)}
        >
          Lesson
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-8 w-full gap-1.5 text-xs"
          onClick={() => changePageExamPaper(examId)}
        >
          <FileText className="size-3.5" />
          Paper
        </Button>
      </div>
    </div>
  )
}

function OngoingActions({ lesson, startedAt }: { lesson: LessonData; startedAt: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <Badge variant="secondary" className="gap-1 font-normal">
        <CalendarClock className="size-3" />
        Started {formatDate(startedAt)}
      </Badge>
      <Button size="sm" onClick={() => changePageLessonView(lesson.author.username, lesson.slug)}>
        Continue
      </Button>
    </div>
  )
}

export function MyLearning() {
  const ongoing = useOngoingLessons()
  const completed = useCompletedLessons()

  return (
    <div className="space-y-10">
      <CarouselSection
        title="Ongoing lessons"
        query={ongoing}
        getKey={(l) => l.id}
        emptyText="No ongoing lessons at the moment."
        errorText="Failed to load lessons."
        renderItem={(l) => (
          <LessonCardById
            lessonId={l.lessonId}
            renderActions={(lesson) => <OngoingActions lesson={lesson} startedAt={l.startedAt} />}
          />
        )}
      />
      <CarouselSection
        title="Completed lessons"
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
                scorePercent={l.scorePercent}
                examId={l.examId}
              />
            )}
          />
        )}
      />
    </div>
  )
}