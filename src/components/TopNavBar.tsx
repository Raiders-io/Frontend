import i18next from 'i18next'
import { Button } from "@/components/ui/button"
import { changePageHome } from "@/utils/router/changePage"
import CustomSearchBar from "./search/CustomSearchBar"
import type {
  SearchResourceOption,
  SearchSortValue,
} from "@/utils/types/component"
import { UserMenu } from "./user/UserMenu"
import { useEffect, useMemo, useRef } from "react"
import { useTranslation } from "react-i18next"

const TopNavBar = () => {
  const { t } = useTranslation()
  const searchInputRef = useRef<HTMLInputElement>(null)

  const resources = useMemo<SearchResourceOption[]>(() => [
    { label: t('topNavLessons', 'Lessons'), value: "lesson" },
    { label: t('topNavUsers', 'Users'), value: "user" },
    { label: t('exam', 'Exam'), value: "exam" },
    { label: t('files', 'Files'), value: "file" },
  ], [t])

  const sortOptions = useMemo<{ label: string; value: SearchSortValue }[]>(() => [
    { label: t('sortTitle', 'Title'), value: "title" },
    { label: t('sortCreationDate', 'Creation Date'), value: "created_at" },
    { label: t('sortUpdatedDate', 'Updated Date'), value: "updated_at" },
  ], [t])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "k") {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  return (
    <nav className="flex items-center justify-between gap-6 border-b p-4">
      <Button
        variant="ghost"
        className="h-10 shrink-0 cursor-pointer gap-2.5 rounded-full py-0 pr-4 pl-1.5 transition-colors"
        onClick={changePageHome}
        aria-label={i18next.t('goToHomePage', 'Go to Home Page')}
      >
        <img
          src="/favicon.png"
          alt=""
          aria-hidden="true"
          className="h-8 w-8 rounded-full object-cover"
        />
        <span className="hidden text-lg font-semibold tracking-tight sm:inline">
          Raiders.io
        </span>
      </Button>

      <CustomSearchBar
        resources={resources}
        sortOptions={sortOptions}
        className="max-w-2/3"
      />

      <div className="flex shrink-0 items-center">
        <UserMenu />
      </div>
    </nav>
  )
}

export default TopNavBar
