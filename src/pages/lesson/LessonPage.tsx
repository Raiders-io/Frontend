import { CustomResizablePanelGroup } from "@/components/CustomResizablePanel"
import LessonDisplay from "@/components/lesson/LessonDisplay"
import FilePreviewPanel from "@/components/lesson/FilePreviewPanel"
import SnapPanel, { RAIL_SIZE } from "@/components/lesson/SnapPanel"
import { ResizableHandle } from "@/components/ui/resizable"
import { lessonService } from "@/services/lesson_service"
import { objectService } from "@/services/object_service"
import { toast } from "sonner"
import { useParams, Link, useLocation } from "react-router-dom"
import { useEffect, useLayoutEffect, useState } from "react"
import {
  usePanelCallbackRef,
  useGroupCallbackRef,
  type GroupImperativeHandle,
  type PanelImperativeHandle,
} from "react-resizable-panels"
import type { Lesson, file as FileItem } from "@/utils/types/lesson"
import { ArrowLeft, Download, Edit, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/utils/lib/shadcn"
import {
  changePageBack,
  changePageLessonEdit,
  changePageLoginRedirect,
} from "@/utils/router/changePage"
import { PATHS } from "@/utils/router/paths"
import { useAuthStore } from "@/utils/stores/auth_store"
import { LessonRelatedExams } from "@/components/exam/LessonRelatedExams"

interface LessonPageProps {
  className?: string
}

const PANEL_IDS = ["file", "lesson", "exam"] as const
type PanelId = (typeof PANEL_IDS)[number]
const DEFAULT_OPEN_SIZE: Record<PanelId, number> = {
  file: 35,
  lesson: 40,
  exam: 25,
}

// The library lays sizes out to 3 decimals; values at that precision survive its rounding unchanged.
const round3 = (n: number) => Math.round(n * 1000) / 1000

export default function LessonPage({ className }: LessonPageProps) {
  const { author, slug } = useParams<{ author: string; slug: string }>()
  const location = useLocation()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [files, setFiles] = useState<FileItem[]>([])
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  // Viewing lesson files requires an account: object-service answers 401
  // ("Missing token") otherwise, and this dialog is how the user is told.
  const [authRequired, setAuthRequired] = useState<boolean>(false)
  // Which snap panels are on their rail. Snapping by drag is reported back through onCollapsedChange.
  // The exam section starts closed.
  const [collapsed, setCollapsed] = useState<Record<PanelId, boolean>>({
    file: false,
    lesson: false,
    exam: true,
  })
  // Open size of each panel, remembered so a shown panel comes back at its previous size.
  const [openSizes, setOpenSizes] =
    useState<Record<PanelId, number>>(DEFAULT_OPEN_SIZE)
  const [group, setGroup] = useGroupCallbackRef()
  // Panel handles, so hiding goes through the library's own collapse.
  const [filePanel, setFilePanel] = usePanelCallbackRef()
  const [lessonPanel, setLessonPanel] = usePanelCallbackRef()
  const [examPanel, setExamPanel] = usePanelCallbackRef()
  const panels: Record<PanelId, PanelImperativeHandle | null> = {
    file: filePanel,
    lesson: lessonPanel,
    exam: examPanel,
  }
  const panelSetters: Record<
    PanelId,
    (handle: PanelImperativeHandle | null) => void
  > = {
    file: setFilePanel,
    lesson: setLessonPanel,
    exam: setExamPanel,
  }
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const currentUserId = useAuthStore((s) => s.user?.id)
  const isOwner = Boolean(
    lesson && currentUserId && currentUserId === lesson.authorId,
  )

  useEffect(() => {
    if (!author || !slug) return
    const fetchLesson = async () => {
      setLoading(true)
      try {
        const data = await lessonService.getLessonByAuthorAndContent(
          author,
          slug,
        )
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
      const blob = await objectService.downloadFrom(
        lesson.authorId,
        file.filename,
      )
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
      if (isAxiosError(error) && error.response?.status === 401) {
        setAuthRequired(true)
        return
      }
      toast.error(`Impossible to download ${file.filename}.`)
    }
  }

  const syncCollapsed = (id: PanelId, value: boolean) =>
    setCollapsed((prev) =>
      prev[id] === value ? prev : { ...prev, [id]: value },
    )

  const showFile = Boolean(lesson && previewFile)
  const visible = PANEL_IDS.filter((id) => id !== "file" || showFile)
  // Hiding the last open panel is refused: nothing would be left to take the space.
  const canCollapse = visible.filter((id) => !collapsed[id]).length > 1

  // Number of panels the library currently lays out. It changes a tick after the file
  // panel mounts or unmounts, so it tells the effect below when to run again.
  const [panelCount, setPanelCount] = useState<number | null>(null)

  // Mounting or unmounting the file panel changes the group's panel composition, and the
  // library then rebuilds the layout from its own defaults and remembered sizes — which
  // re-opens panels sitting on their rail. After each composition change, lay the group
  // out again: rails go back to their exact collapsed size and the open panels share the
  // rest, with the file panel taking its remembered open size first. This also folds the
  // exam panel onto its rail on first mount, since the library mounts every panel open.
  const composition = visible.join(",")
  useLayoutEffect(() => {
    if (!group || !container) return
    // The library still lays out the previous panel set; wait for it to catch up.
    if (Object.keys(group.getLayout()).length !== visible.length) return
    const rails = visible.filter((p) => collapsed[p])
    let railPct: number | undefined
    if (rails.length > 0) {
      // Collapse through the library so the kept rail size is the exact one dragging
      // recognises, rather than one recomputed from the container width.
      rails.forEach((p) => panels[p]?.collapse())
      railPct =
        group.getLayout()[rails[0]] ?? (RAIL_SIZE / container.clientWidth) * 100
    }
    const open = visible.filter((p) => !collapsed[p])
    const rest = open.filter((p) => p !== "file")
    const restTotal =
      100 -
      rails.length * (railPct ?? 0) -
      (open.includes("file") ? openSizes.file : 0)
    const restWeight = rest.reduce((sum, p) => sum + openSizes[p], 0)
    // Compute each panel's next size first, then lay them out in DOM order. The library
    // maps Object.values(layout) onto panel indices by position, so the layout keys must
    // stay in the same order as the rendered panels — otherwise a drag on one separator
    // resizes the wrong pair.
    const sizes: Record<string, number> = {}
    rails.forEach((p) => {
      sizes[p] = railPct ?? 0
    })
    if (open.includes("file")) sizes.file = round3(openSizes.file)
    let restUsed = 0
    rest.forEach((p, i) => {
      if (i === rest.length - 1) {
        sizes[p] = round3(restTotal - restUsed)
      } else {
        sizes[p] = round3(
          restWeight > 0
            ? (restTotal * openSizes[p]) / restWeight
            : restTotal / rest.length,
        )
        restUsed += sizes[p]
      }
    })
    const next: Record<string, number> = {}
    for (const p of visible) next[p] = sizes[p]
    group.setLayout(next)
    // Only composition changes re-run this: reacting to collapsed or openSizes changes
    // would discard drag resizes by resetting every open panel to its remembered size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composition, group, container, panelCount])

  // The library's own collapse hands the freed space to a neighbour it picks, which can be
  // a panel already on its rail, so the two swap places. Lay the group out by hand instead:
  // rails keep their size and the open panels share the rest.
  // Called from event handlers only, with the group and container width read there.
  const setPanelCollapsed = (
    id: PanelId,
    value: boolean,
    group: GroupImperativeHandle | null,
    width: number | undefined,
  ) => {
    if (!group || !width) return

    // Read before any change: open sizes and weights come from here.
    const layout = group.getLayout()
    let rail: number | undefined
    if (value) {
      // Collapse through the library so the panel gets its exact collapsed size. Its own
      // isCollapsed() and expand() (used by dragging) only recognise that exact size.
      panels[id]?.collapse()
      rail = group.getLayout()[id]
    } else {
      // Rails keep their size: read it back from a panel already on its rail.
      rail = layout[visible.find((p) => collapsed[p]) ?? ""]
    }
    const railPct = round3(rail ?? (RAIL_SIZE / width) * 100)
    const isRail = (p: PanelId) => (p === id ? value : collapsed[p])
    const rails = visible.filter(isRail)
    const open = visible.filter((p) => !isRail(p))
    const freeTotal = 100 - rails.length * railPct

    // Showing a panel gives it back the size it had; the other open panels keep their ratio.
    const weight = (p: PanelId) =>
      p === id && !value ? openSizes[p] : (layout[p] ?? 0)
    const weightSum = open.reduce((sum, p) => sum + weight(p), 0)

    // Compute each panel's next size first, then lay them out in DOM order. The library maps
    // Object.values(layout) onto panel indices by position, so the layout keys must stay in the
    // same order as the rendered panels — otherwise a drag on one separator resizes the wrong pair.
    const sizes: Record<string, number> = {}
    rails.forEach((p) => {
      sizes[p] = railPct
    })
    // Open sizes are rounded to 3 decimals and the last one takes the remainder. Otherwise the
    // library rescales every panel, rails included, and a rail stops matching its collapsed size.
    let openTotal = 0
    open.forEach((p, i) => {
      if (i === open.length - 1) {
        sizes[p] = round3(100 - rails.length * railPct - openTotal)
      } else {
        sizes[p] = round3(
          weightSum > 0
            ? (freeTotal * weight(p)) / weightSum
            : freeTotal / open.length,
        )
        openTotal += sizes[p]
      }
    })

    const next: Record<string, number> = {}
    for (const p of visible) next[p] = sizes[p]

    if (value)
      setOpenSizes((prev) => ({ ...prev, [id]: layout[id] ?? prev[id] }))
    group.setLayout(next)
    syncCollapsed(id, value)
  }

  const panelProps = (id: PanelId) => ({
    collapsed: collapsed[id],
    canCollapse,
    panelRef: panelSetters[id],
    onHide: () => setPanelCollapsed(id, true, group, container?.clientWidth),
    onShow: () => setPanelCollapsed(id, false, group, container?.clientWidth),
    onCollapsedChange: (value: boolean) => {
      // A drag-snap is the library's own collapse; its rail size stays in the layout and
      // is read back from there whenever the group is laid out again.
      syncCollapsed(id, value)
    },
  })

  // A newly picked file opens its panel if the user had hidden it.
  const openFile = (file: FileItem) => {
    setPreviewFile(file)
    if (collapsed.file)
      setPanelCollapsed("file", false, group, container?.clientWidth)
  }

  if (!loading && !lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-lg font-semibold">Lesson not found.</p>
          <Link to="/">
            <Button variant="link" className="mt-2">
              ← Back to lessons
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn("flex h-screen w-full flex-col bg-background", className)}
    >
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
          {loading ? "Loading…" : (lesson?.title ?? "Untitled lesson")}
        </h1>
      </header>

      {/* ---------- Panels: file · lesson · exam ---------- */}
      <div ref={setContainer} className="relative flex-1 overflow-hidden">
        <CustomResizablePanelGroup
          groupRef={setGroup}
          onLayoutChange={(layout) => {
            const count = Object.keys(layout).length
            setPanelCount((prev) => (prev === count ? prev : count))
          }}
        >
          {lesson && previewFile && (
            <>
              <SnapPanel
                id="file"
                title={previewFile.filename}
                defaultSize="35%"
                {...panelProps("file")}
                actions={
                  <>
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
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setPreviewFile(null)}
                      aria-label="Close file"
                      title="Close file"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                }
              >
                <FilePreviewPanel
                  ownerId={lesson.authorId}
                  file={previewFile}
                  onDownload={handleFileDownload}
                  onAuthRequired={() => setAuthRequired(true)}
                />
              </SnapPanel>
              <ResizableHandle withHandle handleClassName="h-30 w-2" />
            </>
          )}

          <SnapPanel
            id="lesson"
            title="Lesson"
            defaultSize={previewFile ? "40%" : "75%"}
            {...panelProps("lesson")}
            actions={
              isOwner && lesson ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    changePageLessonEdit(lesson.author.username, lesson.slug)
                  }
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
                onFilePreview={openFile}
                onFileDownload={handleFileDownload}
              />
            ) : (
              <EmptyState message="No lesson available." />
            )}
          </SnapPanel>

          <ResizableHandle withHandle handleClassName="h-30 w-2" />

          <SnapPanel
            id="exam"
            title="Exam"
            defaultSize="25%"
            {...panelProps("exam")}
          >
            <div className="h-full overflow-y-auto p-6">
              {lesson ? (
                <LessonRelatedExams lessonUuid={lesson.lessonId} />
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6">
                  <h2 className="text-lg font-semibold tracking-tight">Exam</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Load a lesson to see related exams.
                  </p>
                </div>
              )}
            </div>
          </SnapPanel>
        </CustomResizablePanelGroup>
      </div>

      {/* ---------- Auth required: viewing files needs an account ---------- */}
      <AlertDialog open={authRequired} onOpenChange={setAuthRequired}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Account required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to be logged in to view files.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                changePageLoginRedirect(
                  lesson
                    ? PATHS.lessonView(lesson.author.username, lesson.slug)
                    : location.pathname,
                )
              }
            >
              Log in
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
