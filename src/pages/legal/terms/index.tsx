import LegalPage from "@/components/LegalPage"
import { TERMS_OF_SERVICE_HTML } from "./content"
import { useTranslation } from 'react-i18next'

export default function TermsOfService() {
  const { t } = useTranslation()
  return (
    <LegalPage title={t('termsOfService', 'Terms of Service')} lastUpdated="September 01, 2026">
      <div dangerouslySetInnerHTML={{ __html: TERMS_OF_SERVICE_HTML }} />
    </LegalPage>
  )
}
