import { GripVertical, ListChecks } from "lucide-react"
import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { DeleteQuestion } from "@/components/exam/DeleteQuestion"
import { DisplayQuestion } from "@/components/exam/DisplayQuestion"
import { InitExam } from "@/components/exam/InitExam"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CreateQuestion } from "@/pages/exam/Question"
import { lessonService } from "@/services/lesson_service"
import { examApi } from "@/utils/lib/exam_api/requests"
import type { Question } from "@/utils/types/exam"
import { toast } from "sonner"
import { useTranslation } from 'react-i18next'

export default function ExamAuthoring() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const lessonRelatedId = searchParams.get("lesson_related_id")
  const [lessonTitle, setLessonTitle] = useState<string | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [title, setTitle] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [description, setDescription] = useState("")
  const [message, setMessage] = useState("")
  const [draggedQuestionIndex, setDraggedQuestionIndex] = useState<
    number | null
  >(null)

  useEffect(() => {
    if (!lessonRelatedId) return
    lessonService.getLessonById(lessonRelatedId)
      .then((lesson) => setLessonTitle(lesson.title))
      .catch(() => setLessonTitle(null))
  }, [lessonRelatedId])

  function handleAddTag() {
    const tag = tagInput.trim()
    if (
      !tag ||
      tags.some(
        (currentTag) =>
          currentTag.toLocaleLowerCase() === tag.toLocaleLowerCase(),
      )
    )
      return
    setTags((currentTags) => [...currentTags, tag])
    setTagInput("")
  }

  async function handleAddQuestion(question: Question): Promise<boolean> {
    const draftQuestion: Question = {
      ...question,
      id: t('draftvalval2', 'draft-{{val}}-{{val2}}', { val: Date.now(), val2: Math.random().toString(16).slice(2) }),
      pos: questions.length + 1,
    }
    setQuestions((previousQuestions) => [...previousQuestions, draftQuestion])
    setMessage("Question added to draft.")
    return true
  }

  async function handleRemoveQuestion(question: Question) {
    setQuestions((previousQuestions) =>
      previousQuestions
        .filter((currentQuestion) => currentQuestion.id !== question.id)
        .map((currentQuestion, index) => ({
          ...currentQuestion,
          pos: index + 1,
        })),
    )
    setMessage("Question removed from draft.")
  }

  function handleDropQuestion(targetIndex: number) {
    setQuestions((previousQuestions) => {
      if (draggedQuestionIndex === null || draggedQuestionIndex === targetIndex)
        return previousQuestions

      const reorderedQuestions = [...previousQuestions]
      const [movedQuestion] = reorderedQuestions.splice(draggedQuestionIndex, 1)
      reorderedQuestions.splice(targetIndex, 0, movedQuestion)
      return reorderedQuestions.map((question, questionIndex) => ({
        ...question,
        pos: questionIndex + 1,
      }))
    })
    setDraggedQuestionIndex(null)
  }





  async function handleCreateExam(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || questions.length === 0) return

    const createdQuestions: {
      id: string
      position: number
      points: number
    }[] = []

    async function cleanupCreatedQuestions() {
      await Promise.all(
        createdQuestions.map((q) =>
          examApi.deleteQuestion(q.id).catch(() => undefined),
        ),
      )
    }

    try {
      const failures: { pos: number; title: string; reason: string }[] = []

      for (const [index, question] of questions.entries()) {
        try {
          const { data } = await examApi.createQuestion({
            title: question.title,
            questionType:
              question.type === "multiple_choice"
                ? "MCQ"
                : question.type === "written_answer"
                  ? "TEXT"
                  : "C_FUNCTION",
            goodAnswers:
              question.type === "multiple_choice"
                ? (question.choices
                  ?.filter((choice) => choice.isCorrect)
                  .map((choice) => choice.text) ?? [])
                : question.type === "written_answer"
                  ? (question.answers ?? [])
                  : [],
            badAnswers:
              question.type === "multiple_choice"
                ? (question.choices
                  ?.filter((choice) => !choice.isCorrect)
                  .map((choice) => choice.text) ?? [])
                : [],
            starterCode: question.starterCode ?? "",
            referenceCode: question.referenceCode ?? "",
            description: question.description ?? "",
          })

          createdQuestions.push({
            id: data.id,
            position: index + 1,
            points: question.points,
          })
        } catch (error: any) {
          const reason =
            error?.response?.data?.error ||
            error?.response?.data?.message ||
            error?.message ||
            "Unknown error"

          failures.push({
            pos: index + 1,
            title: question.title,
            reason: String(reason),
          })
        }
      }

      if (failures.length > 0) {
        await cleanupCreatedQuestions()

        const details = failures
          .map((f) => `Question ${f.pos} (${f.title}): ${f.reason}`)
          .join("\n")

        setMessage(`Exam not created. Compilation/validation failed:\n${details}`)

        return
      }

      await examApi.createExam({
        title: title.trim(),
        description: description.trim(),
        tags,
        ...(lessonRelatedId ? { lesson_related_id: lessonRelatedId } : {}),
        questions: createdQuestions,
      })

      setMessage("Exam created.")
      setTitle("")
      setDescription("")
      setTags([])
      setTagInput("")
      setQuestions([])
      toast.success("Exam created")
      history.back()
    } catch (error: any) {
      await cleanupCreatedQuestions()

      const reason =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Unknown error"

      setMessage(`Failed to create exam: ${reason}`)
    }
    finally {
    }
  }



  return (
    <div className="min-h-screen w-full bg-background p-6 md:p-10">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{t('examAuthoring', 'Exam authoring')}</p>
          <h1 className="text-3xl font-bold tracking-tight">{t('createAnExam', 'Create an exam')}</h1>
          <p className="text-muted-foreground">
            {t('defineTheExamDetailsAddQuestionsAndOrganizeThemBeforePublishing', 'Define the exam details, add questions, and organize them before publishing.')}
          </p>
        </div>

        {lessonRelatedId && (
          <Alert>
            <ListChecks />
            <AlertTitle>{t('linkedLesson', 'Linked lesson')}</AlertTitle>
            <AlertDescription>
              {lessonTitle ?? t('lessonUuidLessonrelatedid', 'Lesson UUID: {{lessonRelatedId}}', { lessonRelatedId })}
            </AlertDescription>
          </Alert>
        )}

        <InitExam
          title={title}
          setTitle={setTitle}
          tags={tags}
          removeTag={(tag) =>
            setTags((current) =>
              current.filter(
                (item) => item.toLocaleLowerCase() !== tag.toLocaleLowerCase(),
              ),
            )
          }
          tagInput={tagInput}
          setTagInput={setTagInput}
          addTag={handleAddTag}
          description={description}
          setDescription={setDescription}
          handleCreateExam={handleCreateExam}
        />

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>{t('questions', 'Questions')}</CardTitle>
                <CardDescription>
                  {t('dragQuestionsToReorderThemChangesAffectTheFinalExamOrder', 'Drag questions to reorder them. Changes affect the final exam order.')}
                </CardDescription>
              </div>
              <Badge variant="secondary">{t('lengthAdded', '{{length}} added', { length: questions.length })}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {questions.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                {t('noQuestionsAddedYetCreateOneBelowToStartBuildingYourExam', 'No questions added yet. Create one below to start building your exam.')}
              </div>
            ) : (
              questions.map((question, index) => (
                <div
                  key={question.id}
                  draggable
                  onDragStart={() => setDraggedQuestionIndex(index)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDropQuestion(index)}
                  onDragEnd={() => setDraggedQuestionIndex(null)}
                  className="flex items-start gap-3 rounded-lg border bg-card p-4 transition-colors hover:bg-accent/20"
                >
                  <GripVertical
                    className="mt-1 size-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">{t('questionPosPointsPoint', 'Question {{pos}} · {{points}} point', { pos: question.pos, points: question.points })}{question.points > 1 ? "s" : ""}
                        </p>
                        <p className="font-medium">{question.title}</p>
                      </div>

                      <DeleteQuestion
                        question={question}
                        onDelete={handleRemoveQuestion}
                      />
                    </div>

                    <DisplayQuestion question={question} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('addAQuestion', 'Add a question')}</CardTitle>
            <CardDescription>
              {t('createAMultipleChoiceWrittenAnswerOrCFunctionQuestion', 'Create a multiple choice, written answer, or C function question.')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateQuestion onAdd={handleAddQuestion} />
          </CardContent>
        </Card>

        {message && (
          <Alert>
            <AlertTitle>{t('status', 'Status')}</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap">{message}</AlertDescription>
          </Alert>
        )}
      </main>
    </div>
  )
}