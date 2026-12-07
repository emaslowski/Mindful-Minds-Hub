import { type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Card } from "@workspace/mind-matters-ds/components/ui/card";
import { WaveFooter } from "@/components/WaveFooter";
import { HomeUpdates } from "@/components/HomeUpdates";
import { HomeCrafts } from "@/components/HomeCrafts";
import { useSiteContent, useSiteLayout } from "@/lib/siteContent";

/** Tile images are either a file from the built-in tile set or the address of a picture uploaded through the Site Assistant. */
function tileImageSrc(image: string): string {
  return image.startsWith("/") || image.startsWith("http") ? image : `/assets/bright/${image}`;
}

const TILE_COLORS = ["bg-muted/30", "bg-secondary/20", "bg-accent/25", "bg-accent/25", "bg-secondary/20", "bg-muted/30", "bg-secondary/20", "bg-muted/30", "bg-accent/25", "bg-secondary/20", "bg-muted/30", "bg-accent/25", "bg-secondary/20", "bg-muted/30"];

function SectionHeading({ children, id }: { children: string; id?: string }) {
  return (
    <div className="mb-5 flex items-center justify-center gap-3 text-center">
      <span aria-hidden="true" className="text-primary text-2xl">⌁</span>
      <h2 id={id} className="font-serif text-3xl font-bold text-foreground md:text-4xl">{children}</h2>
      <span aria-hidden="true" className="text-primary text-2xl">⌁</span>
    </div>
  );
}

/**
 * The homepage is a list of sections that teachers can reorder, hide or show
 * through the Site Assistant (site.layout → homeSections). Each section renders
 * on its own, so the order of the list is the order on the page.
 */
