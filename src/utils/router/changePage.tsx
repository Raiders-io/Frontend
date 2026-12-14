import { router } from "@/utils/router"
import { PATHS } from "@/utils/router/paths"

const createNavigator = (path: string, options?: { replace?: boolean }) => {
  return () => router.navigate(path, options)
}

export const changePageHome = createNavigator(PATHS.home)
export const changePageLogin = createNavigator(PATHS.login)
export const changePageSignup = createNavigator(PATHS.signup)
export const changePageProfile = createNavigator(PATHS.profile)
export const changePageFileList = createNavigator(PATHS.fileList)
export const changePageLessons = createNavigator(PATHS.myLesson)
export const changePageMyExams = createNavigator(PATHS.myExams)
export const changePageChooseUsername = createNavigator(PATHS.chooseUsername, {
  replace: true,
})
export const changePageLessonCreate = createNavigator(PATHS.lessonCreate)
export const changePageEditProfile = createNavigator(PATHS.settings)
export const changePageChat = createNavigator(PATHS.chat)
export const changePageAbout = createNavigator(PATHS.about)
export const changePageContact = createNavigator(PATHS.contact)
export const changePageTerms = createNavigator(PATHS.terms)
export const changePagePrivacy = createNavigator(PATHS.privacy)
export const changePageCookies = createNavigator(PATHS.cookies)
export const changePageBadges = createNavigator(PATHS.badges)

// Only same-origin absolute paths are safe to send a user back to; anything
// else (protocol-relative "//host", external URLs) falls back to home.
export const safeRedirectPath = (
  raw: string | null | undefined,
): string | null =>
  raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : null

export const changePageLoginRedirect = (redirectPath: string) => {
  router.navigate(`${PATHS.login}?redirect=${encodeURIComponent(redirectPath)}`)
}

export const changePageChooseUsernameRedirect = (redirectPath: string) => {
  router.navigate(
    `${PATHS.chooseUsername}?redirect=${encodeURIComponent(redirectPath)}`,
    { replace: true },
  )
}

export const changePageUser = (userId: string) => {
  router.navigate(PATHS.user(userId))
}

export const changePageFileView = (fileName: string) => {
  router.navigate(PATHS.fileView(encodeURIComponent(fileName)))
}

export const changePageLessonEdit = (author: string, slug: string) => {
  router.navigate(PATHS.lessonEdit(author, slug))
}

export const changePageLessonView = (author: string, slug: string) => {
  router.navigate(PATHS.lessonView(author, slug))
}

// Goes back in history when the app has an earlier entry; otherwise falls back to home.
export const changePageBack = () => {
  if (window.history.state?.idx > 0) router.navigate(-1)
  else changePageHome()
}

export const changePageSearch = (params: string) => {
  router.navigate(PATHS.searchWithParams(params))
}

export const changePageExamPaper = (paperId: string) => {
  router.navigate(PATHS.examPaperView(paperId))
}
