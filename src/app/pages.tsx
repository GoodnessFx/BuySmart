import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  BriefcaseBusiness,
  Calculator,
  CalendarClock,
  Globe,
  Clock3,
  Camera,
  ClipboardCheck,
  ExternalLink,
  Factory,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Landmark,
  LayoutGrid,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  Plane,
  Scale,
  Search,
  ShieldCheck,
  Ship,
  ShoppingBag,
  Star,
  Truck,
  RefreshCcw,
  UserRound,
  Warehouse,
  Download,
  Share2,
  Copy,
  Check,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import {
  ADDRESS_LINE_1,
  ADDRESS_LINE_2,
  GOOGLE_MAPS_URL,
  PHONE_DISPLAY,
  audienceProfiles,
  customsGuide,
  estimatorConfig,
  faqItems,
  galleryCategories,
  galleryItems,
  homeStats,
  installmentEligibility,
  installmentPlans,
  installmentPolicies,
  installmentSchedule,
  isLagos,
  nigerianStates,
  orderSteps,
  ratingHighlights,
  prohibitedItems,
  services,
  shippingModes,
  shippingNotes,
  shippingPreparation,
  successStories,
  testimonialMedia,
  requestCentreItems,
  volumetricExample,
  volumetricFormula,
  writtenTestimonials,
} from "./content";
import { blogPosts, getPostBySlug } from "./blog";
import {
  CompanyProfileDialog,
  CtaBanner,
  ContactSection,
  Container,
  FaqList,
  GoldCheck,
  NewsletterSignup,
  SectionHeading,
  SectionTag,
  TestimonialsPreview,
  WhyChooseGrid,
  bodyText,
  cardBorder,
  classNames,
  createWhatsAppUrl,
  dark,
  gold,
} from "./layout";

type EstimatorState = {
  mode: "air" | "sea";
  state: string;
  actualWeight: string;
  length: string;
  width: string;
  height: string;
};

const audienceIcons = [ShoppingBag, Package, UserRound, Star, BriefcaseBusiness];

const serviceIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  search: Search,
  shield: ShieldCheck,
  factory: Factory,
  inspection: ClipboardCheck,
  cart: ShoppingBag,
  plane: Plane,
  ship: Ship,
  file: FileCheck2,
  truck: Truck,
  briefcase: BriefcaseBusiness,
  bag: ShoppingBag,
  warehouse: Warehouse,
  calendar: CalendarClock,
  banknote: Banknote,
  camera: Camera,
  refresh: RefreshCcw,
  package: PackageCheck,
};

function inferFreightMode(timeline: string) {
  return timeline.toLowerCase().includes("air") ? "Air freight" : "Sea freight";
}

function buildProjectInsight(item: (typeof galleryItems)[number]) {
  if (item.preview) {
    return `Category preview for ${item.category.toLowerCase()} procurement. BuySmart will add genuine project photos and videos here as they are supplied, so visitors can see the exact goods and shipment proof.`;
  }
  const proofLabel = item.mediaType === "video" ? "Video proof" : "Photo proof";
  return `${proofLabel} from a real ${item.category.toLowerCase()} order handled by BuySmart. It helps a new customer understand what was sourced, the shipping route used, and the kind of update they can expect before goods arrive in Nigeria.`;
}

type TransitionType = "fade" | "slide-left" | "slide-right" | "zoom-out" | "zoom-in";

type HeroSlide = {
  type: "video" | "image";
  src: string;
  poster?: string;
  transition: TransitionType;
};

const HERO_SLIDES: HeroSlide[] = [
  { type: "video", src: "/media/projects/bike-autos-project-1.mp4", poster: "/media/hero/hero-background-1.jpg", transition: "fade" },
  { type: "video", src: "/media/projects/hair-extension-beauty-project.mp4", poster: "/media/hero/hero-background-2.jpg", transition: "slide-left" },
  { type: "video", src: "/media/projects/electronic-ac-project.mp4", poster: "/media/hero/hero-background-3.jpg", transition: "slide-right" },
  { type: "video", src: "/media/projects/bike-autos-project-2.mp4", poster: "/media/hero/hero-background-1.jpg", transition: "zoom-out" },
  { type: "video", src: "/media/projects/customer-reviews-baby-products-project.mp4", poster: "/media/hero/hero-background-2.jpg", transition: "fade" },
  { type: "video", src: "/media/Electronic%20Video%201.mp4", poster: "/media/hero/hero-background-1.jpg", transition: "fade" },
  { type: "image", src: "/media/hero/hero-background-1.jpg", transition: "slide-left" },
  { type: "video", src: "/media/Electronic%20Video%202.mp4", poster: "/media/hero/hero-background-2.jpg", transition: "slide-right" },
  { type: "video", src: "/media/Good%202.mp4", poster: "/media/hero/hero-background-3.jpg", transition: "slide-left" },
  { type: "image", src: "/media/hero/hero-background-3.jpg", transition: "zoom-out" },
  { type: "video", src: "/media/Goods%203.mp4", poster: "/media/hero/hero-background-1.jpg", transition: "fade" },
  { type: "video", src: "/media/Goods%20Video%201.mp4", poster: "/media/hero/hero-background-2.jpg", transition: "slide-left" },
];

function getSlideStyle(transition: TransitionType, isActive: boolean): React.CSSProperties {
  const base: React.CSSProperties = {
    filter: "saturate(0.9) contrast(1.05) brightness(0.95)",
  };
  if (isActive) {
    switch (transition) {
      case "zoom-out":
      case "zoom-in":
        return { ...base, opacity: 1, transform: "scale(1)" };
      default:
        return { ...base, opacity: 1, transform: "scale(1.1)" };
    }
  }
  switch (transition) {
    case "slide-left":
      return { ...base, opacity: 0, transform: "translateX(-5%) scale(1.08)" };
    case "slide-right":
      return { ...base, opacity: 0, transform: "translateX(5%) scale(1.08)" };
    case "zoom-out":
      return { ...base, opacity: 0, transform: "scale(1.25)" };
    case "zoom-in":
      return { ...base, opacity: 0, transform: "scale(1.25)" };
    default:
      return { ...base, opacity: 0, transform: "scale(1.08)" };
  }
}

function getSlideTransition(transition: TransitionType): string {
  switch (transition) {
    case "slide-left":
    case "slide-right":
      return "opacity 1200ms ease-in-out, transform 800ms ease-out";
    case "zoom-in":
      return "opacity 1000ms ease-in-out, transform 4000ms ease-out";
    default:
      return "opacity 1500ms ease-in-out, transform 7000ms ease-out";
  }
}

