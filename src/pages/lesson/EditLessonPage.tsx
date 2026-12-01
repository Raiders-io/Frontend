import LessonForm from "@/components/lesson/LessonForm";
import ManageFile from "@/components/lesson/ManageFile";
import { DeleteButton } from "@/components/DeleteButton";
import { Button } from "@/components/ui/button";
import { LessonToSchema, type UpdateLessonPayload } from "@/utils/schema/lessonSchema";
import { lessonService } from "@/services/lesson_service";
import type { Lesson } from "@/utils/types/lesson";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { changePageLessons, changePageLessonView } from "@/utils/router/changePage";

export default function EditLessonPage() {
  const { author, slug } = useParams<{ author: string; slug: string }>()
  const [lesson, setLesson] = useState<Lesson>()
  const [loading, setLoading] = useState<boolean>(false)
  const [manageFilesOpen, setManageFilesOpen] = useState(false)

  // Memoized so opening the file dialog does not reset unsaved form edits.
  const initialValues = useMemo(
    () => (lesson ? LessonToSchema(lesson) : undefined),
    [lesson]
  )

  useEffect(() => {
    const fetcher = async () => {
      setLoading(true)

      try {
        if (!author || !slug)
          throw Error("Missing require routes params")
        const item = await lessonService.getLessonByAuthorAndContent(author, slug)
        setLesson(item)
      } catch (error) {
        setLesson(undefined)
        toast.error(error instanceof Error)
      } finally {
        setLoading(false)
      }
    }

    fetcher()
  }, [author, slug])

  const handleSubmit = async (values: UpdateLessonPayload) => {
    console.log("Submitting Lesson:", values)
    try {
      if (!lesson)
        throw Error("Lesson not found")
      await lessonService.updateLessonById(lesson.lessonId, values)
      toast.success("Lesson updated successfully!")
      changePageLessonView(author ?? '', slug ?? '')
    } catch (error) {
      console.error("Error creating lesson:", error)
    }
  }

  const handleDelete = async () => {
    if (!lesson) return
    try {
      await lessonService.deleteLessonById(lesson.lessonId)
      toast.success("Lesson deleted.")
      changePageLessons()
    } catch (error) {
      console.error("Error deleting lesson:", error)
      toast.error("Impossible to delete this lesson.")
    }
  }

  return (
    <>
      {loading
        ? <div className="flex">
          <h2 className="text-lg font-bold">Loading...</h2>
          <Spinner className="gap-2" />
        </div>
        : lesson ?
          (
            <div className="flex min-h-screen w-full flex-col bg-background p-6 md:p-10">
              <div className="mx-auto w-full max-w-4xl">
                <LessonForm
                  mode="edit"
                  loading={loading}
                  onSubmit={handleSubmit}
                  initialValues={initialValues}
                  footerActions={
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2"
                        onClick={() => setManageFilesOpen(true)}
                      >
                        <FileText className="h-4 w-4" />
                        Manage files
                      </Button>
                      <DeleteButton
                        title="Delete lesson?"
                        description="This lesson will be permanently deleted. This action cannot be undone."
                        action={handleDelete}
                      >
                        <Button type="button" variant="destructive">
                          Delete lesson
                        </Button>
                      </DeleteButton>
                    </div>
                  }
                />
                <ManageFile
                  lesson={lesson}
                  open={manageFilesOpen}
                  onOpenChange={setManageFilesOpen}
                />
              </div>
            </div>
          )
          : <h2 className="text-lg font-bold" >Failed to load lesson</h2>
      }
    </>
  )
}
