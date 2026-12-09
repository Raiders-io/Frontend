import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Edit,
  Trash2,
  Lock,
  Globe,
  MoreHorizontal,
  FileText,
} from "lucide-react"
import type { Lesson, file as LessonFile } from "@/utils/types/lesson"
import { changePageLessonEdit } from "@/utils/router/changePage"
import ManageFile from "@/components/lesson/ManageFile"
import { useTranslation } from 'react-i18next'

interface LessonActionsProps {
  lesson: Lesson
  onTogglePrivacy: (lessonId: string) => void
  onDelete: (lessonId: string) => void
  onFilesChange?: (lessonId: string, files: LessonFile[]) => void
}

export default function LessonActions({
  lesson,
  onTogglePrivacy,
  onDelete,
  onFilesChange,
}: LessonActionsProps) {
  const { t } = useTranslation()
  const { author, slug, lessonId } = lesson
  const [manageFilesOpen, setManageFilesOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  // The dialog sits outside the dropdown so it survives the menu closing.
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative z-10 h-8 w-8"
            aria-label={t('lessonActions', 'Lesson actions')}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem className="gap-2 cursor-pointer"
            onSelect={(e) => {
              e.stopPropagation();
              changePageLessonEdit(author.username, slug)
            }}
          >
            <Edit className="h-4 w-4" />
            {t('editLesson', 'Edit lesson')}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(e) => {
              e.stopPropagation();
              onTogglePrivacy(lessonId)
            }}
            className="gap-2 cursor-pointer"
          >
            {lesson.isPrivate ? (
              <>
                <Globe className="h-4 w-4" />
                {t('makePublic', 'Make public')}
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                {t('makePrivate', 'Make private')}
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2 cursor-pointer"
            onSelect={(e) => {
              e.stopPropagation();
              setManageFilesOpen(true)
            }}
          >
            <FileText className="h-4 w-4" />
            {t('manageFiles', 'Manage files')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(e) => {
              e.stopPropagation();
              setDeleteOpen(true)
            }}
            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            {t('deleteLesson2', 'Delete lesson')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ManageFile
        lesson={lesson}
        open={manageFilesOpen}
        onOpenChange={setManageFilesOpen}
        onFilesChange={onFilesChange}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
              <Trash2 />
            </AlertDialogMedia>
            <AlertDialogTitle className="text-wrap wrap-anywhere">
              {t('deleteLesson', 'Delete lesson?')}
            </AlertDialogTitle>
            <AlertDialogDescription>{t('thisWillPermanentlyDeleteTitleThisActionCannotBeUndone', 'This will permanently delete "{{title}}". This action cannot be undone.', { title: lesson.title })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline">{t('cancel', 'Cancel')}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => onDelete(lessonId)}
            >
              {t('delete', 'Delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