function HeroBackground() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedVideos, setFailedVideos] = useState<Set<number>>(new Set());
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === activeIndex) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [activeIndex]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        if (slide.type === "image" || failedVideos.has(index)) {
          const src = slide.type === "video" ? slide.poster! : slide.src;
          return (
            <div
              key={index}
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('${src}')`,
                ...getSlideStyle(slide.transition, isActive),
                transition: getSlideTransition(slide.transition),
              }}
            />
          );
        }
        return (
          <video
            key={index}
            ref={(el) => { videoRefs.current[index] = el; }}
            src={slide.src}
            poster={slide.poster}
            muted
            playsInline
            loop
            onError={() => setFailedVideos((prev) => new Set(prev).add(index))}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              ...getSlideStyle(slide.transition, isActive),
              transition: getSlideTransition(slide.transition),
            }}
          />
        );
      })}
      <div className="absolute inset-0" style={{
        background: `
          linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%),
          linear-gradient(to right, rgba(0,0,0,0.35) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.35) 100%)
        `,
      }} />
    </div>
  );
}

/** Compact teaser link used across the home page so every section leads somewhere. */
function ReadMoreLink({
  href,
  label,
  onNavigate,
  tone = "gold",
}: {
  href: string;
  label: string;
  onNavigate?: (path: string) => void;
  tone?: "gold" | "light";
}) {
  return (
    <a
      href={href}
      onClick={(event) => {
        if (!onNavigate) return;
        event.preventDefault();
        onNavigate(href);
      }}
      className={classNames(
        "group/link inline-flex items-center gap-1.5 text-sm font-bold transition",
        tone === "gold" ? "text-[#8A6D14] hover:text-[#C9A227]" : "text-white/85 hover:text-white",
      )}
    >
      {label}
      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
    </a>
  );
}

const buyerKnowledge = [
  {
    icon: Plane,
    title: "Air or sea?",
    fact: "Air lands in 10 to 15 working days. Sea takes 8 to 12 weeks but costs far less per kilogram.",
    href: "/shipping-information",
    label: "Read more",
  },
  {
    icon: Scale,
    title: "Volumetric weight",
    fact: "Light but bulky boxes are charged by size, not weight. Measure your carton before you accept a quote.",
    href: "/shipment-cost-estimator",
    label: "Try the estimator",
  },
  {
    icon: Landmark,
    title: "Customs & duties",
    fact: "Duty depends on product category, declared value, and documentation — it is never one flat rate.",
    href: "/shipping-information",
    label: "Read more",
  },
];

const longestRatingHighlight = ratingHighlights.reduce(
  (longest, phrase) => (phrase.length > longest.length ? phrase : longest),
  ""
);

function RatingHighlight() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    const phrase = ratingHighlights[activeIndex];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedText(phrase);
      return;
    }

    let position = 0;
    let timer: number | undefined;
    setDisplayedText("");

    const erase = () => {
      position -= 1;
      setDisplayedText(phrase.slice(0, position));
      if (position > 0) {
        timer = window.setTimeout(erase, 18);
      } else {
        timer = window.setTimeout(
          () => setActiveIndex((current) => (current + 1) % ratingHighlights.length),
          220
        );
      }
    };

    const type = () => {
      position += 1;
      setDisplayedText(phrase.slice(0, position));
      if (position < phrase.length) {
        timer = window.setTimeout(type, 32);
      } else {
        timer = window.setTimeout(erase, 1900);
      }
    };

    timer = window.setTimeout(type, 120);
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [activeIndex]);

  return (
    <div className="mt-1.5 grid h-5 overflow-hidden">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 whitespace-nowrap text-xs font-semibold leading-5"
      >
        {longestRatingHighlight}
      </span>
      <span className="sr-only">{ratingHighlights[activeIndex]}</span>
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 whitespace-nowrap text-xs font-semibold leading-5 text-[#6B5515]"
      >
        {displayedText}
        <span className="ml-0.5 inline-block h-3 w-px translate-y-[-1px] bg-[#8A6D14] motion-safe:animate-pulse" />
      </span>
    </div>
  );
}

export function HomePage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  const go = (path: string) => (event: React.MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const featuredServices = services.slice(0, 3);
  const featuredProjects = galleryCategories.flatMap((category) =>
    galleryItems.filter((item) => item.category === category).slice(0, 1)
  );

  return (
    <>
      {/* Hero — short and cinematic, with the two actions a new visitor needs */}
      <section className="relative w-full overflow-hidden border-b border-[#EFEAE1]">
        <HeroBackground />
        <Container className="relative z-10 py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md sm:text-[11px]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C9A227] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
              </span>
              CAC registered · Egbeda, Lagos
            </div>
            <h1
              style={{ fontFamily: "'Sora', sans-serif", color: "white" }}
              className="mt-5 text-[clamp(2.25rem,6vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.045em]"
            >
              Global procurement, <span style={{ color: gold }}>sourced with precision.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#EDEAE3] sm:text-lg sm:leading-8">
              We find the supplier, verify the goods, and deliver to your door in Nigeria. China and Vietnam are our strongest markets — the capability is worldwide.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="/request-quote"
                onClick={go("/request-quote")}
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(201,162,39,0.35)] transition hover:opacity-90"
                style={{ backgroundColor: gold }}
              >
                Request a quote <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/how-it-works"
                onClick={go("/how-it-works")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                See how it works
              </a>
              <button
                type="button"
                onClick={() => setProfileDialogOpen(true)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 px-2 py-2 text-sm font-semibold text-white/85 underline-offset-4 transition hover:text-white hover:underline"
              >
                <FileText className="h-4 w-4" style={{ color: gold }} /> Company profile
              </button>
            </div>
          </div>

          <div className="mt-9 grid max-w-3xl gap-2.5 sm:grid-cols-3">
            {homeStats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/20 bg-black/35 px-4 py-3 backdrop-blur-md">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A227]">{stat.label}</div>
                <div className="mt-1 text-sm font-semibold leading-5 text-white">{stat.value}</div>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <CompanyProfileDialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen} />

      {/* What we handle — three teasers, each one opens the full service page */}
      <section id="what-we-do" className="border-b border-[#EFEAE1] bg-white py-10 lg:py-14">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <SectionTag>What we handle</SectionTag>
              <h2 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Three things we do <span style={{ color: gold }}>properly.</span>
              </h2>
            </div>
            <ReadMoreLink href="/services" label={`All ${services.length} services`} onNavigate={onNavigate} />
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {featuredServices.map((service) => {
              const Icon = serviceIconMap[service.icon] ?? PackageCheck;
              return (
                <a
                  key={service.title}
                  href="/services"
                  onClick={go("/services")}
                  className={`group flex flex-col rounded-3xl border bg-[#FAFAF8] p-5 transition hover:-translate-y-0.5 hover:border-[#C9A227]/60 hover:bg-white hover:shadow-[0_16px_36px_rgba(17,17,17,0.07)] ${cardBorder}`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm transition group-hover:bg-[#FBF6E8]" style={{ color: gold }}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold leading-snug tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                    {service.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#4A4A4A]">{service.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#8A6D14] transition group-hover:text-[#C9A227]">
                    Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              );
            })}
          </div>
        </Container>
      </section>

      {/* How it works — a short teaser; the full five-step process lives on its own page */}
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-10 lg:py-14">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <SectionTag>How it works</SectionTag>
              <h2 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Five steps from link to <span style={{ color: gold }}>delivery.</span>
              </h2>
            </div>
            <ReadMoreLink href="/how-it-works" label="Read the full process" onNavigate={onNavigate} />
          </div>

        </Container>
      </section>

      {/* Know before you buy — short lessons that link to the full guides */}
      <section className="border-b border-[#EFEAE1] bg-white py-10 lg:py-14">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <SectionTag>Buyer knowledge</SectionTag>
              <h2 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Know this before you <span style={{ color: gold }}>pay.</span>
              </h2>
            </div>
            <ReadMoreLink href="/blog" label="More buying guides" onNavigate={onNavigate} />
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {buyerKnowledge.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className={`flex flex-col rounded-3xl border bg-[#FAFAF8] p-5 ${cardBorder}`}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm" style={{ color: gold }}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold tracking-[-0.01em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>{item.title}</h3>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-6 text-[#4A4A4A]">{item.fact}</p>
                  <div className="mt-4">
                    <ReadMoreLink href={item.href} label={item.label} onNavigate={onNavigate} />
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Recent projects — clean photography, no heavy overlays, one tap to the gallery */}
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-10 lg:py-14">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <SectionTag>Recent projects</SectionTag>
              <h2 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Verified categories. <span style={{ color: gold }}>Documented standards.</span>
              </h2>
            </div>
            <ReadMoreLink href="/recent-projects" label={`View all ${galleryItems.length} projects`} onNavigate={onNavigate} />
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((item) => (
              <a
                key={item.title}
                href="/recent-projects"
                onClick={go("/recent-projects")}
                className={`group overflow-hidden rounded-3xl border bg-white transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(17,17,17,0.09)] ${cardBorder}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE8DF]">
                  {item.mediaType === "video" ? (
                    <video
                      src={item.media}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      muted
                      playsInline
                      loop
                      autoPlay
                    />
                  ) : (
                    <img
                      src={item.media}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] shadow-sm backdrop-blur">
                    {item.category}
                  </span>
                  {item.preview ? (
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur">
                      Media coming soon
                    </span>
                  ) : (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                      {item.mediaType === "video" ? "Video proof" : "Photo proof"}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold leading-snug tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                    {item.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#7C746C]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" style={{ color: gold }} /> {item.shippedFrom}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {inferFreightMode(item.timeline) === "Air freight" ? <Plane className="h-3.5 w-3.5" style={{ color: gold }} /> : <Ship className="h-3.5 w-3.5" style={{ color: gold }} />}
                      {inferFreightMode(item.timeline)}
                    </span>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#8A6D14] transition group-hover:text-[#C9A227]">
                    See the proof <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* BuySmart AI — the assistant, presented as a product rather than a form */}
      <section className="relative overflow-hidden border-b border-[#EFEAE1] bg-[#111111] py-12 lg:py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60% 80% at 12% 20%, rgba(201,162,39,0.28) 0%, transparent 60%), radial-gradient(50% 70% at 88% 80%, rgba(66,133,244,0.18) 0%, transparent 65%)",
          }}
        />
        <Container className="relative grid gap-9 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div className="text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A227]/40 bg-[#C9A227]/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A227] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5" /> BuySmart AI
            </div>
            <h2 className="mt-5 text-[clamp(1.9rem,4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.04em]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Ask once. Get a <span style={{ color: gold }}>real answer.</span>
            </h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-white/80">
              Send a product link or just describe what you need. BuySmart AI answers shipping, timing, and cost questions instantly, then turns the conversation into a structured quote request for our Lagos desk.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Air vs sea advice", "Chargeable weight", "Quote in 24 hours", "Track by ID"].map((chip) => (
                <span key={chip} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/85">
                  {chip}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="/request-quote"
                onClick={go("/request-quote")}
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:opacity-90"
                style={{ backgroundColor: gold }}
              >
                <MessageCircle className="h-4 w-4" /> Ask BuySmart AI
              </a>
              <ReadMoreLink href="/track" label="Track a shipment" onNavigate={onNavigate} tone="light" />
            </div>
          </div>

          <div className="rounded-[28px] border border-white/12 bg-white/[0.06] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-5">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: gold }}>
                <Sparkles className="h-4 w-4 text-[#111111]" />
              </span>
              <div>
                <div className="text-xs font-bold text-white">BuySmart AI</div>
                <div className="flex items-center gap-1.5 text-[10px] text-white/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" /> Online · replies instantly
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#C9A227] px-4 py-2.5 text-[13px] font-medium leading-5 text-[#111111]">
                I want 50 Bluetooth speakers from China. How fast can they reach Lagos?
              </div>
              <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/10 px-4 py-3 text-[13px] leading-6 text-white/90">
                Air freight is your fastest option — about <span className="font-bold text-[#C9A227]">10 to 15 working days</span> after the supplier ships. I can prepare a quote covering product cost, freight, and clearing. Want me to start it?
              </div>
              <div className="mr-auto flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-white/10 px-4 py-3">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60"
                    style={{ animationDelay: `${dot * 140}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Trust — one compact row, the full verification lives on its own page */}
      <section className="border-b border-[#EFEAE1] bg-[#FBF6E8] py-10 lg:py-12">
        <Container className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-4xl font-extrabold tracking-[-0.05em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>5.0</span>
                <span className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />
                  ))}
                </span>
              </div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A6D14]">Verified Google reviews</div>
              <RatingHighlight />
            </div>
            <div className="hidden h-12 w-px bg-[#E0D6BE] sm:block" />
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: gold }} />
              <div>
                <div className="text-sm font-bold text-[#111111]">CAC registered business</div>
                <div className="text-xs leading-5 text-[#7C746C]">Certificate available for inspection</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: gold }} />
              <div>
                <div className="text-sm font-bold text-[#111111]">{ADDRESS_LINE_1}</div>
                <div className="text-xs leading-5 text-[#7C746C]">{ADDRESS_LINE_2} · Open daily, closes 6pm</div>
              </div>
            </div>
          </div>
          <a
            href="/verified-lagos"
            onClick={go("/verified-lagos")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#D6C18A] bg-white px-5 py-3 text-sm font-bold text-[#111111] transition hover:border-[#C9A227]"
          >
            See verification &amp; map <ArrowRight className="h-4 w-4" style={{ color: gold }} />
          </a>
        </Container>
      </section>

      {/* Closing action */}
      <section className="bg-white py-10 lg:py-12">
        <Container className="flex flex-col items-start gap-5 rounded-[28px] border border-[#E5E2DA] bg-[#FAFAF8] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Tell us what you need. <span style={{ color: gold }}>We will quote it.</span>
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#4A4A4A]">
              A product link, a photo, or a plain description is enough to start. You get a written quotation within 24 hours.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href="/request-quote"
              onClick={go("/request-quote")}
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: gold }}
            >
              Request a quote <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={createWhatsAppUrl("Hello BuySmart, I would like to request a quote for sourcing and shipping.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9CF] bg-white px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:border-[#C9A227]"
            >
              <Phone className="h-4 w-4" style={{ color: gold }} /> WhatsApp us
            </a>
          </div>
        </Container>
      </section>

    </>
  );
}

