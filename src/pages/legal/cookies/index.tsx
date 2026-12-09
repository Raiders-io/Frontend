import LegalPage from "@/components/LegalPage"
import { useTranslation, Trans } from 'react-i18next'

export default function CookiesPage() {
  const { t } = useTranslation()
  return (
    <LegalPage title={t('cookiesPolicy', 'Cookies Policy')} lastUpdated="October 02, 2026">
      <p>
        {t('thisCookiesPolicyExplainsWhatCookiesAreAndHowWeUseThemYouShouldReadThisPolicySoYouCanUnderstandWhatTypeOfCookiesWeUseOrTheInformationWeCollectUsingCookiesAndHowThatInformationIsUsedThisCookiesPolicyHasBeenCreatedWithTheHelpOfThe', 'This Cookies Policy explains what Cookies are and how We use them. You\n        should read this policy so You can understand what type of cookies We\n        use, or the information We collect using Cookies and how that\n        information is used. This Cookies Policy has been created with the help\n        of the')}{" "}<Trans i18nKey="aHrefhttpswwwtermsfeedcomcookiespolicygeneratorTarget_blankRelnoopenerNoreferrerCookiesPolicyGeneratorAButModifiedByHandToReflectTheActualCookiesUsedByRaidersio"><a
          href="https://www.termsfeed.com/cookies-policy-generator/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Cookies Policy Generator
        </a>
        , but modified by hand to reflect the actual cookies used by Raiders-io.</Trans></p>
      <p>
        {t('cookiesDoNotTypicallyContainAnyInformationThatPersonallyIdentifiesAUserButPersonalInformationThatWeStoreAboutYouMayBeLinkedToTheInformationStoredInAndObtainedFromCookiesForFurtherInformationOnHowWeUseStoreAndKeepYourPersonalDataSecureSeeOurPrivacyPolicyIfAndWhenWeMakeItAvailableWithinTheWebsiteOrOnOurWebsite', 'Cookies do not typically contain any information that personally\n        identifies a user, but personal information that We store about You may\n        be linked to the information stored in and obtained from Cookies. For\n        further information on how We use, store and keep your personal data\n        secure, see our Privacy Policy, if and when We make it available within\n        the Website or on our website.')}
      </p>
      <p>
        {t('weDoNotStoreSensitivePersonalInformationSuchAsMailingAddressesAccountPasswordsEtcInTheCookiesWeUse', 'We do not store sensitive personal information, such as mailing\n        addresses, account passwords, etc. in the Cookies We use.')}
      </p>

      <h2>{t('interpretationAndDefinitions', 'Interpretation and Definitions')}</h2>
      <h3>{t('interpretation', 'Interpretation')}</h3>
      <p>
        {t('theWordsWhoseInitialLettersAreCapitalizedHaveMeaningsDefinedUnderTheFollowingConditionsTheFollowingDefinitionsShallHaveTheSameMeaningRegardlessOfWhetherTheyAppearInSingularOrInPlural', 'The words whose initial letters are capitalized have meanings defined\n        under the following conditions. The following definitions shall have the\n        same meaning regardless of whether they appear in singular or in plural.')}
      </p>
      <h3>{t('definitions', 'Definitions')}</h3>
      <p>{t('forThePurposesOfThisCookiesPolicy', 'For the purposes of this Cookies Policy:')}</p>
      <ul>
        <li><Trans i18nKey="strongcompanystrongReferredToAsEitherQuottheCompanyquotQuotwequotQuotusquotOrQuotourquotInThisCookiesPolicyRefersToRaidersio"><strong>Company</strong> (referred to as either &quot;the
          Company&quot;, &quot;We&quot;, &quot;Us&quot; or &quot;Our&quot; in
          this Cookies Policy) refers to Raiders-io.</Trans></li>
        <li><Trans i18nKey="strongcookiesstrongMeansSmallFilesThatArePlacedOnYourComputerMobileDeviceOrAnyOtherDeviceByAWebsiteContainingDetailsOfYourBrowsingHistoryOnThatWebsiteAmongItsManyUses"><strong>Cookies</strong> means small files that are placed on Your
          computer, mobile device or any other device by a website, containing
          details of your browsing history on that website among its many uses.</Trans></li>
        <li><Trans i18nKey="strongwebsitestrongRefersToRaidersioAccessibleFrom"><strong>Website</strong> refers to Raiders-io, accessible from</Trans>{" "}
          <a
            href="https://raiders.io"
            rel="noopener noreferrer"
            target="_blank"
          >
            https://raiders.io
          </a>
          .
        </li>
        <li><Trans i18nKey="strongyoustrongMeansTheIndividualAccessingOrUsingTheWebsiteOrACompanyOrAnyLegalEntityOnBehalfOfWhichSuchIndividualIsAccessingOrUsingTheWebsiteAsApplicable"><strong>You</strong> means the individual accessing or using the
          Website, or a company, or any legal entity on behalf of which such
          individual is accessing or using the Website, as applicable.</Trans></li>
      </ul>

      <h2>{t('theUseOfTheCookies', 'The use of the Cookies')}</h2>
      <h3>{t('typeOfCookiesWeUse', 'Type of Cookies We Use')}</h3>
      <p>
        {t('cookiesCanBeQuotpersistentquotOrQuotsessionquotCookiesPersistentCookiesRemainOnYourPersonalComputerOrMobileDeviceWhenYouGoOfflineWhileSessionCookiesAreDeletedAsSoonAsYouCloseYourWebBrowser', 'Cookies can be &quot;Persistent&quot; or &quot;Session&quot; Cookies.\n        Persistent Cookies remain on your personal computer or mobile device\n        when You go offline, while Session Cookies are deleted as soon as You\n        close your web browser.')}
      </p>
      <p>
        {t('whereRequiredByLawWeWillRequestYourConsentBeforeUsingCookiesThatAreNotStrictlyNecessaryStrictlyNecessaryCookiesAreUsedToProvideTheWebsiteAndCannotBeSwitchedOffInOurSystems', 'Where required by law, We will request your consent before using Cookies\n        that are not strictly necessary. Strictly necessary Cookies are used to\n        provide the Website and cannot be switched off in our systems.')}
      </p>
      <p>
        {t('weUseBothSessionAndPersistentCookiesForThePurposesSetOutBelow', 'We use both session and persistent Cookies for the purposes set out\n        below:')}
      </p>
      <ul>
        <li>
          <p>
            <strong>{t('necessaryEssentialCookies', 'Necessary / Essential Cookies')}</strong>
          </p>
          <p>{t('typeSessionCookies', 'Type: Session Cookies')}</p>
          <p>{t('administeredByUs', 'Administered by: Us')}</p>
          <p><Trans i18nKey="purposeTheseCookiesAreEssentialToProvideYouWithServicesAvailableThroughTheWebsiteAndToEnableYouToUseSomeOfItsFeaturesTheyHelpToAuthenticateUsersAndPreventFraudulentUseOfUserAccountsWithoutTheseCookiesTheServicesThatYouHaveAskedForCannotBeProvidedAndWeOnlyUseTheseCookiesToProvideYouWithThoseServicesWeAreEmnotemUsingTheNecessaryCookiesToEmtrackemYourBrowsingActivityOnOtherWebsites">Purpose: These Cookies are essential to provide You with services
            available through the Website and to enable You to use some of its
            features. They help to authenticate users and prevent fraudulent use
            of user accounts. Without these Cookies, the services that You have
            asked for cannot be provided, and We only use these Cookies to
            provide You with those services. We are <em>NOT</em> using the
            necessary cookies to <em>track</em> your browsing activity on other
            websites.</Trans></p>
        </li>
        <li>
          <p>
            <strong>{t('functionalityCookies', 'Functionality Cookies')}</strong>
          </p>
          <p>{t('typePersistentCookies', 'Type: Persistent Cookies')}</p>
          <p>{t('administeredByUsAndThirdpartyProviders', 'Administered by: Us and third-party providers')}</p>
          <p>
            {t('purposeTheseCookiesAllowUsToRememberChoicesYouMakeWhenYouUseTheWebsiteSuchAsRememberingYourLoginDetailsOrLanguagePreferenceThePurposeOfTheseCookiesIsToProvideYouWithAMorePersonalExperienceAndToAvoidYouHavingToReenterYourPreferencesEveryTimeYouUseTheWebsite', 'Purpose: These Cookies allow Us to remember choices You make when\n            You use the Website, such as remembering your login details or\n            language preference. The purpose of these Cookies is to provide You\n            with a more personal experience and to avoid You having to re-enter\n            your preferences every time You use the Website.')}
          </p>
          <p>
            {t('weAreCurrentlyAtThisDateUsingTheCookiesFor', 'We are currently at this date using the Cookies for :')}
            <ul>
              <li><Trans i18nKey="rememberingYourEmloginDetailsem">Remembering your <em>login details</em></Trans></li>
              <li><Trans i18nKey="rememberingYourEmlanguagePreferenceem">Remembering your <em>language preference</em></Trans></li>
              <li><Trans i18nKey="rememberingYourEmthemePreferenceem">Remembering your <em>theme preference</em></Trans></li>
              <li>
                {t('storingYourPreferencesForPersonalizedContentSuchAs', 'Storing your preferences for personalized content such as')}{" "}
                <em>notifications</em>
              </li>
              <li>
                {t('thirdpartyIntegrationsForEnhancedFunctionalityEg', 'Third-party integrations for enhanced functionality (e.g.')}{" "}<Trans i18nKey="emgrafanaemAndEmprometheusem"><em>Grafana</em> and <em>Prometheus</em>)</Trans></li>
            </ul><Trans i18nKey="weAreEmnotemUsingTheFunctionalityCookiesTo">We are <em>NOT</em> using the functionality cookies to</Trans>{" "}<Trans i18nKey="emtrackemYourBrowsingActivityOnOtherWebsites"><em>track</em> your browsing activity on other websites.</Trans></p>
        </li>
      </ul>

      <h3>{t('yourChoicesRegardingCookies', 'Your Choices Regarding Cookies')}</h3>
      <p>
        {t('ifYouPreferToAvoidTheUseOfCookiesOnTheWebsiteFirstYouMustDisableTheUseOfCookiesInYourBrowserAndThenDeleteTheCookiesSavedInYourBrowserAssociatedWithTheWebsiteYouMayUseThisOptionForPreventingTheUseOfCookiesAtAnyTime', 'If You prefer to avoid the use of Cookies on the Website, first You must\n        disable the use of Cookies in your browser and then delete the Cookies\n        saved in your browser associated with the Website. You may use this\n        option for preventing the use of Cookies at any time.')}
      </p>
      <p>
        {t('ifYouDoNotAcceptOurCookiesYouMayExperienceSomeInconvenienceInYourUseOfTheWebsiteAndSomeFeaturesMayNotFunctionProperly', 'If You do not accept Our Cookies, You may experience some inconvenience\n        in your use of the Website and some features may not function properly.')}
      </p>
      <p>
        {t('ifYoudLikeToDeleteCookiesOrInstructYourWebBrowserToDeleteOrRefuseCookiesPleaseVisitTheHelpPagesOfYourWebBrowser', 'If You\'d like to delete Cookies or instruct your web browser to delete\n        or refuse Cookies, please visit the help pages of your web browser.')}
      </p>
      <ul>
        <li>
          <p>
            {t('forTheChromeWebBrowserPleaseVisitThisPageFromGoogle', 'For the Chrome web browser, please visit this page from Google:')}{" "}
            <a
              href="https://support.google.com/accounts/answer/32050"
              rel="noopener noreferrer"
              target="_blank"
            >
              https://support.google.com/accounts/answer/32050
            </a>
          </p>
        </li>
        <li>
          <p>
            {t('forTheMicrosoftEdgeBrowserPleaseVisitThisPageFromMicrosoft', 'For the Microsoft Edge browser, please visit this page from\n            Microsoft:')}{" "}
            <a
              href="https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
              rel="noopener noreferrer"
              target="_blank"
            >
              https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09
            </a>
          </p>
        </li>
        <li>
          <p>
            {t('forTheFirefoxWebBrowserPleaseVisitThisPageFromMozilla', 'For the Firefox web browser, please visit this page from Mozilla:')}{" "}
            <a
              href="https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored"
              rel="noopener noreferrer"
              target="_blank"
            >
              https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored
            </a>
          </p>
        </li>
        <li>
          <p>
            {t('forTheSafariWebBrowserPleaseVisitThisPageFromApple', 'For the Safari web browser, please visit this page from Apple:')}{" "}
            <a
              href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac"
              rel="noopener noreferrer"
              target="_blank"
            >
              https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac
            </a>
          </p>
        </li>
      </ul>
      <p>
        {t('forAnyOtherWebBrowserPleaseVisitYourWebBrowsersOfficialWebPages', 'For any other web browser, please visit your web browser\'s official web\n        pages.')}
      </p>

      <h3>{t('changesToThisCookiesPolicy', 'Changes to this Cookies Policy')}</h3>
      <p>
        {t('weMayUpdateThisCookiesPolicyFromTimeToTimeTheQuotlastUpdatedquotDateAtTheTopIndicatesWhenItWasLastRevised', 'We may update this Cookies Policy from time to time. The &quot;Last\n        updated&quot; date at the top indicates when it was last revised.')}
      </p>

      <h3>{t('contactUs', 'Contact Us')}</h3>
      <p>
        {t('ifYouHaveAnyQuestionsAboutThisCookiesPolicyYouCanContactUs', 'If you have any questions about this Cookies Policy, You can contact us:')}
      </p>
      <ul>
        <li>
          {t('byVisitingThisPageOnOurWebsite', 'By visiting this page on our website:')}{" "}
          <a
            href={`${import.meta.env.VITE_API_URL}contact`}
            rel="noopener noreferrer"
            target="_blank"
          >
            {`${import.meta.env.VITE_API_URL}contact`}
          </a>
        </li>
      </ul>
    </LegalPage>
  )
}
