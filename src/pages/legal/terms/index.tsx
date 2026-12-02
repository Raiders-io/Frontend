import LegalPage from "@/components/LegalPage"
import { TERMS_OF_SERVICE_HTML } from "./content"

export default function TermsOfService() {
  return (
    <LegalPage title="Terms of Service" lastUpdated="September 01, 2026">
      <div dangerouslySetInnerHTML={{ __html: TERMS_OF_SERVICE_HTML }} />
    </LegalPage>
  )
}
