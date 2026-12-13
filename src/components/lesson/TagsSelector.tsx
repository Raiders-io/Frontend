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
import { ArrowDownAZ, ArrowUpAZ, Tag as TagIcon } from "lucide-react"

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
  const [draft, setDraft] = useState("")
  const [ascending, setAscending] = useState(true)

  const source = Array.isArray(tags) ? tags : mockTag
  const visibleTags = source
    .filter((tag) => tag.name.toLowerCase().includes(draft.toLowerCase()))
    .sort((a, b) =>
      ascending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
    )

  return (
    <div className={cn("rounded-none")}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={className}
            aria-label="Select tag"
          >
            <TagIcon className="size-4 shrink-0 sm:hidden" aria-hidden="true" />
            <h1 className="hidden font-bold sm:inline">
              <span className="md:hidden">Tag</span>
              <span className="hidden md:inline">Select tag</span>
            </h1>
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
                  aria-label={ascending ? "Sort Z to A" : "Sort A to Z"}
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
