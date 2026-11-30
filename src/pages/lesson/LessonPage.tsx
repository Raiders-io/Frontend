import { CustomResizablePanelGroup } from "@/components/CustomResizablePanel"
import LessonDisplay from "@/components/lesson/LessonDisplay"
import FilePreviewPanel from "@/components/lesson/FilePreviewPanel"
import SnapPanel from "@/components/lesson/SnapPanel"
import { ResizableHandle } from "@/components/ui/resizable"
import { lessonService } from "@/services/lesson_service"
import { objectService } from "@/services/object_service"
import { toast } from "sonner"
import { useParams, Link } from "react-router-dom"
import { useEffect, useState } from "react"
import type { Lesson, file as FileItem } from "@/utils/types/lesson"
import { ArrowLeft, Download, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/utils/lib/shadcn"
import { changePageBack, changePageLessonEdit } from "@/utils/router/changePage"
import { useAuthStore } from "@/utils/stores/auth_store"

interface LessonPageProps {
  className?: string
}

export default function LessonPage({ className }: LessonPageProps) {
  const { author, slug } = useParams<{ author: string; slug: string }>()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [files, setFiles] = useState<FileItem[]>([])
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const currentUserId = useAuthStore((s) => s.user?.id)
  const isOwner = Boolean(lesson && currentUserId && currentUserId === lesson.authorId)

  useEffect(() => {
    if (!author || !slug) return
    const fetchLesson = async () => {
      setLoading(true)
      try {
        const data = await lessonService.getLessonByAuthorAndContent(author, slug)
        setLesson(data)
        // Attachments are a separate resource; a failure here should not hide the lesson.
        try {
          setFiles(await lessonService.getFilesByLessonId(data.lessonId))
        } catch (error) {
          console.error("Error fetching lesson files:", error)
          setFiles([])
        }
      } catch (error) {
        console.error("Error fetching lesson:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchLesson()
  }, [author, slug])

  // Attachments belong to the lesson author, so they are read through the owner's route.
  const handleFileDownload = async (file: FileItem) => {
    if (!lesson) return
    try {
      const blob = await objectService.downloadFrom(lesson.authorId, file.filename)
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = file.filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
      toast.error(`Impossible to download ${file.filename}.`)
    }
  }

  if (!loading && !lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-lg font-semibold">Lesson not found.</p>
          <Link to="/">
            <Button variant="link" className="mt-2">← Back to lessons</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex h-screen w-full flex-col bg-background", className)}>
      {/* ---------- Top bar ---------- */}
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Button
          variant="ghost"
          size="sm"
          onClick={changePageBack}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>
        <div className="h-5 w-px bg-border" />
        <h1 className="min-w-0 truncate text-sm font-semibold text-foreground">
          {loading ? "Loading…" : lesson?.title ?? "Untitled lesson"}
        </h1>
      </header>

      {/* ---------- Panels: file · lesson · exam ---------- */}
      <div className="relative flex-1 overflow-hidden">
        <CustomResizablePanelGroup>
          {lesson && previewFile && (
            <>
              <SnapPanel
                id="file"
                title={previewFile.filename}
                defaultSize="35%"
                expandKey={previewFile.filename}
                onClose={() => setPreviewFile(null)}
                actions={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleFileDownload(previewFile)}
                    aria-label={`Download ${previewFile.filename}`}
                    title="Download"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                }
              >
                <FilePreviewPanel
                  ownerId={lesson.authorId}
                  file={previewFile}
                  onDownload={handleFileDownload}
                />
              </SnapPanel>
              <ResizableHandle />
            </>
          )}

          <SnapPanel
            id="lesson"
            title="Lesson"
            defaultSize={previewFile ? "40%" : "75%"}
            actions={
              isOwner && lesson ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changePageLessonEdit(lesson.author.username, lesson.slug)}
                  className="gap-1.5"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              ) : null
            }
          >
            {loading ? (
              <LessonSkeleton />
            ) : lesson ? (
              <LessonDisplay
                lesson={lesson}
                files={files}
                onFilePreview={setPreviewFile}
                onFileDownload={handleFileDownload}
              />
            ) : (
              <EmptyState message="No lesson available." />
            )}
          </SnapPanel>

          <ResizableHandle />

          <SnapPanel id="exam" title="Exam" defaultSize="25%">
            <div className="p-6">
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6">
                <h2 className="text-lg font-semibold tracking-tight">Exam</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  This section is under development.
                </p>
              </div>
            </div>
          </SnapPanel>
        </CustomResizablePanelGroup>
      </div>
    </div>
  )
}

function LessonSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <div className="h-6 w-40 animate-pulse rounded bg-muted" />
      <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
