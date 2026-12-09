import { useTranslation } from 'react-i18next'
type LegalPageProps = {
  title: string
  lastUpdated?: string
  children: React.ReactNode
}

/**
 * Shared wrapper for the legal pages (privacy, cookies, terms, GDPR).
 * Content styling comes from the `.legal-content` rules in index.css so every
 * page follows the active theme through the theme CSS variables.
 */
export default function LegalPage({
  title,
  lastUpdated,
  children,
}: LegalPageProps) {
  const { t } = useTranslation()
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 md:py-16">
      <header className="mb-10 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {title}
        </h1>
        {lastUpdated && (
          <div className="text-sm text-muted-foreground">{t('lastUpdatedLastupdated', 'Last updated: {{lastUpdated}}', { lastUpdated })}</div>
        )}
      </header>
      <div className="legal-content">{children}</div>
    </main>
  )
}