export default function Home() {
  const hero = useSiteContent("home.hero");
  const centers = useSiteContent("home.centers");
  const creatorRoles = useSiteContent("home.creatorRoles");
  const processSteps = useSiteContent("home.processSteps");
  const photo = useSiteContent("home.photo");
  const layout = useSiteLayout();
  const [bannerLine1, ...bannerRest] = hero.bannerTagline.split(/(?<=\.)\s+/);

  const sections: Record<string, () => ReactNode> = {
    hero: () => {
      const centered = layout.heroAlign === "center";
      const beside = !!photo.url && photo.placement === "beside";
      // The words sit on the left and the Explore button is a big round button on the right
      // (both stack and center on phones, or everywhere when the layout says "center").
      const exploreButton = (
        <a
          href="#bright-spots"
          data-testid="link-explore-centers"
          className="group flex h-40 w-40 flex-col items-center justify-center gap-1 rounded-full border-4 border-secondary/30 bg-secondary px-4 text-center font-serif text-xl font-bold leading-tight text-secondary-foreground shadow-md transition-transform hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring md:h-48 md:w-48 md:text-2xl"
        >
          <span className="text-balance">{hero.exploreButton}</span>
          <ArrowDown aria-hidden="true" className="h-7 w-7 transition-transform group-hover:translate-y-1" />
        </a>
      );
      return (
        <section
          key="hero"
          className={`mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-2 pb-8 pt-6 md:pb-10 md:pt-10 ${centered ? "" : "md:flex-row md:items-center md:justify-between md:gap-12"}`}
          aria-labelledby="home-title"
        >
          <div className={`max-w-3xl ${centered ? "flex flex-col items-center text-center" : "md:flex-1"}`}>
            <h1 id="home-title" className="text-balance font-serif text-5xl font-bold leading-[0.95] tracking-tight text-foreground sm:text-6xl">
              {hero.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/85">
              {hero.intro}
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/75" data-testid="text-home-purpose">
              {hero.purpose}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-5">
            {beside && (
              <figure className="w-full max-w-[220px] md:max-w-[260px]" data-testid="home-photo-beside">
                <img src={photo.url} alt={photo.caption} className="max-h-[220px] w-full object-contain" />
                {photo.caption && <figcaption className="mt-2 text-center text-sm text-foreground/75">{photo.caption}</figcaption>}
              </figure>
            )}
            {exploreButton}
          </div>
        </section>
      );
    },
    photo: () => photo.url && photo.placement !== "beside" ? (
      <figure key="photo" className="mx-auto mb-8 w-full max-w-6xl px-2 md:mb-10" data-testid="home-photo">
        <img src={photo.url} alt={photo.caption} className="max-h-[440px] w-full rounded-2xl object-cover" />
        {photo.caption && <figcaption className="mt-2 text-center text-sm text-foreground/75">{photo.caption}</figcaption>}
      </figure>
    ) : null,
    banner: () => (
      <div key="banner" className="mx-auto mb-8 flex w-full max-w-6xl flex-col items-start gap-3 border-y border-border px-3 py-4 sm:flex-row sm:items-center md:mb-10 md:px-6">
        <div className="hidden shrink-0 items-center md:flex" aria-hidden="true">
          <img src="/assets/bright/tile-13.jpg" alt="" className="h-12 w-14 object-cover" />
        </div>
        <p className="font-serif text-lg font-semibold leading-snug md:w-2/5 md:text-xl">
          {bannerLine1}{bannerRest.length > 0 && <><br />{bannerRest.join(" ")}</>}
        </p>
        <div className="hidden h-10 w-px bg-border md:block" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80 md:flex-1">
          {hero.bannerMission}
        </p>
      </div>
    ),
    updates: () => <HomeUpdates key="updates" />,
    centers: () => (
      <section key="centers" id="bright-spots" className="mx-auto w-full max-w-6xl scroll-mt-6 px-1" aria-labelledby="bright-spots-title">
        <SectionHeading id="bright-spots-title">{hero.centersTitle}</SectionHeading>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {centers.map((center, index) => (
            <Link
              key={`${center.title}-${index}`}
              href={center.href}
              data-testid={`link-center-${index + 1}`}
              className="group rounded-2xl focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className={`flex min-h-24 items-center gap-3 border-border/70 ${TILE_COLORS[index % TILE_COLORS.length]} p-3 transition-transform group-hover:-translate-y-0.5 group-hover:shadow-md`}>
                <img
                  src={tileImageSrc(center.image)}
                  alt=""
                  className="h-16 w-20 shrink-0 rounded-xl object-cover sm:h-20 sm:w-24"
                  loading="lazy"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg font-bold leading-tight group-hover:text-primary sm:text-xl">{center.title}</span>
                  <span className="mt-1 block text-xs leading-snug text-foreground/75 sm:text-sm">{center.description}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Card>
            </Link>
          ))}
        </div>
      </section>
    ),
    crafts: () => <HomeCrafts key="crafts" />,
    creators: () => (
      <section key="creators" id="student-creators" className="mx-auto mt-10 w-full max-w-6xl scroll-mt-6" aria-labelledby="creators-title">
        <SectionHeading id="creators-title">{hero.creatorsTitle}</SectionHeading>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
          {creatorRoles.map((role, index) => (
            <div key={`${role}-${index}`} className="text-center">
              <Card className="overflow-hidden border-border bg-card">
                <img
                  src={`/assets/bright/creator-${(index % 7) + 1}.jpg`}
                  alt={`Illustration of a student ${role.toLowerCase()}`}
                  className="h-24 w-full object-cover sm:h-28"
                  loading="lazy"
                />
              </Card>
              <p className="mt-1 inline-block rounded-full bg-muted/30 px-3 py-1 text-xs font-bold sm:text-sm">{role}</p>
            </div>
          ))}
        </div>
      </section>
    ),
    process: () => (
      <section key="process" className="mx-auto mt-10 w-full max-w-6xl" aria-labelledby="process-title">
        <SectionHeading id="process-title">{hero.processTitle}</SectionHeading>
        <div className="w-full overflow-x-auto pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" role="region" aria-label="Creation process, scroll left to right" tabIndex={0}>
        <ol className="flex min-w-max items-center justify-center gap-8 px-1 py-2" aria-label="Our creation process, in order">
          {processSteps.map((step, index) => (
            <li key={`${step.title}-${index}`} className="relative flex size-24 shrink-0 flex-col items-center justify-center gap-1 rounded-full border border-secondary/30 bg-card/70 p-2 text-center">
              <img src={`/assets/bright/${step.image}`} alt="" className="h-8 w-10 rounded-full object-contain" loading="lazy" />
              <span className="text-xs font-bold leading-tight">{step.title}</span>
              {index < processSteps.length - 1 && (
                <ArrowRight aria-hidden="true" className="absolute left-full top-1/2 ml-1 h-6 w-6 -translate-y-1/2 text-primary" />
              )}
            </li>
          ))}
        </ol>
        </div>
      </section>
    ),
    more: () => (
      <section key="more" className="mx-auto mt-8 grid w-full max-w-6xl gap-3 md:grid-cols-2" aria-label="More ways to belong">
        <Link href="/review" data-testid="link-voice-matters" className="group rounded-2xl focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="flex items-center gap-3 border-border bg-muted/25 p-3 transition-transform group-hover:-translate-y-0.5">
            <img src="/assets/bright/voice.jpg" alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
            <span className="flex-1">
              <span className="block font-serif text-xl font-bold">Your voice matters</span>
              <span className="mt-1 block text-sm text-foreground/80">Student interest surveys and feedback help shape what comes next.</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-primary" />
          </Card>
        </Link>
        <Link href="/grow/collab" data-testid="link-welcoming-space" className="group rounded-2xl focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="flex items-center gap-3 border-border bg-secondary/15 p-3 transition-transform group-hover:-translate-y-0.5">
            <img src="/assets/bright/welcome.jpg" alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
            <span className="flex-1">
              <span className="block font-serif text-xl font-bold">A welcoming digital space</span>
              <span className="mt-1 block text-sm text-foreground/80">Kind communication. Privacy respected. Helpful information you can trust.</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-primary" />
          </Card>
        </Link>
      </section>
    ),
  };

  return (
    <div className="home-page w-full pb-8">
      {layout.homeSections.filter((s) => s.show).map((s) => sections[s.id]?.() ?? null)}
      <WaveFooter />
    </div>
  );
}
