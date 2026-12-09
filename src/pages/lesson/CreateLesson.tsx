import LessonForm from "@/components/lesson/LessonForm"
import { lessonService } from "@/services/lesson_service"
import { changePageLessons, changePageLessonView } from "@/utils/router/changePage"
import type { CreateLessonPayload } from "@/utils/schema/lessonSchema"
import { toast } from "sonner"
import { useTranslation } from 'react-i18next'
// import FileListWidget from "@/components/FileListWidget"

/**
 * The page only owns what is specific to "creating a lesson":
 * layout + what happens on submit.
 */
export default function LessonCreationPage() {
  const { t } = useTranslation()

  const handleSubmit = async (values: CreateLessonPayload) => {
    console.log("Submitting Lesson:", values)
    const created = await lessonService.createLesson(values).catch((error) => {
      console.error("Error creating lesson:", error)
      toast.error(t('couldNotCreateLesson', 'Could not create the lesson. The title may already be used by one of your lessons.'))
      return null
    })
    if (!created) return
    toast.success(t('lessonCreatedSuccessfully', 'Lesson created successfully!'))

    // The create response only carries the id; the view route needs author + slug.
    try {
      const lesson = await lessonService.getLessonById(created.lessonId)
      changePageLessonView(lesson.author.username, lesson.slug)
    } catch (error) {
      console.error("Error fetching created lesson:", error)
      changePageLessons()
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background p-6 md:p-10">
      <div className="mx-auto w-full max-w-4xl">
        <LessonForm
          mode="create"
          onSubmit={handleSubmit}
        // renderAttachmentPicker={(p) => <FileListWidget mode="compact" {...p} />}
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
 * Lesson page (edit / read-only) - same component, different props:
 *
 * export default function LessonPage({ params }: { params: { id: string } }) {
 *   const { lesson, isLoading, canEdit } = useLesson(params.id)
 *
 *   return (
 *     <LessonForm
 *       mode="edit"
 *       initialValues={lesson}          // can arrive late, the form re-syncs
 *       loading={isLoading}
 *       readOnly={!canEdit}
 *       onSubmit={(v) => lessonService.updateLesson(params.id, v)}
 *       footerActions={<Button variant="destructive">Delete</Button>}
 *     />
 *   )
 * }
 * ------------------------------------------------------------------ */
