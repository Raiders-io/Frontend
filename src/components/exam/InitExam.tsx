import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ExamTagsInput } from "@/components/exam/ExamTagsInput"
import { useTranslation } from 'react-i18next'

export function InitExam({
  title,
  setTitle,
  tags,
  removeTag,
  tagInput,
  setTagInput,
  addTag,
  description,
  setDescription,
  handleCreateExam,
}: {
  title: string
  setTitle: (title: string) => void
  tags: string[]
  removeTag: (tag: string) => void
  tagInput: string
  setTagInput: (tag: string) => void
  addTag: () => void
  description: string
  setDescription: (description: string) => void
  handleCreateExam: (event: React.FormEvent<HTMLFormElement>) => void
}) {
  const { t } = useTranslation()
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('examDetails', 'Exam details')}</CardTitle>
        <CardDescription>
          {t('setTheBasicInformationForYourExamBeforeAddingQuestions', 'Set the basic information for your exam before adding questions.')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={handleCreateExam}>
          <div className="space-y-2">
            <Label htmlFor="exam-title">{t('examTitle', 'Exam title')}</Label>
            <Input
              id="exam-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('egCFunctionsBasics', 'e.g., C Functions Basics')}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exam-tag-input">{t('tags', 'Tags')}</Label>
            <ExamTagsInput
              tags={tags}
              onRemoveTag={removeTag}
              value={tagInput}
              onChange={setTagInput}
              onAddTag={addTag}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exam-description">{t('description', 'Description')}</Label>
            <Textarea
              id="exam-description"
              className="min-h-28 resize-none"
              placeholder={t('brieflyDescribeWhatThisExamCovers', 'Briefly describe what this exam covers...')}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={!title.trim()}>
              {t('createExam2', 'Create exam')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
