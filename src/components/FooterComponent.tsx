import {
  changePageHome,
  changePageChat,
  changePageFileList,
  changePageLessons,
  changePageMyExams,
  changePageProfile,
  changePageEditProfile,
  changePageAbout,
  changePageContact,
  changePageCookies,
  changePageTerms,
  changePagePrivacy,
} from "@/utils/router/changePage"
import { GithubLogo } from "@/components/GithubLogo"
import { Button } from "@/components/ui/button"
import { ThemeMenu } from "@/components/ThemeMenu"
import i18next from 'i18next'
import { useTranslation } from 'react-i18next'

export const FooterComponent = () => {
  const { t } = useTranslation()
  const NAV_COLUMNS: {
    heading: string
    links: { label: string; onClick: () => void }[]
  }[] = [
    {
      heading: t('footerPlatform', 'Platform'),
      links: [
        { label: t('footerHome', 'Home'), onClick: changePageHome },
        { label: t('footerLessons', 'Lessons'), onClick: changePageLessons },
        { label: t('exams', 'Exams'), onClick: changePageMyExams },
        { label: t('files', 'Files'), onClick: changePageFileList },
      ],
    },
    {
      heading: t('account', 'Account'),
      links: [
        { label: t('footerProfile', 'Profile'), onClick: changePageProfile },
        { label: t('footerMessages', 'Messages'), onClick: changePageChat },
      ],
    },
    {
      heading: t('about', 'About'),
      links: [
        { label: t('settings', 'Settings'), onClick: changePageEditProfile },
        { label: t('about', 'About'), onClick: changePageAbout },
        { label: t('footerContact', 'Contact'), onClick: changePageContact },
      ],
    },
    {
      heading: t('footerLegal', 'Legal'),
      links: [
        { label: t('footerCookiesPolicy', 'Cookies Policy'), onClick: changePageCookies },
        { label: t('footerTermsOfService', 'Terms Of Service'), onClick: changePageTerms },
        { label: t('privacyPolicy', 'Privacy Policy'), onClick: changePagePrivacy },
      ],
    },
  ]

  return (
    <footer className="w-full border-t bg-background">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Button
              onClick={changePageHome}
              className="flex items-center gap-2.5"
              variant="link"
              aria-label={i18next.t('goToHomePage', 'Go to Home Page')}
            >
              <img
                src="/favicon.png"
                alt="Raiders.io"
                className="size-7 rounded-md object-contain"
              />
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Raiders.io
              </span>
            </Button>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {i18next.t('learnPublishYourCoursesAndTestYourKnowledge', 'Learn, publish your courses, and test your knowledge.')}
            </p>
          </div>
          {NAV_COLUMNS.map((column) => (
            <nav key={column.heading} className="flex flex-col gap-3">
              <h3 className="text-xs font-medium uppercase tracking-wider text-foreground">
                {column.heading}
              </h3>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Button
                      onClick={link.onClick}
                      aria-label={link.label}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      variant="link"
                    >
                      {link.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {i18next.t('raidersioProjectTranscendence', 'Raiders.io - Project Transcendence')}
          </p>
          <div className="flex items-center gap-4">
            <ThemeMenu />
            <Button
              onClick={() =>
                window.open("https://github.com/Raiders-io", "_blank")
              }
              aria-label={i18next.t('viewProjectOnGithub', 'View Project on GitHub')}
              className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
              variant="link"
            >
              <GithubLogo />
              {i18next.t('github', 'GitHub')}
            </Button>
          </div>
        </div>
      </div>
    </footer>
  )
}
