import { useEffect, useMemo, useState, type ReactNode } from "react"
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
import { cn } from "@/utils/lib/shadcn"

const PRELOAD_SLIDES = 2

const SLIDE =
  "pl-3 basis-[85%] @lg:basis-[calc(100%/2)] [&>*]:h-full [&>*]:w-full"
const SLIDE_SINGLE = "pl-3 basis-full [&>*]:h-full [&>*]:w-full"

export function isNotFound(error: unknown): boolean {
  const e = error as { status?: number; response?: { status?: number } } | null
  return e?.status === 404 || e?.response?.status === 404
}

function CarouselSkeleton() {
  // Même structure que le carousel → pas de layout shift
  return (
    <div className="@container w-full px-0 py-2 sm:px-10" aria-busy="true">
      <div className="-ml-3 flex">
        {[0, 1].map((i) => (
          <div
            key={i}
            className={cn("min-w-0 shrink-0 grow-0", SLIDE, i === 1 && "hidden @2xl:block")}
          >
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  )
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
  const [canScroll, setCanScroll] = useState(false)
  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    isFetchNextPageError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = query

  // Aplati + dédupliqué (pagination par offset = doublons possibles)
  // NB : si `getKey` est une fonction inline côté parent, passe-la en useCallback.
  const items = useMemo(() => {
    const seen = new Set<string | number>()
    return (data?.pages ?? [])
      .flatMap((p) => p.data)
      .filter((item) => {
        const key = getKey(item)
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
  }, [data, getKey])

  const notFound = isError && isNotFound(error)
  const total = notFound ? 0 : data?.pages[0]?.meta.total

  useEffect(() => {
    if (!api) return

    const sync = () => {
      setCanScroll(api.canScrollPrev() || api.canScrollNext())

      // Pas de retry automatique après une erreur de page suivante
      if (!hasNextPage || isFetchingNextPage || isFetchNextPageError) return

      const inView = api.slidesInView()
      const lastVisible = inView.length ? Math.max(...inView) : 0
      if (lastVisible >= items.length - 1 - PRELOAD_SLIDES) {
        void fetchNextPage()
      }
    }

    sync()
    api.on("select", sync)
    api.on("reInit", sync)
    api.on("slidesInView", sync)
    return () => {
      api.off("select", sync)
      api.off("reInit", sync)
      api.off("slidesInView", sync)
    }
  }, [api, items.length, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage])

  let body: ReactNode
  if (isPending) {
    body = <CarouselSkeleton />
  } else if (isError && !notFound && items.length === 0) {
    body = (
      <Empty className="border" role="alert">
        <EmptyHeader>
          <EmptyTitle>Loading failed</EmptyTitle>
          <EmptyDescription>{errorText}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? "Loading…" : "Try again"}
          </Button>
        </EmptyContent>
      </Empty>
    )
  } else if (items.length === 0) {
    body = (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyDescription>{emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  } else {
    const slideClass = items.length === 1 ? SLIDE_SINGLE : SLIDE
    const arrowClass = canScroll ? "hidden sm:inline-flex" : "hidden"

    body = (
      <div className="@container">
        <Carousel
          setApi={setApi}
          opts={{ align: "start", slidesToScroll: "auto" }}
          aria-label={title}
          className="w-full px-0 py-2 sm:px-10"
        >
          <CarouselContent className="-ml-3">
            {items.map((item) => (
              <CarouselItem key={getKey(item)} className={slideClass}>
                {renderItem(item)}
              </CarouselItem>
            ))}
            {isFetchingNextPage && (
              <CarouselItem className={SLIDE} aria-hidden="true">
                <Skeleton className="h-full min-h-28 w-full rounded-xl" />
              </CarouselItem>
            )}
          </CarouselContent>
          <CarouselPrevious className={cn("left-0", arrowClass)} />
          <CarouselNext className={cn("right-0", arrowClass)} />
        </Carousel>

        {isFetchNextPageError && (
          <div
            role="alert"
            className="flex items-center justify-center gap-2 pb-2 text-sm text-muted-foreground"
          >
            <span>Couldn't load more.</span>
            <Button variant="link" size="sm" onClick={() => void fetchNextPage()}>
              Retry
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <SectionCard title={title} count={total}>
      {body}
    </SectionCard>
  )
}