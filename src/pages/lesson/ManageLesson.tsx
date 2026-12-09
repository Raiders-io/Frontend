import { useTranslation } from 'react-i18next'
import { useEffect, useState } from "react"
import { lessonService } from "@/services/lesson_service"
import type { Lesson } from "@/utils/types/lesson"
import type { file as FileItem } from "@/utils/types/lesson"
import LessonCard from "@/components/lesson/LessonCard"
import { Button } from "@/components/ui/button"
import {
  Plus,
  Lock,
  Globe,
  LayoutGrid,
  List,
} from "lucide-react"
import LessonActions from "@/components/lesson/LessonActions"
import { changePageLessonCreate } from "@/utils/router/changePage"
import SelectPanel from "@/components/search/SelectPanel"
import BackgroundPanel from "@/components/homemade/BackgroundPanel"
import type { ItemLayout } from "@/components/search/ItemGrid"
import PaginatedGrid from "@/components/search/PaginatedGrid"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"

type ViewMode = "all" | "public" | "private"

export default function MyLessonsPage() {
  const { t } = useTranslation()
  const { page, limit, setPage } = useSearchQueryParams()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [total, setTotal] = useState(0)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("all")
  const [layout, setLayout] = useState<ItemLayout>('grid')
  // Totals for each tab, fetched independently of the active tab and page.
  const [counts, setCounts] = useState({ all: 0, public: 0, private: 0 })
  // Bumped after a change (privacy toggle, delete) to refetch the list and the counts.
  const [reloadKey, setReloadKey] = useState(0)

  // "all" sends no visibility filter; public/private are filtered by the server before pagination.
  const visibility = viewMode === "all" ? undefined : viewMode

  // Switching tab restarts pagination on the new tab's first page.
  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode)
    setPage(1)
  }

  // One-item requests: only meta.total is used, so each count is exact and cheap.
  useEffect(() => {
    let cancelled = false
    const fetchCounts = async () => {
      try {
        const [all, pub, priv] = await Promise.all([
          lessonService.getAllLessons({ page: 1, limit: 1 }),
          lessonService.getAllLessons({ page: 1, limit: 1, visibility: "public" }),
          lessonService.getAllLessons({ page: 1, limit: 1, visibility: "private" }),
        ])
        if (cancelled) return
        setCounts({
          all: all?.meta?.total ?? 0,
          public: pub?.meta?.total ?? 0,
          private: priv?.meta?.total ?? 0,
        })
      } catch (error) {
        if (!cancelled) console.error("Error fetching lesson counts:", error)
      }
    }
    fetchCounts()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    let cancelled = false
    const fetchData = async () => {
      setLoading(true)
      try {
        const response = await lessonService.getAllLessons({ page, limit, visibility })
        if (cancelled) return
        setLessons(Array.isArray(response?.data) ? response.data : [])
        setTotal(response?.meta?.total ?? 0)
        setLastPage(response?.meta?.lastPage ?? 1)
      } catch (error) {
        if (!cancelled) console.error("Error fetching data:", error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchData()
    return () => {
      cancelled = true
    }
  }, [page, limit, visibility, reloadKey])

  const handleTogglePrivacy = async (lessonId: string) => {
    try {
      const lesson = lessons.find(
        (l) => l.lessonId === lessonId
      )
      if (!lesson) return

      await lessonService.updateLessonById(lessonId, {
        privacy: !lesson.isPrivate,
      })
      // The lesson may now belong to the other tab, so reload rather than patch locally.
      setReloadKey((k) => k + 1)
    } catch (error) {
      console.error("Error toggling privacy:", error)
    }
  }

  const handleFilesChange = (lessonId: string, nextFiles: FileItem[]) => {
    setLessons((prev) =>
      prev.map((l) => (l.lessonId === lessonId ? { ...l, files: nextFiles } : l))
    )
  }

  const PanelRender = (option: string) => {
    switch (option) {
      case "all":
        return (
          <>
            <LayoutGrid className="h-3.5 w-3.5" />{t('allAll', 'All ({{all}})', { all: counts.all })}</>
        )
      case "public":
        return (
          <>
            <Globe className="h-3.5 w-3.5" />{t('publicPublic', 'Public ({{public}})', { public: counts.public })}</>
        )
      case "private":
        return (
          <>
            <Lock className="h-3.5 w-3.5" />{t('privatePrivate', 'Private ({{private}})', { private: counts.private })}</>
        )
    }
  }

  const handleDelete = async (lessonId: string) => {
    try {
      await lessonService.deleteLessonById(lessonId)
      setReloadKey((k) => k + 1)
    } catch (error) {
      console.error("Error deleting lesson:", error)
    }
  }

  if (loading && lessons.length === 0) {
    return (
      <BackgroundPanel title={t('myLessons', 'My Lessons')}>
        <p className="text-muted-foreground">{t('loadingYourLessons', 'Loading your lessons...')}</p>
      </BackgroundPanel>
    )
  }

  // Only the "all" tab decides the page-level empty state; an empty public/private tab stays inside the panel.
  if (!loading && total === 0 && viewMode === "all") {
    return (
      <BackgroundPanel>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-4">
            <LayoutGrid className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">{t('noLessonsFound', 'No lessons found')}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('createYourFirstLessonToGetStarted', 'Create your first lesson to get started.')}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 gap-2"
            onClick={changePageLessonCreate}>
            <Plus className="h-4 w-4" />
            {t('createLesson', 'Create Lesson')}
          </Button>
        </div>
      </BackgroundPanel>
    )
  }

  return (
    <BackgroundPanel
      title={t('myLessons', 'My Lessons')}
      subtitle={t('allVal', '{{all}} {{val}}', { all: counts.all, val: counts.all === 1 ? "lesson" : "lessons" })}
      controls={
        <div className="flex flex-wrap items-center - gap-2">
          <SelectPanel
            options={["all", "public", "private"]}
            viewMode={viewMode}
            setViewMode={changeViewMode}
            render={PanelRender}
          />
          <SelectPanel
            options={['grid', 'list']}
            viewMode={layout}
            setViewMode={setLayout}
            render={(mode) =>
              mode === 'grid' ? (
                <LayoutGrid className="h-4 w-4" />)
                : (<List className="h-4 w-4" />
                )
            }
          />
        </div>
      }
      toolbar={
        <div className="flex justify-end">
          <Button size="sm" className="gap-2" onClick={changePageLessonCreate}>
            <Plus className="h-4 w-4" />
            {t('newLesson', 'New Lesson')}
          </Button>
        </div>
      }
    >
      {/* Content */}
      <PaginatedGrid
        items={lessons.map((lesson) => ({ kind: "lesson", data: lesson }))}
        loading={loading}
        limit={limit}
        currentPage={page}
        totalPages={lastPage}
        onPageChange={setPage}
        layout={layout}
        getKey={(item) => item.data.lessonId}
        renderItem={(item) =>
          <LessonCard
            lesson={item.data}
            variant={layout === 'grid' ? 'default' : 'preview'}
            actions={
              <LessonActions
                lesson={item.data}
                onTogglePrivacy={handleTogglePrivacy}
                onDelete={handleDelete}
                onFilesChange={handleFilesChange}
              />
            }
          />
        }
      />
    </BackgroundPanel>
  )
}

/* ---------------------------------------------------------------------------
 * Also update the two early returns above it in the component:
 *
 * Loading:
 *   if (loading) {
 *     return (
 *       <BackgroundPanel title="My Lessons">
 *         <p className="py-20 text-center text-muted-foreground">
 *           Loading your lessons...
 *         </p>
 *       </BackgroundPanel>
 *     )
 *   }
 *
 * Empty (`lessons.length === 0`): delete this early return entirely. The
 * inner empty state above already handles it, inside the panel.
 *
 * Import at the top:
 *   import BackgroundPanel from "@/components/search/BackgroundPanel"
 *   (adjust the path to wherever you placed the file)
 * ------------------------------------------------------------------------- */
