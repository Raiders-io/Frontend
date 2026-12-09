import { ChevronDown, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { useTranslation, Trans } from 'react-i18next'

type CodeQuestionEditorProps = {
  mainFile: File | null
  referenceFile: File | null
  descriptionFile: File | null
  onMainFileChange: (file: File | null) => void
  onReferenceFileChange: (file: File | null) => void
  onDescriptionFileChange: (file: File | null) => void
}

const ALLOWED_FUNCTIONS = [
  "unistd.h: write(int fd, const void *buf, size_t count)",
]

export function CodeQuestionEditor({
  mainFile,
  referenceFile,
  descriptionFile,
  onMainFileChange,
  onReferenceFileChange,
  onDescriptionFileChange,
}: CodeQuestionEditorProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <Info />
        <AlertTitle>{t('information', 'Information')}</AlertTitle>
        <AlertDescription className="space-y-2">
          <p>
            {t('thisFeatureEvaluatesFunctionOutputOnlyPleaseIncludeA', 'This feature evaluates function output only. Please include a')}{" "}<Trans i18nKey="codedescriptiontxtcodeFileContainingTheExerciseStatementAndExamplesAndProvideACodemainccodeExampleThatCompilesWithYourReferenceFunction"><code>description.txt</code> file containing the exercise statement and
            examples, and provide a <code>main.c</code> example that compiles with
            your reference function.</Trans></p>
          <Collapsible>
            <CollapsibleTrigger className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-3 hover:underline">
              {t('allowedFunctions', 'Allowed functions')}
              <ChevronDown className="size-4" />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {ALLOWED_FUNCTIONS.map((item) => (
                  <li key={item}>
                    <code>{item}</code>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm"><Trans i18nKey="onlyCodewritecodeIsAllowedForOutputOtherStandardLibraryFunctionsAndSystemCallsAreNotPermitted">Only <code>write()</code> is allowed for output. Other standard library
                functions and system calls are not permitted.</Trans></p>
            </CollapsibleContent>
          </Collapsible>
        </AlertDescription>
      </Alert>

      <label htmlFor="c-main-file">{t('expectedMainc', 'Expected main.c')}</label>
      <Input
        id="c-main-file"
        type="file"
        accept=".c"
        onChange={(event) => onMainFileChange(event.target.files?.[0] ?? null)}
        aria-label={t('uploadCMain', 'Upload C main')}
      />

      <label htmlFor="c-reference-file">{t('expectedFunctionc', 'Expected function.c')}</label>
      <Input
        id="c-reference-file"
        type="file"
        accept=".c"
        onChange={(event) =>
          onReferenceFileChange(event.target.files?.[0] ?? null)
        }
        aria-label={t('uploadCReferenceFunction', 'Upload C reference function')}
      />

      <label htmlFor="c-description-file">{t('subjectDescriptiontxt', 'Subject description.txt')}</label>
      <Input
        id="c-description-file"
        type="file"
        accept=".txt,text/plain"
        onChange={(event) => onDescriptionFileChange(event.target.files?.[0] ?? null)}
        aria-label={t('uploadDescriptionFile', 'Upload description file')}
      />

      <Button type="submit" disabled={!mainFile || !referenceFile || !descriptionFile}>
        {t('submit', 'Submit')}
      </Button>
    </div>
  )
}
