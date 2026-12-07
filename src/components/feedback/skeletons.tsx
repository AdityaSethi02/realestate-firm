import { LoadingSkeleton } from "@/components/feedback/empty-state";
import { cn } from "@/lib/utils";

function PageHeaderSkeleton({
  className,
  align = "left",
}: {
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" && "mx-auto max-w-2xl text-center",
        className,
      )}
    >
      <LoadingSkeleton
        className={cn("h-9 w-56 sm:h-10 sm:w-72", align === "center" && "mx-auto")}
      />
      <LoadingSkeleton
        className={cn("h-4 w-full max-w-xl", align === "center" && "mx-auto")}
      />
    </div>
  );
}

function PropertyCardSkeleton({ layout = "vertical" }: { layout?: "vertical" | "horizontal" }) {
  if (layout === "horizontal") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col sm:flex-row">
          <LoadingSkeleton className="aspect-[4/3] rounded-none sm:aspect-auto sm:h-auto sm:min-h-[220px] sm:w-72 lg:w-80" />
          <div className="flex flex-1 flex-col justify-between space-y-3 p-5 sm:p-6">
            <div className="space-y-2">
              <LoadingSkeleton className="h-3 w-28" />
              <LoadingSkeleton className="h-6 w-3/4" />
              <LoadingSkeleton className="h-4 w-40" />
              <LoadingSkeleton className="mt-2 h-4 w-full" />
            </div>
            <div className="flex items-end justify-between gap-3">
              <LoadingSkeleton className="h-7 w-28" />
              <LoadingSkeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <LoadingSkeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-2 p-4">
        <LoadingSkeleton className="h-3 w-24" />
        <LoadingSkeleton className="h-5 w-3/4" />
        <LoadingSkeleton className="h-4 w-1/2" />
        <LoadingSkeleton className="mt-2 h-6 w-28" />
      </div>
    </div>
  );
}

function ChipRowSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex gap-2 overflow-hidden pb-2">
      {Array.from({ length: count }).map((_, i) => (
        <LoadingSkeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
      ))}
    </div>
  );
}

function CtaBlockSkeleton() {
  return (
    <div className="mt-16 rounded-xl bg-foreground/10 px-6 py-10 sm:px-10">
      <div className="mx-auto flex max-w-md flex-col items-center space-y-3 text-center">
        <LoadingSkeleton className="h-8 w-64" />
        <LoadingSkeleton className="h-4 w-full" />
        <div className="flex gap-3 pt-3">
          <LoadingSkeleton className="h-11 w-40" />
          <LoadingSkeleton className="h-11 w-28" />
        </div>
      </div>
    </div>
  );
}

/** Home — hero + stats + featured grid */
export function HomePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading home">
      <section className="bg-accent/90 px-4 pb-14 pt-16 sm:pb-16 sm:pt-20">
        <div className="container-page flex flex-col items-center text-center">
          <LoadingSkeleton className="h-3 w-56 bg-accent-foreground/20" />
          <LoadingSkeleton className="mt-6 h-12 w-full max-w-2xl bg-accent-foreground/25 sm:h-14" />
          <LoadingSkeleton className="mt-5 h-5 w-full max-w-xl bg-accent-foreground/20" />
          <LoadingSkeleton className="mt-10 h-28 w-full max-w-4xl rounded-xl bg-surface/90" />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <LoadingSkeleton key={i} className="h-4 w-16 bg-accent-foreground/20" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-surface py-8">
        <div className="container-page grid grid-cols-2 gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2 text-center sm:text-left">
              <LoadingSkeleton className="mx-auto h-8 w-16 sm:mx-0" />
              <LoadingSkeleton className="mx-auto h-4 w-24 sm:mx-0" />
            </div>
          ))}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <LoadingSkeleton className="h-9 w-56 sm:w-72" />
              <LoadingSkeleton className="h-4 w-48" />
            </div>
            <LoadingSkeleton className="h-10 w-28" />
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Properties list — breadcrumb, chips, sidebar filters, horizontal cards */
export function PropertiesPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading properties">
      <div className="container-page">
        <LoadingSkeleton className="h-4 w-40" />
        <div className="mb-6 mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <LoadingSkeleton className="h-9 w-48 sm:h-10 sm:w-56" />
            <LoadingSkeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="flex gap-2">
            <LoadingSkeleton className="h-10 w-28" />
            <LoadingSkeleton className="h-10 w-24 lg:hidden" />
          </div>
        </div>

        <ChipRowSkeleton count={4} />
        <div className="mt-3">
          <ChipRowSkeleton count={6} />
        </div>

        <div className="mt-8 flex gap-8">
          <aside className="hidden w-64 shrink-0 space-y-4 lg:block">
            <LoadingSkeleton className="h-5 w-20" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-5 w-24" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-5 w-16" />
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <LoadingSkeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          </aside>

          <div className="min-w-0 flex-1 space-y-6">
            <LoadingSkeleton className="h-4 w-28" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="hidden sm:block">
                  <PropertyCardSkeleton layout="horizontal" />
                </div>
                <div className="sm:hidden">
                  <PropertyCardSkeleton />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Property detail — breadcrumb, title, gallery mosaic, content + enquiry */
