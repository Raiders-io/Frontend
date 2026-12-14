import {
  BookOpen,
  FileText,
  Lightbulb,
  LogOut,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { EditProfileDialog } from "@/pages/user/EditProfileDialog"
import {
  SettingRow,
  SettingsSection,
} from "@/components/settings/SettingsSection"
import { ThemeSelector } from "@/components/settings/ThemeSelector"
import { DeleteAccountDialog } from "@/components/settings/DeleteAccountDialog"
import { authService } from "@/services/auth_service"
import { useMe } from "@/services/user/user_queries"
import { changePageFileList, changePageLogin } from "@/utils/router/changePage"
import { PATHS } from "@/utils/router/paths"
import { useActionSettingsStore } from "@/utils/stores/action_settings_store"
import { useAuthStore } from "@/utils/stores/auth_store"
import { ChangeEmailDialog } from "@/components/settings/ChangeEmailDialog"
import { ChangePasswordDialog } from "@/components/settings/ChangePasswordDialog"
import { Kbd } from "@/components/ui/kbd"

/* -------------------------------------------------------------------------- */
/*  Navigation (anchors to the sections below)                                */
/* -------------------------------------------------------------------------- */

const SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "account", label: "Account", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "files", label: "Files", icon: FileText },
  { id: "tips", label: "Tips & tricks", icon: Lightbulb },
  { id: "privacy", label: "Privacy & legal", icon: ShieldCheck },
  { id: "danger", label: "Danger zone", icon: TriangleAlert },
]

const linkClass =
  "text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"

/* -------------------------------------------------------------------------- */
/*  Sections                                                                  */
/* -------------------------------------------------------------------------- */

function AccountSection() {
  const email = useAuthStore((s) => s.user?.email)
  const logout = useAuthStore((s) => s.logout)
  const queryClient = useQueryClient()
  const { data: me, isPending } = useMe()

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error("Error during logout:", error)
    }
    logout()
    queryClient.clear()
    changePageLogin()
  }

  return (
    <SettingsSection
      id="account"
      icon={UserRound}
      title="Account"
      description="Your sign-in details and public profile."
    >
      <SettingRow title="Email" description="Used to sign in.">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">{email ?? "—"}</span>
          <ChangeEmailDialog />
        </div>
      </SettingRow>

      <SettingRow
        title="Profile"
        description="Username, name, photo, banner and bio are edited from your profile."
      >
        <div className="flex items-center gap-3">
          {isPending ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <span className="text-sm text-muted-foreground">
              {me ? `@${me.username}` : "—"}
            </span>
          )}
          {me && <EditProfileDialog me={me} />}
        </div>
      </SettingRow>

      <SettingRow
        title="Password"
        description="Change the password you use to sign in."
      >
        <ChangePasswordDialog />
      </SettingRow>

      <SettingRow title="Session" description="Sign out on this device.">
        <Button variant="destructive" size="sm" onClick={handleLogout}>
          <LogOut />
          Log out
        </Button>
      </SettingRow>
    </SettingsSection>
  )
}

function AppearanceSection() {
  return (
    <SettingsSection
      id="appearance"
      icon={Palette}
      title="Appearance"
      description="Choose how Raiders.io looks on this device."
    >
      <div className="pb-4">
        <ThemeSelector />
      </div>
    </SettingsSection>
  )
}

function FilesSection() {
  const {
    showViewButton,
    showDownloadButton,
    showVisibilityButton,
    showDeleteButton,
    setShowViewButton,
    setShowDownloadButton,
    setShowVisibilityButton,
    setShowDeleteButton,
    resetToDefaults,
  } = useActionSettingsStore()

  const options = [
    {
      id: "setting-view",
      title: "View button",
      description: "Open a file preview from the list.",
      checked: showViewButton,
      onChange: setShowViewButton,
    },
    {
      id: "setting-download",
      title: "Download button",
      description: "Download a file straight from the list.",
      checked: showDownloadButton,
      onChange: setShowDownloadButton,
    },
    {
      id: "setting-visibility",
      title: "Visibility button",
      description: "Switch a file between public and private.",
      checked: showVisibilityButton,
      onChange: setShowVisibilityButton,
    },
    {
      id: "setting-delete",
      title: "Delete button",
      description: "Delete a file straight from the list.",
      checked: showDeleteButton,
      onChange: setShowDeleteButton,
    },
  ]

  return (
    <SettingsSection
      id="files"
      icon={FileText}
      title="Files"
      description="Choose which action buttons appear in your file list."
    >
      {options.map((option) => (
        <SettingRow
          key={option.id}
          htmlFor={option.id}
          title={option.title}
          description={option.description}
        >
          <Checkbox
            id={option.id}
            checked={option.checked}
            onCheckedChange={(value) => option.onChange(value === true)}
          />
        </SettingRow>
      ))}

      <SettingRow title="Manage files">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={resetToDefaults}>
            <RotateCcw />
            Reset to defaults actions
          </Button>
          <Button variant="outline" size="sm" onClick={changePageFileList}>
            Open my files
          </Button>
        </div>
      </SettingRow>
    </SettingsSection>
  )
}

