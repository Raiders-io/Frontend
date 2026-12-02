import { useEffect, useState, type ReactNode } from "react"
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import type { Paginated } from "@/utils/types/common"
import { SectionCard } from "./SectionCard"

const PRELOAD_DISTANCE = 3
const SLIDE = "pl-3 basis-full sm:basis-1/2 lg:basis-1/3"
const ARROW = "hidden sm:inline-flex"

// Adapte selon la structure d'erreur de ton client HTTP
// (fetch/ky custom : error.status, axios : error.response.status)
export function isNotFound(error: unknown): boolean {
  const e = error as {
    status?: number
    response?: { status?: number }
  } | null
  return e?.status === 404 || e?.response?.status === 404
}

interface Props<T> {
  title: string
  query: UseInfiniteQueryResult<InfiniteData<Paginated<T>>, Error>
  getKey: (item: T) => string | number
  emptyText: string
  errorText?: string
  renderItem: (item: T) => ReactNode
}

export function CarouselSection<T>({
  title,
  query,
  emptyText,
  getKey,
  errorText = "Failed to load this section.",
  renderItem,
}: Props<T>) {
  const [api, setApi] = useState<CarouselApi>()
  const {
    data,
    error,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = query

  const items = data?.pages.flatMap((p) => p.data) ?? []
  const notFound = isError && isNotFound(error)
  const total = notFound ? 0 : data?.pages[0]?.meta.total

  useEffect(() => {
    if (!api || !hasNextPage || isFetchingNextPage) return

    const maybeLoadMore = () => {
      const lastSnap = api.scrollSnapList().length - 1
      if (api.selectedScrollSnap() >= lastSnap - PRELOAD_DISTANCE) {
        void fetchNextPage()
      }
    }

    maybeLoadMore()
    api.on("select", maybeLoadMore)
    api.on("reInit", maybeLoadMore)
    return () => {
      api.off("select", maybeLoadMore)
      api.off("reInit", maybeLoadMore)
    }
  }, [api, hasNextPage, isFetchingNextPage, fetchNextPage])

  let body: ReactNode
  if (isPending) {
    body = (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    )
  } else if (isError && !notFound && items.length === 0) {
    body = (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>Loading failed</EmptyTitle>
          <EmptyDescription>{errorText}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    )
  } else if (items.length === 0) {
    // Couvre aussi le cas 404 : on affiche simplement le texte « vide »
    body = (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyDescription>{emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  } else {
    body = (
      <Carousel
        setApi={setApi}
        opts={{ align: "start" }}
        className="w-full px-0 py-2 sm:px-12"
      >
        <CarouselContent className="-ml-3">
          {items.map((item) => (
            <CarouselItem key={getKey(item)} className={SLIDE}>
              {renderItem(item)}
            </CarouselItem>
          ))}
          {isFetchingNextPage && (
            <CarouselItem className={SLIDE}>
              <Skeleton className="h-full min-h-28 w-full rounded-xl" />
            </CarouselItem>
          )}
        </CarouselContent>
        <CarouselPrevious className={`${ARROW} left-0`} />
        <CarouselNext className={`${ARROW} right-0`} />
      </Carousel>
    )
  }

  return (
    <SectionCard title={title} count={total}>
      {body}
    </SectionCard>
  )
}