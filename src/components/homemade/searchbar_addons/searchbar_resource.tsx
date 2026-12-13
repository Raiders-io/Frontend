import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/utils/lib/shadcn"
import type { SearchResourceOption } from "@/utils/types/component"
import { useSearchBar } from "@/components/homemade/searchbar_addons/searchbar_context"

interface SearchBarResourceProps {
  options: SearchResourceOption[]
  className?: string
  placeholder?: string
}

export const SearchBarResource = ({
  options,
  placeholder,
  className,
}: SearchBarResourceProps) => {
  const { resource, setResource } = useSearchBar()
  const selectedOption = options.find(
    (option) => option.value === resource?.value,
  )

  return (
    <div
      className={cn(
        "flex items-center border-r rounded-l-[inherit] rounded-r-none",
        className,
      )}
    >
      <Select
        value={resource?.value ?? placeholder}
        onValueChange={(val) => {
          const selectedOption = options.find((option) => option.value === val)
          if (selectedOption) {
            setResource?.(selectedOption)
          }
        }}
      >
        <SelectTrigger className={cn("rounded-r-none font-bold")}>
          <SelectValue placeholder={placeholder}>
            {selectedOption?.icon ? (
              <>
                <selectedOption.icon className="size-4 shrink-0 md:hidden" />
                <span className="hidden md:inline">{selectedOption.label}</span>
              </>
            ) : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.icon && <option.icon className="size-4 shrink-0" />}
              <span>{option.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
