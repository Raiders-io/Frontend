import { useEffect, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import ExamCard from "@/components/exam/ExamCard"
import BackgroundPanel from "@/components/homemade/BackgroundPanel"
import ItemGrid from "@/components/search/ItemGrid"
import Pagination from "@/components/search/Pagination"
import { Button } from "@/components/ui/button"
import { examApi } from "@/utils/lib/exam_api/requests"
import { useSearchQueryParams } from "@/utils/hooks/searchParams"
import { useAuthStore } from "@/utils/stores/auth_store"
import type { ExamSummary } from "@/utils/types/exam"
import { PATHS } from "@/utils/router/paths"
import { router } from "@/utils/router"

export default function MyExamsPage() {
  const user = useAuthStore((s) => s.user)
  const { page, limit, setPage } = useSearchQueryParams()
  const [exams, setExams] = useState<ExamSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    const fetchExams = async () => {
      setLoading(true)
      try {
        const { data } = await examApi.listExams({ page, limit, author_id: user.id, q: "" })
        if (cancelled) return
        setExams(data.data as unknown as ExamSummary[])
        setTotal(data.meta.total)
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching exams:", error)
          setExams([])
          setTotal(0)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void fetchExams()
    return () => {
      cancelled = true
    }
  }, [user?.id, page, limit])

  async function handleDelete(examId: string) {
    if (!confirm("Are you sure you want to delete this exam?")) return
    try {
      await examApi.deleteExam(examId)
      setExams((prev) => prev.filter((e) => e.id !== examId))
      setTotal((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error("Error deleting exam:", error)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  if (!user?.id) {
    return (
      <BackgroundPanel title="My Exams">
        <p className="text-muted-foreground">You need to be logged in.</p>
      </BackgroundPanel>
    )
  }

  if (loading && exams.length === 0) {
    return (
      <BackgroundPanel title="My Exams">
        <p className="text-muted-foreground">Loading your exams...</p>
      </BackgroundPanel>
    )
  }

  if (!loading && total === 0) {
    return (
      <BackgroundPanel title="My Exams">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h3 className="mt-4 text-lg font-semibold">No exams found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Create your first exam to get started.</p>
          <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={() => router.navigate(PATHS.examAuthoring)}>
            <Plus className="h-4 w-4" />
            Create Exam
          </Button>
        </div>
      </BackgroundPanel>
    )
  }

  return (
    <BackgroundPanel
      title="My Exams"
      subtitle={`${total} ${total === 1 ? "exam" : "exams"}`}
      toolbar={
        <div className="flex justify-end">
          <Button size="sm" className="gap-2" onClick={() => router.navigate(PATHS.examAuthoring)}>
            <Plus className="h-4 w-4" />
            New Exam
          </Button>
        </div>
      }
    >
      {totalPages > 1 && (
        <>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          <hr className="my-6 border-t border-border" />
        </>
      )}

      <ItemGrid
        items={exams}
        loading={loading}
        skeletonCount={limit}
        getKey={(exam) => exam.id}
        renderItem={(exam) => (
          <div className="relative">
            <ExamCard exam={exam} />
            <div className="absolute right-3 top-3 z-10">
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                aria-label={`Delete exam ${exam.title ?? "Untitled exam"}`}
                title="Delete exam"
                onClick={(e) => {
                  e.stopPropagation()
                  void handleDelete(exam.id)
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      />

      {totalPages > 1 && (
        <>
          <hr className="my-6 border-t border-border" />
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </BackgroundPanel>
  )
}