export function PropertyDetailSkeleton() {
  return (
    <div className="pb-24 lg:pb-12" aria-busy="true" aria-label="Loading property">
      <div className="container-page py-6">
        <LoadingSkeleton className="h-4 w-56" />
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <LoadingSkeleton className="h-6 w-24 rounded-md" />
            <LoadingSkeleton className="h-9 w-72 max-w-full sm:h-10" />
            <LoadingSkeleton className="h-4 w-48" />
          </div>
          <div className="flex gap-2">
            <LoadingSkeleton className="h-10 w-24" />
            <LoadingSkeleton className="h-10 w-24" />
          </div>
        </div>
      </div>

      <div className="container-page">
        <div className="relative hidden md:block">
          <div className="grid h-[420px] grid-cols-4 grid-rows-2 gap-2 lg:h-[480px]">
            <LoadingSkeleton className="col-span-2 row-span-2 rounded-l-xl rounded-r-none" />
            <LoadingSkeleton className="rounded-none rounded-tr-xl" />
            <LoadingSkeleton className="rounded-none" />
            <LoadingSkeleton className="rounded-none" />
            <LoadingSkeleton className="rounded-none rounded-br-xl" />
          </div>
        </div>
        <LoadingSkeleton className="aspect-[4/3] rounded-xl md:hidden" />
      </div>

      <div className="container-page mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="space-y-10">
          <div className="space-y-3">
            <LoadingSkeleton className="h-5 w-40" />
            <LoadingSkeleton className="h-4 w-52" />
            <div className="flex flex-wrap gap-2 pt-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <LoadingSkeleton key={i} className="h-7 w-20 rounded-md" />
              ))}
            </div>
          </div>
          <div className="space-y-3 border-t border-border pt-8">
            <LoadingSkeleton className="h-6 w-48" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-4/5" />
          </div>
          <div className="space-y-4">
            <LoadingSkeleton className="h-6 w-32" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <LoadingSkeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <LoadingSkeleton className="h-6 w-28" />
            <LoadingSkeleton className="aspect-[16/9] w-full rounded-xl" />
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="space-y-4 rounded-xl border border-border bg-surface p-6">
            <LoadingSkeleton className="h-8 w-36" />
            <LoadingSkeleton className="h-4 w-28" />
            <LoadingSkeleton className="h-11 w-full" />
            <LoadingSkeleton className="h-11 w-full" />
            <LoadingSkeleton className="h-11 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Areas index — header + image cards */
export function AreasPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading areas">
      <div className="container-page">
        <PageHeaderSkeleton />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <LoadingSkeleton className="aspect-[16/10] rounded-none" />
              <div className="space-y-2 p-5">
                <LoadingSkeleton className="h-6 w-40" />
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-14 flex justify-center">
          <LoadingSkeleton className="h-11 w-44" />
        </div>
      </div>
    </div>
  );
}

/** Area detail — hero band, about + CTA, listings */
export function AreaDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading area">
      <section className="relative min-h-[42vh] overflow-hidden bg-foreground/15 sm:min-h-[48vh]">
        <div className="absolute inset-0 flex flex-col justify-end">
          <div className="container-page space-y-3 pb-12 pt-24">
            <LoadingSkeleton className="h-4 w-24 bg-white/30" />
            <LoadingSkeleton className="h-12 w-56 bg-white/40 sm:h-14 sm:w-72" />
            <LoadingSkeleton className="h-5 w-72 max-w-full bg-white/25" />
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="space-y-4">
            <LoadingSkeleton className="h-7 w-56" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-5/6" />
            <div className="space-y-2 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <LoadingSkeleton key={i} className="h-4 w-48" />
              ))}
            </div>
          </div>
          <div className="space-y-3 rounded-xl border border-border bg-surface p-6">
            <LoadingSkeleton className="h-6 w-36" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-4/5" />
            <LoadingSkeleton className="mt-4 h-11 w-full" />
            <LoadingSkeleton className="h-11 w-full" />
            <LoadingSkeleton className="h-11 w-full" />
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="container-page">
          <LoadingSkeleton className="h-9 w-56" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** About — intro, founder, city, vision/mission, CTA */
