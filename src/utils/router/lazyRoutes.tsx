import { lazy } from "react"

const LoginPage = lazy(() => import("@/pages/auth/LoginPage"))
const SignupPage = lazy(() => import("@/pages/auth/SignupPage"))
const HomePage = lazy(() => import("@/pages/home"))
const LessonPage = lazy(() => import("@/pages/lesson/LessonPage"))
const FileListPage = lazy(() => import("@/pages/file/index"))
const FileViewPage = lazy(() => import("@/pages/file/view"))
const ChatPage = lazy(() => import("@/pages/services/chat/chat_page"))
const AboutPage = lazy(() => import("@/pages/about"))
const ContactPage = lazy(() => import("@/pages/contact"))
const NotFound = lazy(() => import("@/pages/NotFound"))
const ExamAuthoring = lazy(() => import("@/pages/exam/ExamAuthoring"))
const ExamPaper = lazy(() => import("@/pages/exam/ExamPaper"))
const PrivacyPolicy = lazy(() => import("@/pages/legal/privacy"))
const TermsOfService = lazy(() => import("@/pages/legal/terms"))
const CookiesPage = lazy(() => import("@/pages/legal/cookies"))
const DataRequestPage = lazy(() => import("@/pages/legal/gdpr"))
const LessonCreatePage = lazy(() => import("@/pages/lesson/CreateLesson"))
const RootLayout = lazy(() => import("@/utils/router/RootLayout"))
const SearchPage = lazy(() => import("@/pages/search"))
const GDPRPage = lazy(() => import("@/pages/legal/gdpr"))
const MyLessonsPage = lazy(() => import("@/pages/lesson/ManageLesson"))
const MyExamsPage = lazy(() => import("@/pages/exam/MyExams"))
const EditLessonPage = lazy(() => import("@/pages/lesson/EditLessonPage"))
const Settings = lazy(() => import("@/pages/settings/Settings"))
const ChooseUsername = lazy(() => import("@/pages/user/ChooseUsername"))
const ProfilePage = lazy(() => import("@/pages/user/ProfilePage"))
const BadgesPage = lazy(() => import("@/pages/user/BadgesPage"))
const PublicProfilePage = lazy(() =>
  import("@/pages/user/ProfilePage").then((m) => ({
    default: m.PublicProfilePage,
  })),
)

export {
  LoginPage,
  SignupPage,
  HomePage,
  LessonPage,
  FileListPage,
  FileViewPage,
  ChatPage,
  ChooseUsername,
  ProfilePage,
  PublicProfilePage,
  Settings,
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
  BadgesPage,
}
