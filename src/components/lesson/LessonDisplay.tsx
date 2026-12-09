import { useTranslation } from 'react-i18next'
import type { file as FileItem } from "@/utils/types/lesson"
import type { Lesson } from "@/utils/types/lesson"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Lock,
  Globe,
  Download,
  Eye,
  Calendar,
  Paperclip,
  ArrowLeft,
} from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/utils/lib/shadcn"
import { MarkdownContent } from "@/components/MarkdownContent"
import { UserAvatar } from "@/components/user/UserAvatar"
import { LessonSubscribeButton } from "../user/LessonSubscribeButton"

interface LessonDisplayProps {
  lesson: Lesson
  files?: FileItem[]
  onFileDownload?: (file: FileItem) => void
  onFilePreview?: (file: FileItem) => void
  onBack?: () => void
}

// Shared surface — same language as LessonCard so the page feels cohesive.
const sectionCard =
  "rounded-xl border border-border bg-card shadow-sm transition-colors"

const formatDate = (value: string | Date | undefined) => {
  if (!value) return null
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
      new Date(value)
    )
  } catch {
    return null
  }
}

export default function LessonDisplay({
  lesson,
  files,
  onFileDownload,
  onFilePreview,
  onBack,
}: LessonDisplayProps) {
  const { t } = useTranslation()
  const createdLabel = formatDate(lesson.createdAt)
  const updatedLabel = formatDate(lesson.updatedAt)
  const mergedFiles = files ?? lesson.files ?? []

  return (
    <article className="mx-auto w-full max-w-4xl px-6 py-10">
      {/* ---------- Header ---------- */}
      <header className="space-y-4">
        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('backToLesson', 'Back to lesson')}
          </Button>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={lesson.isPrivate ? "secondary" : "default"}
            className="gap-1.5"
          >
            {lesson.isPrivate ? (
              <>
                <Lock className="h-3 w-3" />
                {t('private', 'Private')}
              </>
            ) : (
              <>
                <Globe className="h-3 w-3" />
                {t('public', 'Public')}
              </>
            )}
          </Badge>
          {lesson.tags.slice(0, 4).map((tag) => (
            <Badge key={tag.id} variant="outline" className="text-[0.7rem]">
              {tag.name}
            </Badge>
          ))}
          {lesson.tags.length > 4 && (
            <Badge variant="outline" className="text-[0.7rem]">
              +{lesson.tags.length - 4}
            </Badge>
          )}
        </div>

        <div className="flex items-start justify-between gap-4">
          <h1 className="min-w-0 text-4xl font-bold tracking-tight text-foreground">
            {lesson.title}
          </h1>
          <LessonSubscribeButton
            lessonId={lesson.lessonId}
            authorId={lesson.authorId}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {lesson.author?.username && (
            <div className="flex items-center gap-1.5">
              <UserAvatar
                user={{
                  id: lesson.author.id,
                  username: lesson.author.username,
                  firstname: null,
                  lastname: null,
                  avatarUpdatedAt: null,
                }}
                className="h-6 w-6"
                fallbackClassName="text-xs"
              />
              <Link
                to={`/users/${lesson.author.username}/`}
                className="font-semibold text-foreground underline-offset-2 hover:underline"
              >
                {lesson.author.username}
              </Link>
            </div>
          )}
          {createdLabel && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>{t('createdCreatedlabel', 'Created {{createdLabel}}', { createdLabel })}</span>
            </div>
          )}
          {updatedLabel && updatedLabel !== createdLabel && (
            <div className="flex items-center gap-1.5">
              <span>{t('updatedUpdatedlabel', 'Updated {{updatedLabel}}', { updatedLabel })}</span>
            </div>
          )}
        </div>
      </header>

      {/* ---------- Description ---------- */}
      <section className={cn("mt-8 p-6", sectionCard)}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {t('description', 'Description')}
        </h2>
        {lesson.description?.trim() ? (
          <div className="mt-3 max-h-96 overflow-y-auto pr-2">
            <MarkdownContent content={lesson.description} />
          </div>
        ) : (
          <p className="mt-3 text-sm italic text-muted-foreground">
            {t('noDescriptionProvided', 'No description provided.')}
          </p>
        )}
      </section>

      {/* ---------- Tags ---------- */}
      {lesson.tags.length > 0 && (
        <section className={cn("mt-6 p-6", sectionCard)}>
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t('tags', 'Tags')}
            </h2>
            <span className="text-xs text-muted-foreground/70">
              {lesson.tags.length} {t('tagCount', { count: lesson.tags.length, defaultValue_one: 'tag', defaultValue_other: 'tags' })}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {lesson.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="cursor-pointer text-[0.75rem] transition-colors hover:bg-secondary/70"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Files (inline) ---------- */}
      <section className={cn("mt-6 p-6", sectionCard)}>
        <div className="flex items-baseline justify-between">
          <div className="flex items-center gap-2">
            <Paperclip className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t('attachments', 'Attachments')}
            </h2>
          </div>
          <span className="text-xs text-muted-foreground/70">
            {mergedFiles.length} {t('fileCount', { count: mergedFiles.length, defaultValue_one: 'file', defaultValue_other: 'files' })}
          </span>
        </div>

        {mergedFiles.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {mergedFiles.map((file, index) => (
              <li key={index}>
                <FileCard
                  file={file}
                  onPreview={onFilePreview}
                  onDownload={onFileDownload}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm italic text-muted-foreground">
            {t('noFilesAttachedToThisLesson', 'No files attached to this lesson.')}
          </p>
        )}
      </section>
    </article>
  )
}

/* ---------- File card ---------- */
function FileCard({
  file,
  onPreview,
  onDownload,
}: {
  file: FileItem
  onPreview?: (file: FileItem) => void
  onDownload?: (file: FileItem) => void
}) {
  const { t } = useTranslation()
  const ext = file.filename.split(".").pop()?.toUpperCase() ?? "FILE"
  return (
    <div className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/40">
      <button
        type="button"
        onClick={() => onPreview?.(file)}
        disabled={!onPreview}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-default"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
          {ext.slice(0, 4)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground">{file.filename}</p>
          <p className="text-xs text-muted-foreground">
            {onPreview ? t('clickToPreview', 'Click to preview') : t('attachedFile', 'Attached file')}
          </p>
        </div>
      </button>
      <div className="flex shrink-0 items-center gap-1">
        {onPreview && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onPreview(file)}
            aria-label={t('previewFilename', 'Preview {{filename}}', { filename: file.filename })}
            title={t('preview', 'Preview')}
            className="text-muted-foreground hover:text-foreground"
          >
            <Eye className="h-4 w-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onDownload?.(file)}
          disabled={!onDownload}
          aria-label={t('downloadFilename', 'Download {{filename}}', { filename: file.filename })}
          title={t('download', 'Download')}
          className="text-muted-foreground hover:text-foreground"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
