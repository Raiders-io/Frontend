import { useEffect, useState } from "react"
import { BookOpen } from "lucide-react"
import { lessonService } from "@/services/lesson_service"
import { PATHS } from "@/utils/router/paths"
import { router } from "@/utils/router"
import { cn } from "@/utils/lib/shadcn"
import { useTranslation } from 'react-i18next'

type Props = {
  lessonId: string
  className?: string
  /** Prevent a parent clickable card from triggering its own action. */
  stopCardClick?: boolean
}

type LessonRef = { name: string; author?: string; to?: string }

function toLessonRef(raw: unknown): LessonRef | null {
  const l = raw as any
  const lesson = l?.data ?? l?.lesson ?? l
  const name = lesson?.title ?? lesson?.name
  if (!name) return null

  const author =
    lesson?.author?.username ??
    lesson?.author?.name ??
    lesson?.authorName ??
    lesson?.author_username ??
    (typeof lesson?.author === "string" ? lesson.author : undefined)
  const slug = lesson?.slug ?? lesson?.content

  if (author && slug) {
    return {
      name: String(name),
      author: String(author),
      to: PATHS.lessonView(String(author), String(slug)),
    }
  }
  // Partial: we at least know the name.
  return { name: String(name), author: author ? String(author) : undefined }
}

export function LessonRelatedLink({ lessonId, className, stopCardClick }: Props) {
  const { t } = useTranslation()
  const [lesson, setLesson] = useState<LessonRef | null>(null)

  useEffect(() => {
    let cancelled = false
    lessonService
      .getLessonById(lessonId)
      .then((raw) => {
        if (cancelled) return
        const ref = toLessonRef(raw)
        if (ref) setLesson(ref)
        else console.error("Related lesson: unexpected shape", raw)
      })
      .catch((err) => {
        console.error("Related lesson: could not load", lessonId, err)
      })
    return () => {
      cancelled = true
    }
  }, [lessonId])

  const label = lesson
    ? lesson.author
      ? t('relatedLessonNameByAuthor', 'Related lesson: {{name}} by {{author}}', { name: lesson.name, author: lesson.author })
      : t('relatedLessonName', 'Related lesson: {{name}}', { name: lesson.name })
    : t('relatedLesson', 'Related lesson')

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.stopPropagation()
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    if (lesson?.to) {
      router.navigate(lesson.to)
      return
    }
    void lessonService
      .getLessonById(lessonId)
      .then((raw) => {
        const ref = toLessonRef(raw)
        if (ref) {
          setLesson(ref)
          if (ref.to) router.navigate(ref.to)
        } else {
          console.error("Related lesson: unexpected shape", raw)
        }
      })
      .catch((err) => console.error("Related lesson: could not open", lessonId, err))
  }

  return (
    <a
      href={lesson?.to ?? "#"}
      data-no-card-click="true"
      className={cn(
        "relative z-20 inline-flex max-w-full items-center gap-1.5 text-xs font-medium text-primary underline underline-offset-4 hover:text-primary/80",
        className,
      )}
      title={label}
      onClick={onClick}
      onMouseDown={stopCardClick ? (e) => e.stopPropagation() : undefined}
    >
      <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </a>
  )
}