interface TipGroup {
  id: string
  icon: LucideIcon
  title: string
  tips: ReactNode[]
}

const searchClassname =
  "rounded border bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground"

const TIP_GROUPS: TipGroup[] = [
  {
    id: "tips-search",
    icon: Search,
    title: "Search",
    tips: [
      <>Use the search bar to quickly find files and information.</>,
      <>
        Press <Kbd>Ctrl + K</Kbd> to focus the search bar.
      </>,
      <>
        Type <code className={searchClassname}>@user</code>,{" "}
        <code className={searchClassname}>@lesson</code>,{" "}
        <code className={searchClassname}>@exam</code> or{" "}
        <code className={searchClassname}>@file</code> to quickly scope your
        search.
      </>,
      <>You can preview files directly from the search results.</>,
      <>
        Supported files open directly in your browser, no extra player or viewer
        needed.
      </>,
    ],
  },
  {
    id: "tips-lessons",
    icon: BookOpen,
    title: "Lessons",
    tips: [
      <>
        You can <strong>change</strong> the size of the vertical sections
        between the lesson, exam and file lists by dragging the vertical
        splitters in the lesson view page.
      </>,
      <>
        You can <strong>collapse</strong> the sections (lesson, exam and file)
        to save space and focus on the content you need by clicking on the small
        eye icon.
      </>,
      <>
        You can <strong>edit</strong> your lesson directly from the lesson view
        page by clicking on the pencil icon on top of the lesson.
      </>,
    ],
  },
  {
    id: "tips-other",
    icon: Sparkles,
    title: "More",
    tips: [
      <>
        Customize the action buttons of the file list to suit your preferences
        (see the Files section above).
      </>,
    ],
  },
]

function TipGroupItem({ group }: { group: TipGroup }) {
  const Icon = group.icon

  return (
    <div className="flex gap-3 py-4 first:pt-0 last:pb-0">
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
      />
      <div className="min-w-0 space-y-2">
        <h3 className="text-sm font-medium">{group.title}</h3>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-snug text-muted-foreground marker:text-muted-foreground/60">
          {group.tips.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function TipsAndTricksSection() {
  return (
    <SettingsSection
      id="tips"
      icon={Lightbulb}
      title="Tips & tricks"
      description="Learn how to get the most out of Raiders.io."
    >
      {TIP_GROUPS.map((group) => (
        <TipGroupItem key={group.id} group={group} />
      ))}
    </SettingsSection>
  )
}

function PrivacySection() {
  const links = [
    { to: PATHS.privacy, label: "Privacy policy" },
    { to: PATHS.terms, label: "Terms of service" },
    { to: PATHS.cookies, label: "Cookies policy" },
    { to: PATHS.gdpr, label: "Your data & GDPR rights" },
  ]

  return (
    <SettingsSection
      id="privacy"
      icon={ShieldCheck}
      title="Privacy & legal"
      description="How your data is handled and what rights you have."
    >
      <ul className="space-y-3">
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link to={to} className={linkClass}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </SettingsSection>
  )
}

function DangerSection() {
  return (
    <SettingsSection
      id="danger"
      icon={TriangleAlert}
      tone="danger"
      title="Danger zone"
      description="Irreversible actions."
    >
      <SettingRow
        title="Delete account"
        description="Permanently removes your account and its data."
      >
        <DeleteAccountDialog />
      </SettingRow>
    </SettingsSection>
  )
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Settings() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
      <header className="mb-8 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, appearance and preferences.
        </p>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <nav
          aria-label="Settings sections"
          className="sticky top-6 hidden lg:block"
        >
          <ul className="flex flex-col gap-1">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          <AccountSection />
          <AppearanceSection />
          <FilesSection />
          <TipsAndTricksSection />
          <PrivacySection />
          <DangerSection />
        </div>
      </div>
    </div>
  )
}