export function RequestCentrePage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-[#111111] py-14 text-white lg:py-20">
        <Container className="max-w-5xl">
          <SectionTag>BuySmart request centre</SectionTag>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-[clamp(2.5rem,6vw,4.8rem)] font-extrabold leading-[0.98] tracking-[-0.055em]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Start with the right form for your <span style={{ color: gold }}>request.</span>
              </h1>
            </div>
            <p className="max-w-xl text-base leading-8 text-white/70 lg:justify-self-end">
              Choose a category below. The form opens securely in Google Forms so you can share the exact details BuySmart needs to review your request.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-10 lg:py-16">
        <Container className="max-w-5xl">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionTag>Seven public forms</SectionTag>
              <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Select a request type
              </h2>
            </div>
            <p className="text-sm text-[#7C746C]">Your submission goes to BuySmart for review.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requestCentreItems.map((item, index) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[210px] flex-col rounded-[28px] border border-[#E5E2DA] bg-white p-5 shadow-[0_14px_34px_rgba(17,17,17,0.05)] transition hover:-translate-y-1 hover:border-[#C9A227] hover:shadow-[0_18px_40px_rgba(17,17,17,0.1)] focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:ring-offset-2"
                aria-label={`Open ${item.title} request form in a new tab`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF3D8] text-sm font-extrabold text-[#8A6D14]">{String(index + 1).padStart(2, "0")}</span>
                  <ExternalLink className="h-5 w-5 text-[#8A6D14] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="mt-8 text-lg font-extrabold text-[#111111]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6B655E]">{item.description}</p>
                <span className="mt-auto pt-5 text-sm font-bold text-[#8A6D14]">Open form <ArrowRight className="ml-1 inline h-4 w-4" /></span>
              </a>
            ))}
          </div>

          <div className="mt-8 rounded-[28px] border border-[#E7DDAF] bg-[#FFFDF2] p-5 text-sm leading-7 text-[#4A4A4A] sm:p-6">
            <strong className="text-[#111111]">Need help choosing?</strong> Contact BuySmart on WhatsApp at {PHONE_DISPLAY} or email {" "}
            <a className="font-semibold underline underline-offset-2" style={{ color: gold }} href="mailto:buysmartprocurementlimited@gmail.com">buysmartprocurementlimited@gmail.com</a>.
          </div>
        </Container>
      </section>
    </main>
  );
}

/**
 * Who BuySmart serves. Moved off the home page so the landing stays short —
 * every buyer type is a clean photo you can tap to read the full explanation.
 */
