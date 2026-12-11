import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import CodeEditor from "@/components/exam/CodeEditor"
import { toQuestion } from "@/utils/lib/exam_api/utils"
import type { ExamPaper as ExamPaperData } from "@/utils/lib/exam_api/types"
import { LessonRelatedLink } from "@/components/exam/LessonRelatedLink"
import { MarkdownContent } from "@/components/MarkdownContent"

type ExamPaperProps = {
  paper: ExamPaperData
  answers: Record<string, string>
  onAnswerChange: (answerId: string, value: string) => void
  onSubmit: React.FormEventHandler<HTMLFormElement>
}

function selectedChoices(value: string | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : [value]
  } catch {
    return [value]
  }
}

export default function ExamPaper({
  paper,
  answers,
  onAnswerChange,
  onSubmit,
}: ExamPaperProps) {
  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <Card className="overflow-hidden border-muted-foreground/10">
        <CardHeader className="bg-muted/30">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Exam paper
              </p>
              <CardTitle className="text-2xl">
                {paper.exam?.title ?? "Untitled exam"}
              </CardTitle>
              <CardDescription className="max-w-3xl text-sm leading-6">
                {paper.exam?.description?.trim() ? (
                  <MarkdownContent content={paper.exam.description} />
                ) : (
                  "No description provided."
                )}
              </CardDescription>
              {paper.exam?.lessonRelatedId && (
                <div className="pt-1">
                  <LessonRelatedLink lessonId={paper.exam.lessonRelatedId} />
                </div>
              )}
            </div>
            <Badge variant="secondary">{paper.answers.length} questions</Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {paper.answers.map((answer, index) => {
          const backendQuestion = answer.examsQuestion?.question
          const examQuestion = answer.examsQuestion
          if (!backendQuestion || !examQuestion) return null

          const question = toQuestion(
            backendQuestion,
            index + 1,
            examQuestion.points,
          )
          const currentAnswer = answers[answer.id] ?? ""

          return (
            <Card key={answer.id}>
              <CardHeader className="pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                      Question {index + 1} · {question.points} point
                      {question.points > 1 ? "s" : ""}
                    </p>
                    <CardTitle className="text-lg leading-7">
                      {question.title}
                    </CardTitle>
                  </div>
                  <Badge variant="outline">
                    {question.type === "multiple_choice"
                      ? "Multiple choice"
                      : question.type === "written_answer"
                        ? "Written answer"
                        : "C function"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <fieldset className="flex flex-col gap-4">
                  <legend className="sr-only">
                    Answer for question {index + 1}
                  </legend>

                  {question.type === "multiple_choice" && (
                    <div className="grid gap-2">
                      {question.choices?.map((choice) => {
                        const checked = selectedChoices(currentAnswer).includes(
                          choice.text,
                        )
                        return (
                          <label
                            key={choice.id}
                            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${checked ? "border-primary/40 bg-primary/5" : "hover:bg-muted/40"}`}
                          >
                            <input
                              type="checkbox"
                              name={`answer-${answer.id}`}
                              value={choice.text}
                              checked={checked}
                              onChange={(event) => {
                                const currentChoices =
                                  selectedChoices(currentAnswer)
                                const nextChoices = event.target.checked
                                  ? [...currentChoices, choice.text]
                                  : currentChoices.filter(
                                      (selectedChoice) =>
                                        selectedChoice !== choice.text,
                                    )
                                onAnswerChange(
                                  answer.id,
                                  JSON.stringify(nextChoices),
                                )
                              }}
                            />
                            <span>{choice.text}</span>
                          </label>
                        )
                      })}
                    </div>
                  )}

                  {question.type === "written_answer" && (
                    <Input
                      className="h-11"
                      type="text"
                      name={`answer-${answer.id}`}
                      aria-label={`Answer for question ${index + 1}`}
                      value={currentAnswer}
                      onChange={(event) =>
                        onAnswerChange(answer.id, event.target.value)
                      }
                      placeholder="Type your answer..."
                    />
                  )}

                  {question.type === "c_function" && (
                    <div className="space-y-3">
                      {question.description && (
                        <div className="space-y-1">
                          <p className="text-sm font-medium">
                            Subject / examples
                          </p>
                          <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-md border bg-muted/40 p-3 text-sm">
                            {question.description}
                          </pre>
                        </div>
                      )}
                      <div className="overflow-hidden rounded-md border">
                        <CodeEditor
                          language="c"
                          value={currentAnswer}
                          onChange={(value) => onAnswerChange(answer.id, value)}
                        />
                      </div>
                    </div>
                  )}
                </fieldset>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg">
          Submit answers
        </Button>
      </div>
    </form>
  )
}
