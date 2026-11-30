import { BookCheck, BookOpen, type LucideIcon } from "lucide-react"
import { useCompletedLessons, useOngoingLessons } from "@/services/user/user_queries"
import { formatDate } from "../../pages/user/utils"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item"
import { CarouselSection } from "./CarrouselSection"

export function ItemRow({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon
  title: string
  subtitle?: string
}) {
  return (
    <Item size="sm">
      <ItemMedia variant="icon">
        <Icon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        {subtitle && <ItemDescription>{subtitle}</ItemDescription>}
      </ItemContent>
    </Item>
  )
}

export function MyLearning() {
  const ongoing = useOngoingLessons()
  const completed = useCompletedLessons()

  return (
    <div className="space-y-6">
      <CarouselSection
        title="Ongoing lessons"
        query={ongoing}
        getKey={(l) => l.id}
        emptyText="No ongoing lessons at the moment."
        errorText="Impossible to load lessons."
        renderItem={(l) => (
          <div className="h-full rounded-lg border">
            <ItemRow
              icon={BookOpen}
              title={`Lesson ${l.lesson_id.slice(0, 8)}`}
              subtitle={`Started on ${formatDate(l.started_at)}`}
            />
          </div>
        )}
      />
      <CarouselSection
        title="Completed lessons"
        getKey={(l) => l.id}
        query={completed}
        emptyText="No completed lessons at the moment."
        errorText="Impossible to load lessons."
        renderItem={(l) => (
          <div className="h-full rounded-lg border">
            <ItemRow
              icon={BookCheck}
              title={`Lesson ${l.lesson_id.slice(0, 8)}`}
              subtitle={`Finished on ${formatDate(l.completed_at)}`}
            />
          </div>
        )}
      />
    </div>
  )
}