export function WhoItsForPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const [activeId, setActiveId] = useState(audienceProfiles[0].id);
  const detailRef = useRef<HTMLDivElement | null>(null);
  const active = audienceProfiles.find((item) => item.id === activeId) ?? audienceProfiles[0];

  const select = (id: string) => {
    setActiveId(id);
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-10 lg:py-14">
        <Container>
          <div className="max-w-2xl">
            <SectionTag>Who it&rsquo;s for</SectionTag>
            <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Built for buyers who <span style={{ color: gold }}>mean business.</span>
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-[#4A4A4A]">
              One item for your house or a container for your warehouse — the process is the same. Tap any buyer type below to see exactly what we handle for you.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {audienceProfiles.map((item, index) => {
              const Icon = audienceIcons[index] ?? ShoppingBag;
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item.id)}
                  aria-pressed={isActive}
                  className={classNames(
                    "group relative cursor-pointer overflow-hidden rounded-3xl border text-left transition",
                    isActive
                      ? "border-[#C9A227] shadow-[0_16px_36px_rgba(201,162,39,0.22)]"
                      : "border-[#E5E2DA] hover:-translate-y-0.5 hover:border-[#C9A227]/60 hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)]",
                  )}
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#ECE8DF]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3 pt-10">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95" style={{ color: gold }}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="mt-2 block text-[13px] font-bold leading-4 text-white">{item.title}</span>
                  </div>
                  {isActive ? (
                    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ backgroundColor: gold }}>
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-10 lg:py-14">
        <Container>
          <div ref={detailRef} className={`grid gap-6 overflow-hidden rounded-[32px] border bg-white p-5 shadow-[0_18px_48px_rgba(17,17,17,0.06)] sm:p-7 lg:grid-cols-[0.85fr_1.15fr] ${cardBorder}`}>
            <div className="overflow-hidden rounded-[24px] border border-[#E5E2DA] bg-[#ECE8DF]">
              <img src={active.image} alt={active.alt} className="h-64 w-full object-cover sm:h-80 lg:h-full" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: gold }}>{active.tagline}</div>
              <h2 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] font-extrabold leading-tight tracking-[-0.035em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                {active.title}
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-[#4A4A4A]">{active.summary}</p>

              <div className="mt-5 grid gap-2.5">
                {active.whatYouGet.map((point) => (
                  <div key={point} className="flex items-start gap-3">
                    <GoldCheck />
                    <span className="text-sm leading-6 text-[#111111]">{point}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAFAF8] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7C746C]">Typical order</div>
                  <div className="mt-1.5 text-sm font-semibold leading-5 text-[#111111]">{active.typicalOrder}</div>
                </div>
                <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAFAF8] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7C746C]">Best shipping mode</div>
                  <div className="mt-1.5 text-sm font-semibold leading-5 text-[#111111]">{active.bestMode}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/request-quote"
                  onClick={(event) => {
                    if (!onNavigate) return;
                    event.preventDefault();
                    onNavigate("/request-quote");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90"
                  style={{ backgroundColor: gold }}
                >
                  Start my request <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={createWhatsAppUrl(`Hello BuySmart, I am a ${active.title.toLowerCase()} buyer and I would like a quote.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9CF] bg-white px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:border-[#C9A227]"
                >
                  <Phone className="h-4 w-4" style={{ color: gold }} /> Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function WhyChoosePage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Why choose <span style={{ color: gold }}>BuySmart?</span>
            </h2>
          </div>
          <WhyChooseGrid />
        </Container>
      </section>

      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Who it&rsquo;s <span style={{ color: gold }}>for.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A] mx-auto">
              Built for buyers who mean business.
            </p>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#4A4A4A] mx-auto">
              Whether you buy once a month or restock inventory weekly, BuySmart works the same on every device — phone, tablet, or laptop.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {["Small Business Owners", "Bulk Buyers", "Personal Shoppers", "Personal Use", "Companies, Schools & Offices"].map((audience, index) => {
              const Icon = audienceIcons[index] ?? ShoppingBag;
              const imgMap: Record<string, string> = {
                "Small Business Owners": "/images/who-its-for/small-business-owner.webp",
                "Bulk Buyers": "/images/who-its-for/bulk-buyers.webp",
                "Personal Shoppers": "/images/who-its-for/personal-shoppers.webp",
                "Personal Use": "/images/who-its-for/personal-use.webp",
                "Companies, Schools & Offices": "/images/who-its-for/companies-offices.webp",
              };
              const altMap: Record<string, string> = {
                "Small Business Owners": "Small local shop with products on display, representing small business owners",
                "Bulk Buyers": "Warehouse with stacked pallets and bulk goods for wholesale buyers",
                "Personal Shoppers": "Person browsing products on a smartphone while shopping",
                "Personal Use": "Person shopping online from home in a comfortable living room setting",
                "Companies, Schools & Offices": "Professionals in a conference room meeting, representing companies and offices",
              };
              return (
                <div key={audience} className={`rounded-2xl border relative overflow-hidden p-5 text-center shadow-[0_8px_20px_rgba(17,17,17,0.03)] min-h-[280px] flex flex-col items-center justify-center ${cardBorder}`}>
                  <div className="absolute inset-0 z-0">
                    <img src={imgMap[audience]} alt={altMap[audience]} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black/60 via-black/30 to-black/10" />
                  <div className="relative z-10">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm" style={{ color: gold }}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="mt-3 text-sm font-semibold leading-5 text-white">{audience}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

    </main>
  );
}

export function VerifiedLagosPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="py-8 lg:py-12">
        <Container className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#D6C18A]/35 bg-white/95 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] shadow-[0_4px_12px_rgba(201,162,39,0.05)] backdrop-blur-sm" style={{ color: gold }}>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
              </span>
              <span className="text-[#111111]/90">Trusted business</span>
            </div>
            <h1 style={{ fontFamily: "'Sora', sans-serif" }} className="max-w-2xl text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#111111]">
              Verified in Lagos.
              <br />
              Trusted by buyers.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-[#4A4A4A]">
              BuySmart is a registered import-export business operating from Lagos. Customers can see the business location, map listing, rating, and trust documentation before sending a request.
            </p>
            <div className="mt-8 grid gap-4">
              <div className="rounded-[28px] border border-[#E5E2DA] bg-white p-6 shadow-[0_8px_20px_rgba(17,17,17,0.04)]">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF6E8]">
                    <MapPin className="h-5 w-5 text-[#4285F4]" />
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-[#111111]">Google Reviews</div>
                    <div className="text-sm text-[#7C746C]">Import export company · Egbeda, Lagos</div>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-end gap-4">
                  <div style={{ fontFamily: "'Sora', sans-serif" }} className="text-6xl font-extrabold tracking-[-0.05em] text-[#111111]">
                    5.0
                  </div>
                  <div className="pb-2">
                    <div className="flex gap-1.5">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star key={index} className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />
                      ))}
                    </div>
                    <div className="mt-2 text-sm text-[#7C746C]">Based on verified reviews</div>
                  </div>
                </div>
              </div>
              <div className="rounded-[28px] border border-[#E5E2DA] bg-white p-5 text-[#4A4A4A] shadow-[0_8px_20px_rgba(17,17,17,0.04)]">
                <div className="flex items-start gap-3">
                  <Landmark className="mt-1 h-5 w-5" style={{ color: gold }} />
                  <p className="text-sm leading-7">
                    BuySmart Procurement Limited is a verified import-export business registered and actively operating in Lagos, Nigeria.
                  </p>
                </div>
              </div>
              <div className="rounded-[28px] border border-[#E5E2DA] bg-white p-5 shadow-[0_8px_20px_rgba(17,17,17,0.04)]">
                <div className="grid gap-4 sm:grid-cols-[0.75fr_1.25fr] sm:items-center">
                  <div className="overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#FAFAF8]">
                    <img src={testimonialMedia.find(m => m.title.includes("CAC"))?.image || "/media/BUYSMART CERTIFICATE OF REGISTRATION.jpeg"} alt="BuySmart CAC certificate of incorporation" className="h-48 w-full object-cover object-top" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em]" style={{ color: gold }}>Business certificate</div>
                    <div className="mt-2 text-lg font-semibold text-[#111111]">CAC registration certificate</div>
                    <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                      The certificate is visible here so first-time visitors can immediately see BuySmart is a registered business and not an anonymous online seller.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[30px] border border-[#E5E2DA] bg-white p-4 shadow-[0_8px_20px_rgba(17,17,17,0.04)]">
            <div className="overflow-hidden rounded-[24px] border border-[#E5E2DA]">
              <iframe
                title="BuySmart Lagos location map"
                src="https://www.google.com/maps?q=6+Bassey+Street,+Egbeda,+Lagos&z=15&output=embed"
                className="h-[24rem] w-full bg-[#FBF6E8]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="grid gap-4 p-4 text-[#111111] sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="grid gap-3">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4" style={{ color: gold }} />
                  <div>
                    <div className="text-sm font-semibold">{ADDRESS_LINE_1}, Egbeda</div>
                    <div className="text-sm text-[#7C746C]">{ADDRESS_LINE_2}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 h-4 w-4" style={{ color: gold }} />
                  <div className="text-sm text-[#4A4A4A]">Open daily, closes 6pm</div>
                </div>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#D6C18A] bg-[#FBF6E8] px-4 py-3 text-sm font-semibold text-[#111111] transition hover:border-[#C9A227]"
              >
                View map profile <ExternalLink className="h-4 w-4" style={{ color: gold }} />
              </a>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

export function HowItWorksPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Five clear steps from request to <span style={{ color: gold }}>delivery.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A] mx-auto">
              Send a product link or description and within 24 hours you will receive a quotation. Here is exactly what happens next.
            </p>
          </div><div className="hidden lg:block">
            <div className="relative grid grid-cols-5 gap-6">
              <div className="absolute left-[10%] right-[10%] top-7 h-px" style={{ backgroundColor: "rgba(201,162,39,0.45)" }} />
              {orderSteps.map((step, index) => (
                <div key={step.title} className="relative">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 bg-[#FAFAF8] text-sm font-bold" style={{ borderColor: gold, color: gold }}>
                    0{index + 1}
                  </div>
                  <div className={`mt-5 rounded-2xl border bg-[#FAFAF8] p-5 text-center shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
                    <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">{step.title}</div>
                    <div className="mt-2 text-sm font-semibold leading-6 text-[#111111]">{step.heading}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-5 lg:hidden">
            {orderSteps.map((step, index) => (
              <div key={step.title} className="relative flex gap-4">
                {index < orderSteps.length - 1 ? <span className="absolute left-[27px] top-14 h-[calc(100%-2.5rem)] w-px" style={{ backgroundColor: "rgba(201,162,39,0.45)" }} /> : null}
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border-2 bg-[#FAFAF8] text-sm font-bold" style={{ borderColor: gold, color: gold }}>
                  0{index + 1}
                </div>
                <div className={`flex-1 rounded-2xl border bg-[#FAFAF8] p-5 shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
                  <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">{step.title}</div>
                  <div className="mt-2 text-sm font-semibold leading-6 text-[#111111]">{step.heading}</div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

    </main>
  );
}

export function ContactPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <ContactSection />
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="max-w-4xl">
          <SectionHeading eyebrow="Location map" title="Visit our office in Lagos" center />
          <div className="overflow-hidden rounded-[24px] border border-[#E5E2DA] shadow-sm">
            <iframe
              title="BuySmart Lagos location map"
              src="https://www.google.com/maps?q=6+Bassey+Street,+Egbeda,+Lagos&z=15&output=embed"
              className="h-[30rem] w-full bg-white"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </section>
    </main>
  );
}

export function AboutUsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const profileHref = "/media/buysmart-company-profile-20260810-234900.pdf";

  const highlights = [
    {
      title: "Global sourcing coverage",
      description:
        "We source across multiple markets based on availability, pricing, and lead time — not just one country.",
      icon: Globe,
    },
    {
      title: "China & Vietnam strength",
      description:
        "These markets remain our most established region, with proven supplier paths and repeat order experience.",
      icon: Factory,
    },
    {
      title: "Logistics and compliance",
      description:
        "We coordinate shipping, documentation, and delivery — so procurement doesn’t stop at “we found it”.",
      icon: Truck,
    },
    {
      title: "Built for long-term work",
      description:
        "We’re structured for ongoing procurement support, not one-off transactions and guesswork.",
      icon: ShieldCheck,
    },
  ];

  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <div className="mb-10">
              <h2
                className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                A procurement partner built to scale <span style={{ color: gold }}>globally.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
                BuySmart Procurement Limited helps clients source products, verify suppliers, inspect goods, and coordinate delivery across international supply chains. We’re built for repeat orders and long-term relationships where reliability matters.
              </p>
              <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
                China and Vietnam remain our strongest sourcing region — and we still serve that market actively — but the company scope extends beyond two countries. The goal is simple: help you buy right, reduce risk, and receive what you paid for.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white" style={{ color: gold }}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="text-base font-bold leading-tight tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                        {item.title}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`rounded-[30px] border bg-white p-6 shadow-[0_18px_48px_rgba(17,17,17,0.06)] ${cardBorder}`}>
            <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Company profile</div>
            <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Download Our Company Profile
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
              Learn more about BuySmart&rsquo;s services, process, and global capability.
            </p>
            <div className="mt-6 grid gap-3">
              <a
                href={profileHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: gold }}
              >
                Download Company Profile PDF <Download className="h-4 w-4" />
              </a>
              <a
                href="/company-profile"
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate("/company-profile");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E2DA] bg-[#FAFAF8] px-6 py-4 text-sm font-semibold text-[#111111] transition hover:border-[#C9A227]"
              >
                View Company Profile page <ArrowRight className="h-4 w-4" style={{ color: gold }} />
              </a>
            </div>
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function CompanyProfilePage() {
  const profileHref = "/media/buysmart-company-profile-20260810-234900.pdf";

  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="max-w-4xl">
          <SectionHeading
            eyebrow="Company profile"
            title="Download Our Company Profile"
            body="Learn more about BuySmart's services, process, and global capability."
            center
          />

          <div className="mb-8 overflow-hidden rounded-[28px] border border-[#E5E2DA] bg-white shadow-[0_14px_34px_rgba(17,17,17,0.04)]">
            <iframe
              src={profileHref}
              className="h-[600px] w-full"
              style={{ border: "none" }}
              title="BuySmart Company Profile"
            />
          </div>

          <div className={`rounded-[28px] border bg-[#FAFAF8] p-8 shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white" style={{ color: gold }}>
                <FileText className="h-5 w-5" />
              </div>
              <div className="max-w-xl text-sm leading-7 text-[#4A4A4A]">
                The PDF opens in a new tab on most devices. If your browser downloads instead, that's normal.
              </div>
              <a
                href={profileHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: gold }}
              >
                Download Company Profile PDF <Download className="h-4 w-4" />
              </a>
            </div>
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function ServicesPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Global procurement services, delivered with <span style={{ color: gold }}>structure.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A] mx-auto">
              Each service below is defined clearly so you know what BuySmart handles. China and Vietnam remain a core strength, alongside wider global sourcing and supply support.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const Icon = serviceIconMap[service.icon] ?? PackageCheck;
              return (
                <div key={service.title} className={`rounded-[28px] border bg-white p-4 shadow-[0_8px_20px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAFAF8]" style={{ color: gold }}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-bold leading-tight tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                      <span style={{ color: gold }}>{service.title}</span>
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[#4A4A4A]">{service.description}</p>
                  {service.note ? <p className="mt-3 text-xs font-medium leading-6 text-[#7C746C]">{service.note}</p> : null}
                </div>
              );
            })}
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Eight reasons the service feels <span style={{ color: gold }}>dependable.</span>
            </h2>
          </div>
          <WhyChooseGrid />
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function InstallmentPage() {
  const installmentFaqs = faqItems.filter((item) => item.category === "installment");
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start">
          <div>
            <div className="mb-10">
              <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Clear installment terms for hair products and approved <span style={{ color: gold }}>general goods.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
                Eligibility, minimum deposit (50%), payment schedule, late payment policy, and refund terms are all spelled out below.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {installmentPlans.map((plan) => (
                <div key={plan.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>{plan.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{plan.description}</p>
                  <div className="mt-5 grid gap-3">
                    {plan.bullets.map((bullet) => (
                      <div key={bullet} className="flex items-start gap-3">
                        <GoldCheck />
                        <span className="text-sm leading-6 text-[#4A4A4A]">{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={`rounded-[30px] border bg-[#FAFAF8] p-6 shadow-[0_20px_48px_rgba(17,17,17,0.08)] ${cardBorder}`}>
            <div className="text-xs uppercase tracking-[0.18em]" style={{ color: gold }}>Minimum deposit requirement</div>
            <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-3 text-5xl font-extrabold tracking-[-0.05em] text-[#111111]">50%</div>
            <p className="mt-4 text-sm leading-7 text-[#4A4A4A]">The minimum deposit starts from 50 percent. Some products may require a higher deposit depending on supplier terms, lead time, or risk level.</p>
            <div className="mt-6 rounded-2xl border border-[#E5E2DA] bg-white p-5">
              <div className="text-xs uppercase tracking-[0.18em]" style={{ color: gold }}>Late or missed payment policy</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">Late or missed payments can pause procurement, release, or shipment until the outstanding balance is cleared. Repeated default may lead to cancellation and deduction of non recoverable costs.</p>
            </div>
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Who qualifies for an installment <span style={{ color: gold }}>plan?</span>
            </h2>
            <div className="grid gap-4">
              {installmentEligibility.map((item) => (
                <div key={item} className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                  <GoldCheck />
                  <span className="text-sm leading-6 text-[#4A4A4A]">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              How the payment schedule is <span style={{ color: gold }}>structured.</span>
            </h2>
            <div className="grid gap-4">
              {installmentSchedule.map((item, index) => (
                <div key={item.title} className={`rounded-2xl border bg-white p-5 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                  <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Stage 0{index + 1}</div>
                  <div className="mt-2 text-lg font-semibold text-[#111111]">{item.title}</div>
                  <p className="mt-2 text-sm leading-7 text-[#4A4A4A]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="grid gap-5 lg:grid-cols-2">
          {installmentPolicies.map((policy) => (
            <div key={policy.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>{policy.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{policy.description}</p>
            </div>
          ))}
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10 text-center">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Installment-specific <span style={{ color: gold }}>questions.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A] mx-auto">
              Qualified buyers can pay in installments for selected products. Below are the most common questions about how it works.
            </p>
          </div>
          <FaqList items={installmentFaqs} />
        </Container>
      </section>

    </main>
  );
}

export function ShippingPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Published freight guidance that answers the questions customers ask <span style={{ color: gold }}>most.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              Delivery timelines, item suitability, chargeable weight, customs duties, and restricted items — all explained here before you request a quote.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {shippingModes.map((mode) => (
              <div key={mode.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_14px_34px_rgba(17,17,17,0.04)] ${cardBorder}`}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
                  <div className="flex shrink-0 items-center gap-4 lg:flex-col lg:items-center lg:pt-1">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shrink-0" style={{ color: gold }}>{mode.title.toLowerCase().includes("air") ? <Plane className="h-5 w-5" /> : <Ship className="h-5 w-5" />}</div>
                    <h2 className="text-[clamp(1.3rem,2.5vw,1.8rem)] font-extrabold tracking-[-0.04em] text-[#111111] lg:text-center lg:mt-1" style={{ fontFamily: "'Sora', sans-serif" }}>{mode.title}</h2>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] leading-relaxed text-[#4A4A4A]">{mode.description}</p>
                    <div className="mt-3 rounded-2xl border border-[#E5E2DA] bg-white p-4">
                      <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Estimated delivery timeline</div>
                      <div className="mt-2 text-sm font-semibold text-[#111111]">{mode.timeline}</div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {mode.bestFor.map((item) => (
                        <span key={item} className="rounded-full border border-[#E5E2DA] bg-white px-3 py-2 text-xs font-medium text-[#4A4A4A]">{item}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Chargeable weight explained <span style={{ color: gold }}>clearly.</span>
            </h2>
          </div>
          <div className="grid gap-4">
            <div className={`rounded-2xl border bg-white p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#111111]"><Scale className="h-4 w-4" style={{ color: gold }} />Volumetric weight formula</div>
              <div style={{ fontFamily: "'Sora', sans-serif" }} className="text-[clamp(1.2rem,2vw,1.7rem)] font-bold tracking-[-0.03em] text-[#111111]">{volumetricFormula}</div>
              <p className="mt-4 text-sm leading-7 text-[#4A4A4A]">Example: {volumetricExample.dimensions}. Calculation: {volumetricExample.calculation}.</p>
            </div>
            <div className={`rounded-2xl border bg-white p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#111111]"><Calculator className="h-4 w-4" style={{ color: gold }} />Actual weight versus volumetric weight</div>
              <p className="text-sm leading-7 text-[#4A4A4A]">BuySmart compares the actual scale weight of the shipment with the volumetric weight. Whichever figure is higher becomes the billed chargeable weight.</p>
            </div>
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="grid gap-8 lg:grid-cols-3">
          {[shippingNotes, customsGuide, shippingPreparation].map((group, groupIndex) => (
            <div key={groupIndex} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="grid gap-3">
                {group.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <GoldCheck />
                    <span className="text-sm leading-6 text-[#4A4A4A]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Restricted and prohibited <span style={{ color: gold }}>items.</span>
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {prohibitedItems.map((item) => (
              <div key={item} className={`rounded-2xl border bg-white p-5 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                <div className="flex items-start gap-3"><GoldCheck /><span className="text-sm leading-6 text-[#4A4A4A]">{item}</span></div>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function EstimatorPage() {
  const [form, setForm] = useState<EstimatorState>({ mode: "air", state: "Lagos", actualWeight: "", length: "", width: "", height: "" });
  const destination = isLagos(form.state) ? "Lagos" : "Outside Lagos";
  const volumetricWeight = useMemo(() => {
    const length = Number(form.length);
    const width = Number(form.width);
    const height = Number(form.height);
    if (!length || !width || !height) return 0;
    return Number(((length * width * height) / estimatorConfig.divisor).toFixed(2));
  }, [form.height, form.length, form.width]);
  const actualWeight = Number(form.actualWeight) || 0;
  const chargeableWeight = Math.max(actualWeight, volumetricWeight, estimatorConfig.minimumChargeableWeight);
  const rates = estimatorConfig.rates[form.mode][destination];
  const lowEstimate = Math.round(chargeableWeight * rates.low);
  const highEstimate = Math.round(chargeableWeight * rates.high);

  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <div className="mb-10">
              <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                A simple calculator customers can use before they ask for an exact <span style={{ color: gold }}>quote.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
                Enter your shipment details below for an instant estimate. Air and sea rates are updated regularly to reflect current pricing.
              </p>
            </div>
            <div className={`rounded-[30px] border bg-[#FAFAF8] p-6 shadow-[0_18px_48px_rgba(17,17,17,0.04)] ${cardBorder}`}>
              <div className="flex flex-wrap gap-3">
                {(["air", "sea"] as const).map((mode) => (
                  <button key={mode} type="button" onClick={() => setForm((current) => ({ ...current, mode }))} className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: form.mode === mode ? gold : dark }}>
                    {mode === "air" ? "Air" : "Sea"}
                  </button>
                ))}
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium text-[#111111]">
                  Destination state
                  <select value={form.state} onChange={(event) => setForm((current) => ({ ...current, state: event.target.value }))} className="rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none">
                    {nigerianStates.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium text-[#111111]">
                  Actual weight (kg)
                  <input type="number" min="0" step="0.1" value={form.actualWeight} onChange={(event) => setForm((current) => ({ ...current, actualWeight: event.target.value }))} className="rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none" placeholder="e.g. 12" />
                </label>
                {[
                  ["Length (cm)", "length"],
                  ["Width (cm)", "width"],
                  ["Height (cm)", "height"],
                ].map(([label, field]) => (
                  <label key={field} className="grid gap-2 text-sm font-medium text-[#111111]">
                    {label}
                    <input type="number" min="0" value={form[field as keyof EstimatorState]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none" />
                  </label>
                ))}
                <label className="grid gap-2 text-sm font-medium text-[#111111]">
                  Cargo type / description
                  <input type="text" className="rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none" placeholder="e.g. Electronics, Hair, General goods" />
                </label>
              </div>
              <p className="mt-3 text-xs leading-6 text-[#7C746C]">
                Destination set to <strong>{destination}</strong> based on selected state.
              </p>
            </div>
          </div>
          <div className={`rounded-[30px] border bg-[#FAFAF8] p-6 shadow-[0_18px_48px_rgba(17,17,17,0.08)] ${cardBorder}`}>
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5"><div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Volumetric weight</div><div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-2 text-3xl font-bold tracking-[-0.04em] text-[#111111]">{volumetricWeight.toFixed(2)}kg</div></div>
            <div className="mt-4 rounded-2xl border border-[#E5E2DA] bg-white p-5"><div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Chargeable weight</div><div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-2 text-3xl font-bold tracking-[-0.04em] text-[#111111]">{chargeableWeight.toFixed(2)}kg</div><p className="mt-3 text-sm leading-6 text-[#4A4A4A]">This uses the higher of actual weight and volumetric weight.</p></div>
            <div className="mt-4 rounded-2xl border border-[#E5E2DA] bg-white p-5"><div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">Estimated cost range</div><div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-2 text-[clamp(1.8rem,5vw,2.7rem)] font-bold tracking-[-0.04em] text-[#111111]">₦{lowEstimate.toLocaleString()} to ₦{highEstimate.toLocaleString()}</div></div>
            <a href={createWhatsAppUrl(["Hello BuySmart, I need an exact shipping quote.", `Mode: ${form.mode === "air" ? "Air" : "Sea"}`, `Destination state: ${form.state}`, `Actual weight: ${form.actualWeight || "Not provided"}kg`, `Dimensions: ${form.length || "-"}cm × ${form.width || "-"}cm × ${form.height || "-"}cm`, `Estimated chargeable weight: ${chargeableWeight}kg`].join("\n"))} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ backgroundColor: gold }}>
              Request Exact Quote <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Container>
      </section>

    </main>
  );
}

export function ProjectsPage() {
  const [category, setCategory] = useState<(typeof galleryCategories)[number] | "All">("All");
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<(typeof galleryItems)[number] | null>(null);
  const filteredItems = category === "All" ? galleryItems : galleryItems.filter((item) => item.category === category);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey, true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previous;
    };
  }, [lightbox]);

  const countFor = (value: string) =>
    value === "All" ? galleryItems.length : galleryItems.filter((item) => item.category === value).length;

  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-10 lg:py-14">
        <Container>
          <div className="max-w-2xl">
            <SectionTag>Recent projects</SectionTag>
            <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Every order, <span style={{ color: gold }}>documented.</span>
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-[#4A4A4A]">
              Explore genuine procurement projects with real shipment media, including vehicles, electronics, beauty supplies, and fashion merchandise.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {["All", ...galleryCategories].map((item) => {
              const isActive = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item as typeof category)}
                  className={classNames(
                    "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition",
                    isActive
                      ? "border-[#C9A227] bg-[#C9A227] text-white shadow-[0_8px_20px_rgba(201,162,39,0.28)]"
                      : "border-[#E5E2DA] bg-[#FAFAF8] text-[#4A4A4A] hover:border-[#C9A227] hover:text-[#111111]",
                  )}
                >
                  {item}
                  <span className={classNames("ml-2 text-xs font-bold", isActive ? "text-white/80" : "text-[#A79E93]")}>
                    {countFor(item)}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredItems.length === 0 ? (
            <div className={`mt-8 rounded-[28px] border bg-[#FAFAF8] p-8 text-center ${cardBorder}`}>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white" style={{ color: gold }}><LayoutGrid className="h-5 w-5" /></div>
              <p className="mt-4 text-sm leading-7 text-[#4A4A4A]">No projects in this category yet. Send us a message on WhatsApp and we can share examples relevant to what you are looking for.</p>
              <a href={createWhatsAppUrl("Hello BuySmart, I would like to see examples of recent projects.")} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ backgroundColor: gold }}>Ask on WhatsApp <ArrowRight className="h-4 w-4" /></a>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => {
                const itemKey = `${item.media}-${item.title}`;
                const isExpanded = expandedItem === itemKey;
                return (
                  <article key={itemKey} className={`flex flex-col overflow-hidden rounded-3xl border bg-white transition hover:shadow-[0_18px_40px_rgba(17,17,17,0.08)] ${cardBorder}`}>
                    <button
                      type="button"
                      onClick={() => setLightbox(item)}
                      title="View full size"
                      className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-[#ECE8DF]"
                    >
                      {item.mediaType === "image" ? (
                        <img src={item.media} alt={item.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                      ) : (
                        <video src={item.media} className="h-full w-full object-cover" muted playsInline loop preload="metadata" />
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] shadow-sm backdrop-blur">
                        {item.category}
                      </span>
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur transition group-hover:bg-black/80">
                        {item.mediaType === "video" ? <Camera className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
                        {item.preview ? "Category preview" : item.mediaType === "video" ? "Play clip" : "View photo"}
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="text-base font-bold leading-snug tracking-[-0.02em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>{item.title}</h2>
                      <p className="mt-2 flex-1 text-sm leading-6 text-[#4A4A4A]">{item.caption}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#7C746C]">
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" style={{ color: gold }} /> {item.shippedFrom}</span>
                        <span className="inline-flex items-center gap-1.5">
                          {inferFreightMode(item.timeline) === "Air freight" ? <Plane className="h-3.5 w-3.5" style={{ color: gold }} /> : <Ship className="h-3.5 w-3.5" style={{ color: gold }} />}
                          {item.timeline}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedItem((current) => (current === itemKey ? null : itemKey))}
                        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-bold text-[#8A6D14] transition hover:text-[#C9A227]"
                      >
                        {isExpanded ? "Hide details" : "View details"}
                        <ArrowRight className={classNames("h-4 w-4 transition-transform", isExpanded && "rotate-90")} />
                      </button>
                      {isExpanded ? (
                        <div className="mt-4 grid gap-2 rounded-2xl border border-[#E5E2DA] bg-[#FAFAF8] p-4 text-sm leading-6 text-[#4A4A4A]">
                          <p>{buildProjectInsight(item)}</p>
                          <div><span className="font-semibold text-[#111111]">Origin:</span> {item.shippedFrom}</div>
                          <div><span className="font-semibold text-[#111111]">Timeline:</span> {item.timeline}</div>
                          <div><span className="font-semibold text-[#111111]">Proof:</span> {item.preview ? "Project media coming soon" : item.mediaType === "video" ? "Video from the shipment or handoff stage" : "Image from the shipment or inspection stage"}</div>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
        >
          <div className="relative max-h-full w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close preview"
              className="absolute -top-12 right-0 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Close <Check className="h-3.5 w-3.5" />
            </button>
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-black">
              {lightbox.mediaType === "image" ? (
                <img src={lightbox.media} alt={lightbox.alt} className="max-h-[70vh] w-full object-contain" />
              ) : (
                <video src={lightbox.media} className="max-h-[70vh] w-full" controls autoPlay muted playsInline loop />
              )}
            </div>
            <div className="mt-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A227]">{lightbox.preview ? "Category preview" : lightbox.category}</div>
              <div className="mt-1 text-base font-bold" style={{ fontFamily: "'Sora', sans-serif" }}>{lightbox.title}</div>
              <p className="mt-1.5 text-sm leading-6 text-white/80">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export function TestimonialsPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Written reviews, proof media, customer visuals, and success stories in one trust <span style={{ color: gold }}>section.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              BuySmart has a 5.0 rating on Google from verified customers. Read what buyers are saying about their experience.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_18px_48px_rgba(17,17,17,0.08)] ${cardBorder}`}>
              <div className="text-xs uppercase tracking-[0.18em]" style={{ color: gold }}>Google rating</div>
              <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-3 text-6xl font-bold tracking-[-0.05em] text-[#111111]">5.0</div>
              <div className="mt-3 flex gap-1.5">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />)}</div>
              <p className="mt-4 text-sm leading-7 text-[#4A4A4A]">A visible Google rating helps anchor the rest of the testimonial proof in something customers recognise instantly.</p>
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#111111]">View business profile <ArrowRight className="h-4 w-4" style={{ color: gold }} /></a>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {writtenTestimonials.map((item) => (
                <div key={item.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                  <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">{item.name}</div>
                  <div className="mt-2 text-lg font-semibold text-[#111111]">{item.title}</div>
                  <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{item.quote}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-[#FAFAF8] py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              WhatsApp screenshot images, customer visuals, and trust <span style={{ color: gold }}>documentation.</span>
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {testimonialMedia.map((item) => (
              <div key={item.title} className={`flex flex-col overflow-hidden rounded-[28px] border bg-white shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                <div className="relative aspect-[4/3] w-full bg-[#ECE8DF]">
                  {item.mediaType === "video" ? (
                    <video
                      src={item.image}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <img src={item.image} alt={item.alt} className="h-full w-full object-cover" />
                      {item.image.includes("Review 1") ? <div className="absolute inset-x-0 top-0 h-20 bg-white/50 backdrop-blur-md" /> : null}
                    </>
                  )}
                </div>
                <div className="p-5">
                  <div className="text-lg font-semibold text-[#111111]">{item.title}</div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Slightly longer-form stories that explain what was <span style={{ color: gold }}>solved.</span>
            </h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {successStories.map((story) => (
              <div key={story.title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white" style={{ color: gold }}><ImageIcon className="h-5 w-5" /></div>
                <div className="mt-5 text-lg font-semibold text-[#111111]">{story.title}</div>
                <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{story.story}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function FaqPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Answers to the most common customer questions, marked up for <span style={{ color: gold }}>search.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              Get answers to the most common questions about shipping, payments, customs, and ordering directly. No need to wait for a reply.
            </p>
          </div>
          <FaqList items={faqItems} />
        </Container>
      </section>

    </main>
  );
}

export function BlogPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Tips, updates, and honest buying guides from people who actually do <span style={{ color: gold }}>this.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              Explore our latest thoughts on shipping, sourcing, and buying safely.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {blogPosts.map((post) => {
              return (
              <div key={post.slug} className={`group rounded-[28px] border bg-[#FAFAF8] shadow-[0_10px_24px_rgba(17,17,17,0.03)] overflow-hidden flex flex-col transition-shadow hover:shadow-[0_14px_34px_rgba(17,17,17,0.06)] ${cardBorder}`}>
                <div className="relative overflow-hidden bg-[#111111]">
                  <div className="aspect-[16/10] w-full">
                    <img src={post.image} alt={post.title} className="h-full w-full object-cover opacity-80 transition-transform duration-[800ms] ease-out group-hover:scale-105" loading="lazy" />
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">{post.category}</div>
                  <div className="mt-3 text-xl font-semibold text-[#111111] line-clamp-2" title={post.title}>{post.title}</div>
                  <p className="mt-3 text-sm leading-7 text-[#4A4A4A] line-clamp-3">{post.excerpt}</p>
                  <div className="mt-auto pt-4">
                    <div className="text-xs font-medium text-[#7C746C]">{post.date} · {post.readTime}</div>
                    <a 
                      href={`/blog/${post.slug}`} 
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          onNavigate(`/blog/${post.slug}`);
                        }
                      }}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: gold }}
                    >
                      Read article <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            )})}
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function BlogPostPage({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post) {
    return (
      <main className="bg-[#FAFAF8]">
        <section className="py-24">
          <Container>
            <SectionHeading eyebrow="Blog" title="Post not found." body="This article could not be found. It may have been removed or the link may be incorrect." />
          </Container>
        </section>
      </main>
    );
  }
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="max-w-4xl">
          <div className="group relative mb-10 overflow-hidden rounded-[28px] bg-[#111111] shadow-[0_18px_48px_rgba(17,17,17,0.08)]">
            <div className="aspect-[16/9] w-full">
              <img src={post.image} alt={post.title} className="h-full w-full object-cover opacity-80 transition-transform duration-[800ms] ease-out group-hover:scale-105" loading="lazy" />
            </div>
          </div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#7C746C]">{post.category}</div>
          <h1 style={{ fontFamily: "'Sora', sans-serif" }} className="mt-4 text-[clamp(2.3rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#111111]">{post.title}</h1>
          <div className="mt-4 text-sm font-medium text-[#7C746C]">{post.date} · {post.readTime}</div>
          <div className="mt-8 grid gap-6">
            {post.body.map((paragraph, idx) => {
              // Parse simple markdown
              if (paragraph.startsWith("## ")) {
                return <h2 key={idx} style={{ fontFamily: "'Sora', sans-serif" }} className="mt-6 text-2xl font-bold text-[#111111]">{paragraph.replace("## ", "")}</h2>;
              }
              if (paragraph.startsWith("### ")) {
                return <h3 key={idx} style={{ fontFamily: "'Sora', sans-serif" }} className="mt-4 text-xl font-bold text-[#111111]">{paragraph.replace("### ", "")}</h3>;
              }
              if (paragraph.startsWith("- ")) {
                return (
                  <div key={idx} className="flex gap-3 text-base leading-8 text-[#4A4A4A]">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A227]" />
                    <span>
                      {paragraph.replace("- ", "").split(/(\*\*.*?\*\*)/g).map((part, i) => 
                        part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-[#111111]">{part.slice(2, -2)}</strong> : part
                      )}
                    </span>
                  </div>
                );
              }
              if (paragraph.startsWith("> ")) {
                return (
                  <blockquote key={idx} className="border-l-4 border-[#C9A227] bg-[#FAFAF8] p-5 italic text-lg text-[#111111]">
                    {paragraph.replace("> ", "")}
                  </blockquote>
                );
              }
              return (
                <p key={idx} className="text-base leading-8 text-[#4A4A4A]">
                  {paragraph.split(/(\*\*.*?\*\*)/g).map((part, i) => 
                    part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-[#111111]">{part.slice(2, -2)}</strong> : part
                  )}
                </p>
              );
            })}
          </div>
          <div className="mt-16">
            <NewsletterSignup inline title="Stay updated" body="Get new buying guides, importation tips, shipping updates, and market trends in your inbox." />
          </div>
        </Container>
      </section>

    </main>
  );
}

export function CookiePolicyPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="max-w-4xl">
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              How BuySmart uses cookies and similar <span style={{ color: gold }}>technologies.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              This page explains what cookies and tracking technologies we use, what each does, and how you can control them.
            </p>
          </div>
          <div className="grid gap-5">
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="text-lg font-semibold text-[#111111]">What are cookies?</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                Cookies are small text files stored on your device by your browser. They help websites remember your
                preferences, understand how the site is used, and deliver relevant advertising. BuySmart also uses similar
                technologies such as pixels and local storage for the same purposes.
              </p>
            </div>
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="text-lg font-semibold text-[#111111]">Essential</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                These are required for the site to function. They include session management for the chat assistant,
                form handling for quote requests, and the cookie consent preference itself — which is stored in local
                storage, not a cookie, so no prior consent is needed to record your choice.
              </p>
            </div>
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="text-lg font-semibold text-[#111111]">Analytics — Google Analytics (GA4)</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                GA4 collects anonymised data about how visitors navigate the site, which pages are most popular, and
                where traffic comes from. This helps us improve the site experience. No personally identifiable
                information is sent to Google Analytics. This is only loaded if you consent to analytics cookies.
              </p>
            </div>
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="text-lg font-semibold text-[#111111]">Marketing — Meta Pixel and TikTok Pixel</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                Meta (Facebook) and TikTok pixels allow us to measure the performance of our ad campaigns and show
                relevant advertisements to people who have visited the site. These pixels may set cookies on your
                device and share limited browsing activity with Meta and TikTok respectively. These are only loaded
                if you consent to marketing cookies.
              </p>
            </div>
            <div className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
              <div className="text-lg font-semibold text-[#111111]">Your rights under NDPR</div>
              <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">
                BuySmart operates in compliance with the Nigeria Data Protection Regulation (NDPR). You have the right
                to withdraw or change your consent at any time by clearing your browser cookies and local storage, or
                by using the consent banner which will reappear after consent is reset. For more information about how
                we handle your data, see our{" "}
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, "", "/privacy-policy");
                    window.dispatchEvent(new PopStateEvent("popstate"));
                  }}
                  className="font-semibold underline underline-offset-2 transition hover:no-underline"
                  style={{ color: gold }}
                >
                  Privacy Policy
                </a>.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

export function PrivacyPage() {
  return (
    <main className="bg-[#FAFAF8]">
      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container className="max-w-4xl">
          <div className="mb-10">
            <h2 className="text-[clamp(2.3rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
              A clear privacy page for quote forms, newsletter collection, and ad <span style={{ color: gold }}>pixels.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4A4A4A]">
              BuySmart collects only the information you choose to share through quote requests or newsletter signup. Here is how it is used and protected.
            </p>
          </div>
          <div className="grid gap-5">
            {[
              ["What we collect", "BuySmart may collect your name, phone number, WhatsApp number, email address, product links, uploaded reference images, and any other details you choose to share through the quote form or newsletter signup."],
              ["How we use it", "This information is used to respond to quote requests, provide sourcing and shipping updates, improve customer support, and send newsletter updates where you have chosen to subscribe."],
              ["Marketing and analytics", "The site is designed to support Google Analytics, Meta Pixel, TikTok Pixel, and Google Search Console. These tools may collect usage data to help improve marketing performance and site quality when configured."],
              ["Sharing and retention", "BuySmart should only share customer information where needed to provide the requested service, meet legal obligations, or work with trusted operational partners such as shipping or procurement contacts."],
              ["Your choices", "You can request updates, corrections, or removal of your information where legally permitted. Newsletter subscribers can unsubscribe at any time."],
            ].map(([title, body]) => (
              <div key={title} className={`rounded-[28px] border bg-[#FAFAF8] p-6 shadow-[0_10px_24px_rgba(17,17,17,0.03)] ${cardBorder}`}>
                <div className="text-lg font-semibold text-[#111111]">{title}</div>
                <p className="mt-3 text-sm leading-7 text-[#4A4A4A]">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}

export function CompanyPolicyPage() {
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "shared" | "error">("idle");

  const handleDownloadPdf = async () => {
    setPdfGenerating(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      // Helper to check if we need a new page
      const checkPageBreak = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const addText = (text: string, options: { fontSize?: number; fontStyle?: string; color?: [number, number, number]; maxWidth?: number } = {}) => {
        const { fontSize = 11, fontStyle = "normal", color = [0, 0, 0], maxWidth = contentWidth } = options;
        doc.setFontSize(fontSize);
        doc.setFont("helvetica", fontStyle);
        doc.setTextColor(...color);
        const lines = doc.splitTextToSize(text, maxWidth);
        checkPageBreak(lines.length * (fontSize * 0.5) + 2);
        doc.text(lines, margin, y);
        y += lines.length * (fontSize * 0.5) + 2;
      };

      const addHeading = (text: string, level: 1 | 2 = 1) => {
        const isH1 = level === 1;
        checkPageBreak(isH1 ? 25 : 20);
        addText(text, { fontSize: isH1 ? 18 : 14, fontStyle: "bold", color: [17, 17, 17] });
        y += 4;
        if (isH1) {
          doc.setDrawColor(201, 162, 39);
          doc.setLineWidth(0.5);
          doc.line(margin, y, pageWidth - margin, y);
          y += 8;
        }
      };

      const addBullet = (text: string) => {
        addText(`• ${text}`, { fontSize: 11, maxWidth: contentWidth - 8 });
      };

      // Logo - try to load from public folder, fallback to text
      let logoLoaded = false;
      try {
        // Fetch the logo as base64 to embed in PDF
        const logoResponse = await fetch("/brand/logo.png");
        if (logoResponse.ok) {
          const blob = await logoResponse.blob();
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
            reader.readAsDataURL(blob);
          });
          doc.addImage(base64, "PNG", margin, y, 30, 30);
          logoLoaded = true;
        }
      } catch (e) {
        // Ignore, will use text fallback
      }
      
      if (!logoLoaded) {
        addText("BuySmart Procurement Limited", { fontSize: 22, fontStyle: "bold", color: [201, 162, 39] });
        y += 4;
      } else {
        y += 35;
      }

      // Title
      addText("Company Policy", { fontSize: 16, fontStyle: "bold", color: [17, 17, 17] });
      y += 8;

      // Section 1: About Our Procurement Process
      addHeading("About Our Procurement Process");
      [
        "BuySmart Procurement Limited sources directly from verified Chinese factories and local wholesale markets.",
        "Our procurement process is different from retail shopping platforms.",
        "Every order is handled individually, with supplier verification, quality checks, and accountability throughout the procurement process.",
        "Our pricing, shipping, and policies are based on professional sourcing standards, not the practices of third-party shopping platforms.",
      ].forEach(addBullet);
      y += 4;

      // Section 2: Before You Place Your Order
      addHeading("Before You Place Your Order");
      [
        "Please avoid making assumptions based on previous experiences with other agents or online shopping platforms.",
        "Every procurement company has its own sourcing process, pricing structure, shipping method, and business policies.",
        "Kindly allow us to explain how our process works before comparing it with another service.",
        "This helps us provide accurate information and serve you better.",
      ].forEach(addBullet);
      y += 4;

      // Section 3: Order Specifications Requirement
      addHeading("Order Specifications Requirement");
      addText(
        "To avoid mismatched or incorrect orders, customers must provide exact specifications of the item they want (size, color, model, quantity, brand, etc.) and must send clear reference pictures of the exact item before the order is confirmed. BuySmart is not liable for orders that do not match the original request if the customer failed to provide complete specifications and images at the time of ordering. Changes after sourcing has begun may incur additional cost or delay.",
        { fontSize: 11 }
      );
      y += 4;

      // Section 4: Shipping Charges
      addHeading("Shipping Charges");
      [
        "Every item is charged shipping based on its actual final weight or volume after export packing.",
        "Combining orders into one shipment does not mean items are packed inside one another or shipped free of charge.",
        "Final shipping charges are calculated after the cargo reaches the freight warehouse and is weighed.",
        "Estimates provided before shipment are subject to increase or decrease.",
        "Customers will receive a proper receipt or invoice from BuySmart Procurement Limited for every payment made.",
        "Any documents received from Chinese suppliers are for manual or instructions purposes only and are not payment receipts.",
        "By placing an order with BuySmart Procurement Limited, the customer acknowledges and accepts this shipping policy.",
      ].forEach(addBullet);
      y += 4;

      // Section 5: Payment Terms
      addHeading("Payment Terms");
      [
        "A deposit is required before sourcing begins. The minimum deposit starts from 50 percent and may be higher depending on product risk.",
        "The final balance must be paid in full before dispatch, warehouse release, or final delivery unless BuySmart approves a written exception.",
        "Payment options are confirmed at quotation stage and may include bank transfer and other agreed channels.",
        "Late or missed payments can pause procurement, release, and shipping. Repeated default may lead to cancellation and deduction of non-recoverable costs.",
      ].forEach(addBullet);
      y += 4;

      // Section 6: Order Cancellation & Refunds
      addHeading("Order Cancellation & Refunds");
      [
        "Cancellations before procurement starts are accepted with a full refund of the deposit.",
        "Once sourcing has begun, the deposit covers supplier commitments, inspection costs, and administrative work, and is non-refundable.",
        "If goods have been purchased or shipped, cancellation is not possible. Refunds after dispatch are only considered where BuySmart fails to deliver the agreed specification due to our error.",
        "Refund amounts are reviewed after deducting supplier fees, exchange impact, logistics costs, and any other non-recoverable commitments already made on the order.",
      ].forEach(addBullet);
      y += 4;

      // Section 7: Delivery Timelines & Delays
      addHeading("Delivery Timelines & Delays");
      [
        "Air freight timelines are approximately 10 to 15 working days after shipment. Sea freight is approximately 8 to 12 weeks depending on the shipping schedule.",
        "Timelines begin after shipment, not after payment. Customs clearance, port congestion, public holidays, and carrier delays are outside BuySmart's control.",
        "BuySmart provides updates through the agreed communication channel once goods are dispatched. We are not liable for delays caused by customs, logistics carriers, or force majeure events.",
      ].forEach(addBullet);
      y += 4;

      // Section 8: Damaged or Lost Goods
      addHeading("Damaged or Lost Goods");
      [
        "Customers must report damage or loss within 48 hours of delivery with clear photos and delivery documentation.",
        "If damage is due to BuySmart's error (incorrect specification, missing inspection), we handle the resolution directly with the customer.",
        "Damage occurring during carrier transit or customs handling is subject to the carrier's liability terms. BuySmart will assist with claims but is not the liable party.",
        "Items shipped without prior inspection at the customer's request are accepted at the customer's own risk.",
      ].forEach(addBullet);
      y += 4;

      // Section 9: Dispute Resolution
      addHeading("Dispute Resolution");
      [
        "Any dispute arising from an order will first be addressed through direct negotiation between the customer and BuySmart Procurement Limited.",
        "If unresolved, the matter shall be referred to mediation under the rules of the Lagos Court of Arbitration or a mutually agreed mediator in Lagos, Nigeria.",
        "Failing mediation, the dispute shall be submitted to the exclusive jurisdiction of the courts of Lagos State, Nigeria.",
      ].forEach(addBullet);
      y += 4;

      // Section 10: Contact for Complaints
      addHeading("Contact for Complaints");
      addText("For complaints or policy inquiries, contact us at:");
      y += 2;
      addText("Phone: 0810 013 0714 (call or WhatsApp)");
      addText("Email: buysmartprocurementlimited@gmail.com");
      addText("Address: 6 Bassey Street, Egbeda, Lagos 100276, Nigeria");
      addText("We aim to acknowledge complaints within 24 hours and provide a resolution timeline within 5 working days.");

      // Signed closing
      checkPageBreak(30);
      y += 10;
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.3);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
      addText("Signed,", { fontSize: 11, fontStyle: "italic", color: [74, 74, 74] });
      y += 6;
      addText("Management, BuySmart Procurement Limited", { fontSize: 11, fontStyle: "bold", color: [17, 17, 17] });

      // Footer with contact info
      checkPageBreak(25);
      y += 15;
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.3);
      doc.line(margin, y, pageWidth - margin, y);
      y += 5;
      addText("BuySmart Procurement Limited", { fontSize: 9, fontStyle: "bold", color: [74, 74, 74] });
      addText("6 Bassey Street, Egbeda, Lagos 100276, Nigeria", { fontSize: 8, color: [124, 116, 108] });
      addText("Phone: 0810 013 0714 (call or WhatsApp) | Email: buysmartprocurementlimited@gmail.com", { fontSize: 8, color: [124, 116, 108] });

      doc.save("BuySmart-Company-Policy.pdf");
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const title = "BuySmart Company Policy";
    const text = "Read BuySmart Procurement Limited's company policy";

    if (navigator.share && navigator.canShare({ title, text, url })) {
      try {
        await navigator.share({ title, text, url });
        setShareStatus("shared");
        setTimeout(() => setShareStatus("idle"), 3000);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setShareStatus("error");
          setTimeout(() => setShareStatus("idle"), 3000);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setShareStatus("copied");
        setTimeout(() => setShareStatus("idle"), 3000);
      } catch (error) {
        setShareStatus("error");
        setTimeout(() => setShareStatus("idle"), 3000);
      }
    }
  };

  return (
    <main className="bg-[#FAFAF8]">
      {/* Hero Section with Image and Title Overlay */}
      <section className="relative overflow-hidden border-b border-[#EFEAE1] w-full min-h-[42rem] lg:min-h-[44rem] xl:min-h-[48rem]">
        <img
          src="https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1920&q=80"
          alt="Business handshake representing agreement and partnership"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0" style={{
          background: `
            linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%),
            linear-gradient(to right, rgba(0,0,0,0.35) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.35) 100%)
          `
        }} />
        
        <Container className="relative z-10 py-14 lg:py-20">
          <div className="max-w-2xl text-white">
            <h1 style={{ fontFamily: "'Sora', sans-serif", color: "white" }} className="text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
              Company <span style={{ color: gold }}>Policy</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#F0F0F0]">
              Our policies are built on professional sourcing standards. Please read each section carefully before placing an order.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#EFEAE1] bg-white py-8 lg:py-12">
        <Container>
          <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleDownloadPdf}
              disabled={pdfGenerating}
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
              style={{ backgroundColor: gold }}
            >
              <Download className="h-4 w-4" />
              {pdfGenerating ? "Generating..." : "Download Policy (PDF)"}
            </button>
            <button
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C9A227] bg-transparent px-6 py-3 text-sm font-semibold transition hover:bg-[#C9A227]/10 hover:text-[#C9A227]"
              style={{ color: gold }}
            >
              <Share2 className="h-4 w-4" />
              {shareStatus === "copied" ? "Link Copied" : shareStatus === "shared" ? "Shared" : "Share Policy"}
            </button>
          </div>

          <div className="max-w-4xl mx-auto space-y-12">
            <div>
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                About Our Procurement Process
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>BuySmart Procurement Limited sources directly from verified Chinese factories and local wholesale markets.</p>
                <p>Our procurement process is different from retail shopping platforms.</p>
                <p>Every order is handled individually, with supplier verification, quality checks, and accountability throughout the procurement process.</p>
                <p>Our pricing, shipping, and policies are based on professional sourcing standards, not the practices of third-party shopping platforms.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Before You Place Your Order
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Please avoid making assumptions based on previous experiences with other agents or online shopping platforms.</p>
                <p>Every procurement company has its own sourcing process, pricing structure, shipping method, and business policies.</p>
                <p>Kindly allow us to explain how our process works before comparing it with another service.</p>
                <p>This helps us provide accurate information and serve you better.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Order Specifications Requirement
              </h2>
              <div className="mt-6 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>To avoid mismatched or incorrect orders, customers must provide exact specifications of the item they want (size, color, model, quantity, brand, etc.) and must send clear reference pictures of the exact item before the order is confirmed. BuySmart is not liable for orders that do not match the original request if the customer failed to provide complete specifications and images at the time of ordering. Changes after sourcing has begun may incur additional cost or delay.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Shipping Charges
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Every item is charged shipping based on its actual final weight or volume after export packing.</p>
                <p>Combining orders into one shipment does not mean items are packed inside one another or shipped free of charge.</p>
                <p>Final shipping charges are calculated after the cargo reaches the freight warehouse and is weighed.</p>
                <p>Estimates provided before shipment are subject to increase or decrease.</p>
                <p>Customers will receive a proper receipt or invoice from BuySmart Procurement Limited for every payment made.</p>
                <p>Any documents received from Chinese suppliers are for manual or instructions purposes only and are not payment receipts.</p>
                <p>By placing an order with BuySmart Procurement Limited, the customer acknowledges and accepts this shipping policy.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Payment Terms
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>A deposit is required before sourcing begins. The minimum deposit starts from 50 percent and may be higher depending on product risk.</p>
                <p>The final balance must be paid in full before dispatch, warehouse release, or final delivery unless BuySmart approves a written exception.</p>
                <p>Payment options are confirmed at quotation stage and may include bank transfer and other agreed channels.</p>
                <p>Late or missed payments can pause procurement, release, and shipping. Repeated default may lead to cancellation and deduction of non-recoverable costs.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Order Cancellation & Refunds
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Cancellations before procurement starts are accepted with a full refund of the deposit.</p>
                <p>Once sourcing has begun, the deposit covers supplier commitments, inspection costs, and administrative work, and is non-refundable.</p>
                <p>If goods have been purchased or shipped, cancellation is not possible. Refunds after dispatch are only considered where BuySmart fails to deliver the agreed specification due to our error.</p>
                <p>Refund amounts are reviewed after deducting supplier fees, exchange impact, logistics costs, and any other non-recoverable commitments already made on the order.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Delivery Timelines & Delays
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Air freight timelines are approximately 10 to 15 working days after shipment. Sea freight is approximately 8 to 12 weeks depending on the shipping schedule.</p>
                <p>Timelines begin after shipment, not after payment. Customs clearance, port congestion, public holidays, and carrier delays are outside BuySmart's control.</p>
                <p>BuySmart provides updates through the agreed communication channel once goods are dispatched. We are not liable for delays caused by customs, logistics carriers, or force majeure events.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Damaged or Lost Goods
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Customers must report damage or loss within 48 hours of delivery with clear photos and delivery documentation.</p>
                <p>If damage is due to BuySmart's error (incorrect specification, missing inspection), we handle the resolution directly with the customer.</p>
                <p>Damage occurring during carrier transit or customs handling is subject to the carrier's liability terms. BuySmart will assist with claims but is not the liable party.</p>
                <p>Items shipped without prior inspection at the customer's request are accepted at the customer's own risk.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Dispute Resolution
              </h2>
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>Any dispute arising from an order will first be addressed through direct negotiation between the customer and BuySmart Procurement Limited.</p>
                <p>If unresolved, the matter shall be referred to mediation under the rules of the Lagos Court of Arbitration or a mutually agreed mediator in Lagos, Nigeria.</p>
                <p>Failing mediation, the dispute shall be submitted to the exclusive jurisdiction of the courts of Lagos State, Nigeria.</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#ECE8DF]">
              <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                Contact for Complaints
              </h2>
              <div className="mt-6 space-y-3 text-[16px] leading-relaxed text-[#4A4A4A]">
                <p>For complaints or policy inquiries, contact us at:</p>
                <p>Phone: 0810 013 0714 (call or WhatsApp)</p>
                <p>Email: buysmartprocurementlimited@gmail.com</p>
                <p>Address: 6 Bassey Street, Egbeda, Lagos 100276, Nigeria</p>
                <p>We aim to acknowledge complaints within 24 hours and provide a resolution timeline within 5 working days.</p>
              </div>
            </div>

            {/* Signed closing line */}
            <div className="pt-12 border-t border-[#ECE8DF]">
              <div className="max-w-xl mx-auto text-center">
                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#ECE8DF]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-4" style={{ color: "#7C746C" }}>SIGNED</span>
                  </div>
                </div>
                <p className="text-base italic text-[#111111]" style={{ fontFamily: "'Sora', sans-serif", letterSpacing: "0.02em" }}>
                  Management,<br />
                  <span className="font-medium">BuySmart Procurement Limited</span>
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <ContactSection compact />
    </main>
  );
}