export function AboutPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading about">
      <section className="section-padding bg-accent-light/20">
        <div className="container-page max-w-3xl text-center">
          <LoadingSkeleton className="mx-auto h-11 w-64 sm:h-12 sm:w-80" />
          <LoadingSkeleton className="mx-auto mt-6 h-5 w-full" />
          <LoadingSkeleton className="mx-auto mt-2 h-5 w-5/6" />
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <LoadingSkeleton className="aspect-[4/3] rounded-xl" />
          <div className="space-y-3">
            <LoadingSkeleton className="h-4 w-32" />
            <LoadingSkeleton className="h-8 w-48" />
            <LoadingSkeleton className="h-4 w-40" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-4/5" />
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 space-y-3 lg:order-1">
            <LoadingSkeleton className="h-7 w-48" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-5/6" />
          </div>
          <LoadingSkeleton className="order-1 aspect-[16/10] rounded-xl lg:order-2" />
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="container-page grid gap-10 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <LoadingSkeleton className="h-7 w-36" />
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-5/6" />
            </div>
          ))}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page flex flex-col items-center space-y-4 text-center">
          <LoadingSkeleton className="h-9 w-72" />
          <LoadingSkeleton className="h-4 w-full max-w-xl" />
          <div className="flex gap-3 pt-2">
            <LoadingSkeleton className="h-11 w-40" />
            <LoadingSkeleton className="h-11 w-32" />
          </div>
        </div>
      </section>
    </div>
  );
}

/** Contact — visit card + map | form card */
export function ContactPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading contact">
      <div className="container-page">
        <PageHeaderSkeleton />
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-border bg-surface p-6">
              <LoadingSkeleton className="h-6 w-40" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <LoadingSkeleton className="h-3 w-16" />
                  <LoadingSkeleton className="h-4 w-44" />
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <LoadingSkeleton className="h-9 w-24" />
                <LoadingSkeleton className="h-9 w-24" />
              </div>
            </div>
            <LoadingSkeleton className="aspect-[16/9] w-full rounded-xl" />
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-surface p-6">
            <LoadingSkeleton className="h-6 w-44" />
            {Array.from({ length: 6 }).map((_, i) => (
              <LoadingSkeleton key={i} className={cn("w-full", i === 5 ? "h-28" : "h-10")} />
            ))}
            <LoadingSkeleton className="h-11 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Services — text tiles + CTA + FAQ block */
export function ServicesPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading services">
      <div className="section-padding">
        <div className="container-page">
          <PageHeaderSkeleton />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3 border-t border-border pt-6">
                <LoadingSkeleton className="h-6 w-40" />
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-5/6" />
              </div>
            ))}
          </div>
          <CtaBlockSkeleton />
        </div>
      </div>
      <div className="section-padding bg-surface">
        <div className="container-page space-y-4">
          <LoadingSkeleton className="mx-auto h-8 w-48" />
          {Array.from({ length: 3 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Testimonials — 2-col quotes + CTA */
export function TestimonialsPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading testimonials">
      <div className="container-page">
        <PageHeaderSkeleton />
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3 border-t border-border pt-6">
              <LoadingSkeleton className="h-4 w-28" />
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-5/6" />
              <LoadingSkeleton className="mt-2 h-4 w-32" />
              <LoadingSkeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
        <CtaBlockSkeleton />
      </div>
    </div>
  );
}

/** Journal index — 3-col article cards */
export function JournalPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading journal">
      <div className="container-page">
        <PageHeaderSkeleton />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <LoadingSkeleton className="aspect-[16/10] rounded-none" />
              <div className="space-y-2 p-5">
                <LoadingSkeleton className="h-3 w-20" />
                <LoadingSkeleton className="h-6 w-4/5" />
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-3/4" />
                <LoadingSkeleton className="mt-2 h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Journal article — narrow column article layout */
export function JournalArticleSkeleton() {
  return (
    <article aria-busy="true" aria-label="Loading article">
      <div className="section-padding pb-0">
        <div className="container-page max-w-3xl space-y-3">
          <LoadingSkeleton className="h-4 w-20" />
          <LoadingSkeleton className="mt-3 h-3 w-24" />
          <LoadingSkeleton className="h-10 w-full max-w-xl" />
          <LoadingSkeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="container-page mt-8 max-w-3xl">
        <LoadingSkeleton className="aspect-[16/9] rounded-xl" />
      </div>
      <div className="section-padding pt-10">
        <div className="container-page max-w-3xl space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-4 w-full" />
          ))}
          <LoadingSkeleton className="mt-4 h-11 w-44" />
        </div>
      </div>
    </article>
  );
}

/** Favorites — title + property cards with enquire button */
export function FavoritesPageSkeleton() {
  return (
    <div className="section-padding" aria-busy="true" aria-label="Loading favorites">
      <div className="container-page">
        <LoadingSkeleton className="h-9 w-56" />
        <LoadingSkeleton className="mt-2 h-4 w-32" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <PropertyCardSkeleton />
              <LoadingSkeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

