import type { Tag } from "@/utils/types/lesson"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTrigger,
} from "../ui/popover"
import { Button } from "../ui/button"
import {
  SearchBar,
  SearchBarAddons,
  SearchBarInput,
} from "../homemade/search_bar"
import { useState } from "react"
import CheckBoxTab from "../homemade/checkbox_tab"
import { cn } from "@/utils/lib/shadcn"
import { mockTag } from "@/utils/mock"
import { ArrowDownAZ, ArrowUpAZ } from "lucide-react"
import { useTranslation } from 'react-i18next'


interface TagsTableProps {
  tags: Tag[]
  className?: string
  selected: Tag[]
  setSelection: (items: Tag[]) => void
}
export default function TagsSelector({
  tags,
  className,
  selected,
  setSelection,
}: TagsTableProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState("")
  const [ascending, setAscending] = useState(true)

  const source = Array.isArray(tags) ? tags : mockTag
  const visibleTags = source
    .filter((tag) => tag.name.toLowerCase().includes(draft.toLowerCase()))
    .sort((a, b) =>
      ascending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    )

  return (
    <div className={cn("rounded-none")}>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className={className}>
            <h1 className="font-bold">{t('selectTag', 'Select tag')}</h1>
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <SearchBar search={draft} onSearch={setDraft}>
              <SearchBarInput
                onClick={(e) => {
                  e.stopPropagation()
                }}
              />
              <SearchBarAddons align="inline-end">
                <Button
                  variant="ghost"
                  aria-label={ascending ? t('sortZToA', 'Sort Z to A') : t('sortAToZ', 'Sort A to Z')}
                  onClick={(e) => {
                    e.preventDefault()
                    setAscending((prev) => !prev)
                  }}
                >
                  {ascending ? <ArrowDownAZ /> : <ArrowUpAZ />}
                </Button>
                <Button
                  variant="ghost"
                  onClick={(e) => {
                    e.preventDefault()
                    setDraft("")
                  }}
                >
                  <h1>X</h1>
                </Button>
              </SearchBarAddons>
            </SearchBar>
          </PopoverHeader>
          <div className="max-h-[400px] overflow-y-auto">
            <CheckBoxTab
              className={className}
              data={visibleTags}
              getKey={(tag) => tag.id}
              getLabel={(tag) => tag.name}
              selected={new Set(selected.map((tag) => tag.id))}
              onSelectionChanged={(selection) => {
                const selectedTags = tags.filter((tag) => selection.has(tag.id))
                setSelection(selectedTags)
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
