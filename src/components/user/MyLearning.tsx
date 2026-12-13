import { useState, type ReactNode } from "react"
import {
  CalendarCheck,
  CalendarClock,
  FileText,
  Loader2,
  Trophy,
} from "lucide-react"
import { toast } from "sonner"
import {
  useCompletedLessons,
  useOngoingLessons,
} from "@/services/user/user_queries"
import { useLesson } from "@/services/lesson_service"
import { useExam } from "@/services/exam_service"
import { examApi } from "@/utils/lib/exam_api/requests"
import {
  changePageLessonView,
  changePageExamPaper,
} from "@/utils/router/changePage"
import { cn } from "@/utils/lib/shadcn"
import { CarouselSection } from "@/components/user/CarrouselSection"
import { StatBadge, getStatTier } from "@/components/user/ProfileStats"
import LessonCard from "@/components/lesson/LessonCard"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "../../pages/user/utils"

type LessonData = NonNullable<ReturnType<typeof useLesson>["data"]>

function normalizeScore(score: number) {
  return Math.min(100, Math.max(0, Math.round(score)))
}

function getFrameClass(score: number | null) {
  if (score == null) return "border-border bg-muted/30"
  const { tier } = getStatTier("examScore", score)
  if (tier === 9)
    return "border-fuchsia-400/50 bg-gradient-to-r from-fuchsia-500/10 via-amber-400/10 to-sky-400/10"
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
  const { tier, name } = getStatTier("examScore", score)

  return (
    <div className="flex shrink-0 items-center gap-1" title={name}>
      <StatBadge statKey="examScore" tier={tier} size="sm" />
      <span className="text-xs leading-none font-semibold tabular-nums">
        {score}%
      </span>
    </div>
  )
}

function CompletedActions({
  completedAt,
  scorePercent,
  examId,
}: {
  completedAt: string
  scorePercent?: number | null
  examId: string
}) {
  const { data: exam, isLoading } = useExam(examId)
  const [isStarting, setIsStarting] = useState(false)

  const examTitle = exam?.title ?? (isLoading ? "…" : "Exam")
  // Normalized once so the frame and the medal always agree on the tier
  const score = scorePercent == null ? null : normalizeScore(scorePercent)

  async function openPaper() {
    setIsStarting(true)
    try {
      const { data } = await examApi.startPaper(examId)
      changePageExamPaper(data.id)
    } catch {
      toast.error("Couldn't launch exam paper")
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <div
      className={cn(
        "flex w-full min-w-0 items-center gap-2 rounded-md border px-2 py-1",
        getFrameClass(score),
      )}
    >
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-xs leading-tight font-medium"
          title={examTitle}
        >
          {examTitle}
        </p>
        <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[10px] leading-none">
          <CalendarCheck className="size-3 shrink-0" />
          {formatDate(completedAt)}
        </p>
      </div>

      {score != null ? (
        <ScoreMedal score={score} />
      ) : (
        <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
          <Trophy className="size-3.5" />
          No score
        </span>
      )}

      <Button
        size="sm"
        variant="outline"
        className="h-7 shrink-0 gap-1 px-2 text-xs"
        disabled={isStarting}
        onClick={openPaper}
      >
        {isStarting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <FileText className="size-3.5" />
        )}
        Paper
      </Button>
    </div>
  )
}

function OngoingActions({
  lesson,
  startedAt,
}: {
  lesson: LessonData
  startedAt: string
}) {
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <Badge variant="secondary" className="gap-1 font-normal">
        <CalendarClock className="size-3" />
        Started {formatDate(startedAt)}
      </Badge>
      <Button
        size="sm"
        className="h-7 text-xs"
        onClick={() =>
          changePageLessonView(lesson.author.username, lesson.slug)
        }
      >
        Continue
      </Button>
    </div>
  )
}

export function MyLearning() {
  const ongoing = useOngoingLessons()
  const completed = useCompletedLessons()

  return (
    <div className="space-y-6">
      <CarouselSection
        title="Ongoing lessons"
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
        title="Completed lessons"
        query={completed}
        getKey={(l) => l.id}
        emptyText="No completed lessons at the moment."
        errorText="Failed to load lessons."
        renderItem={(l) => (
          <LessonCardById
            lessonId={l.lessonId}
            renderActions={() => (
              <CompletedActions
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
