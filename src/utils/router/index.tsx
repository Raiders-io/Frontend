import { createBrowserRouter } from "react-router-dom"
import ProtectedRoute from "@/utils/router/protected_route"
import {
  LoginPage,
  SignupPage,
  HomePage,
  LessonPage,
  FileListPage,
  FileViewPage,
  ChatPage,
  AboutPage,
  ContactPage,
  NotFound,
  ExamAuthoring,
  ExamPaper,
  PrivacyPolicy,
  TermsOfService,
  CookiesPage,
  DataRequestPage,
  LessonCreatePage,
  RootLayout,
  SearchPage,
  GDPRPage,
  MyLessonsPage,
  MyExamsPage,
  EditLessonPage,
  ChooseUsername,
  ProfilePage,
  PublicProfilePage,
  Settings,
  BadgesPage
} from "@/utils/router/lazyRoutes"
import { PATHS } from "@/utils/router/paths"

export const router = createBrowserRouter([
  {
    path: PATHS.chooseUsername,
    element: (
      <ProtectedRoute>
        <ChooseUsername />
      </ProtectedRoute>
    ),
  },
  {
    element: <RootLayout />,
    children: [
      {
        path: PATHS.home,
        element: (
          <HomePage />
        ),
      },
      {
        path: PATHS.badges,
        element: <BadgesPage />,
      },
      {
        path: PATHS.login,
        element: <LoginPage />,
      },
      {
        path: PATHS.signup,
        element: <SignupPage />,
      },
      {
        path: PATHS.fileList,
        element: (
          <ProtectedRoute>
            <FileListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.fileView(":name"),
        element: (
          <ProtectedRoute>
            <FileViewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.chat,
        element: (
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.profile,
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.user(":identifier"),
        element: <PublicProfilePage />,
      },
      {
        path: PATHS.settings,
        element: (
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.about,
        element: <AboutPage />,
      },
      {
        path: PATHS.contact,
        element: <ContactPage />,
      },
      {
        path: PATHS.privacy,
        element: <PrivacyPolicy />,
      },
      {
        path: PATHS.terms,
        element: <TermsOfService />,
      },
      {
        path: PATHS.gdpr,
        element: <GDPRPage />,
      },
      {
        path: PATHS.cookies,
        element: <CookiesPage />,
      },
      {
        path: PATHS.dataRequest,
        element: <DataRequestPage />,
      },
      {
        path: PATHS.examAuthoring,
        element: (
          <ProtectedRoute>
            <ExamAuthoring />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.examPaper,
        element: (
          <ProtectedRoute>
            <ExamPaper />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.examPaperView(":id"),
        element: (
          <ProtectedRoute>
            <ExamPaper />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.search,
        element: <SearchPage />,
      },
      {
        path: PATHS.lessonCreate,
        element: (
          <ProtectedRoute>
            <LessonCreatePage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.lessonView(":author", ":slug"),
        element: <LessonPage />,
      },
      {
        path: PATHS.lessonEdit(":author", ":slug"),
        element: (
          <ProtectedRoute>
            <EditLessonPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.myLesson,
        element: (
          <ProtectedRoute>
            <MyLessonsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.myExams,
        element: (
          <ProtectedRoute>
            <MyExamsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.any,
        element: <NotFound />,
      },
    ],
  },
])
