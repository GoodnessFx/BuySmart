import { useEffect, useMemo, useState } from "react";
import { analyticsConfig, faqItems, galleryItems, SITE_URL, socialLinks } from "./content";
import { BackToTopButton, FloatingWhatsAppButton } from "./assistant";
import { BuySmartAiFloatingButton, BuySmartAiPage } from "./buysmart-ai";
import { Footer, Header, AnnouncementBar, normalizePath, routeMeta, setMetaTag, upsertLink } from "./layout";
import {
  AboutUsPage,
  BlogPage,
  BlogPostPage,
  CompanyPolicyPage,
  CompanyProfilePage,
  ContactPage,
  CookiePolicyPage,
  EstimatorPage,
  FaqPage,
  HomePage,
  HowItWorksPage,
  InstallmentPage,
  PrivacyPage,
  RequestCentrePage,
  ProjectsPage,
  ServicesPage,
  ShippingPage,
  TestimonialsPage,
  VerifiedLagosPage,
  WhoItsForPage,
  WhyChoosePage,
} from "./pages";
import { getPostBySlug } from "./blog";
import { CookieConsent, getConsent } from "./cookie-consent";
import { ShipmentList } from "./components/shipments/ShipmentList";
import { PublicTrackingPage } from "./components/shipments/PublicTrackingPage";
import { ChinenyeTrackingPage } from "./components/shipments/ChinenyeTrackingPage";
import { SettingsScreen } from "./components/settings/SettingsScreen";
import { OfflineBanner } from "./components/offline/OfflineBanner";
import LoginPage from "./components/auth/LoginPage";
import { AdminDashboard } from "./components/auth/AdminDashboard";
import { PublicInvoicePage } from "./components/invoice/PublicInvoicePage";
import { ClientDashboard } from "./components/auth/ClientDashboard";
import { getTawkConfig } from "./lib/auth";
import { seedChinenye } from "./lib/chinenye-seed";
import ReviewPage from "./components/ReviewPage";
import ReviewAdminPage from "./components/auth/ReviewAdminPage";
import { InstallPrompt } from "./components/InstallPrompt";
import TrainingLandingPage from "./components/TrainingLandingPage";
import { InvoiceGeneratorApp } from "./components/invoice/InvoiceGeneratorApp";
import { startSiteAnalytics, trackPageView } from "./lib/analytics";


function buildLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "BuySmart Procurement Limited",
    url: SITE_URL,
    image: `${SITE_URL}/brand/logo.png`,
    telephone: "+2348100130714",
    email: "buysmartprocurementlimited@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "6 Bassey Street, Egbeda",
      addressLocality: "Lagos",
      addressCountry: "NG",
    },
    sameAs: socialLinks.filter((item) => item.enabled).map((item) => item.url),
  };
}

function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

function buildProjectsSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: galleryItems
      .filter((item) => item.mediaType === "image")
      .map((item, index) => ({
        "@type": "Product",
        position: index + 1,
        name: item.title,
        description: item.caption,
        category: item.category,
        image: `${SITE_URL}${item.media}`,
        brand: {
          "@type": "Brand",
          name: "BuySmart Procurement Limited",
        },
      })),
  };
}

function injectCategory(category: "analytics" | "marketing") {
  if (category === "analytics" && analyticsConfig.ga4Id && !document.head.querySelector(`script[data-ga4="${analyticsConfig.ga4Id}"]`)) {
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.ga4Id}`;
    gaScript.dataset.ga4 = analyticsConfig.ga4Id;
    document.head.appendChild(gaScript);

    const gaInline = document.createElement("script");
    gaInline.dataset.ga4Inline = analyticsConfig.ga4Id;
    gaInline.text = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${analyticsConfig.ga4Id}');`;
    document.head.appendChild(gaInline);
  }

  if (category === "marketing") {
    if (analyticsConfig.metaPixelId && !document.head.querySelector(`script[data-meta-pixel="${analyticsConfig.metaPixelId}"]`)) {
      const metaPixel = document.createElement("script");
      metaPixel.dataset.metaPixel = analyticsConfig.metaPixelId;
      metaPixel.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
      (window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${analyticsConfig.metaPixelId}');
      fbq('track', 'PageView');`;
      document.head.appendChild(metaPixel);
    }

    if (analyticsConfig.tikTokPixelId && !document.head.querySelector(`script[data-tiktok-pixel="${analyticsConfig.tikTokPixelId}"]`)) {
      const tikTokPixel = document.createElement("script");
      tikTokPixel.dataset.tiktokPixel = analyticsConfig.tikTokPixelId;
      tikTokPixel.text = `!function (w, d, t) {
        w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
        ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
        ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
        for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
        ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;
        ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=document.createElement("script");
        o.type="text/javascript";o.async=!0;o.src=r+"?sdkid="+e+"&lib="+t;
        var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
        ttq.load('${analyticsConfig.tikTokPixelId}');
        ttq.page();
      }(window, document, 'ttq');`;
      document.head.appendChild(tikTokPixel);
    }
  }
}

function injectAllowedScripts() {
  const consent = getConsent();
  if (!consent) return;

  if (consent.analytics) injectCategory("analytics");
  if (consent.marketing) injectCategory("marketing");

  if (analyticsConfig.searchConsoleVerification) {
    setMetaTag("google-site-verification", analyticsConfig.searchConsoleVerification);
  }
}

function getInitialRoute(): string {
  if (typeof window === "undefined") return "/";
  try {
    if (window.location.hostname.toLowerCase().startsWith("invoice.")) return "/invoice-generator";
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has("num") || searchParams.has("invoice") || searchParams.has("receipt")) {
      return "/invoice";
    }
    const hash = window.location.hash || "";

    // Hash routes (#/invoice?num=..., #/track?track=...) are used by shareable
    // links because the fragment is never rewritten by the hosting server.
    if (hash.startsWith("#/")) {
      const hashRoute = hash.slice(2).split("?")[0].replace(/\/+$/, "");
      if (hashRoute) return normalizePath("/" + hashRoute);
    }

    if (hash.startsWith("#invoice")) return "/invoice";
    const path = normalizePath(window.location.pathname);
    if (path.startsWith("/invoice-generator")) return "/invoice-generator";
    if (path.startsWith("/invoice")) return "/invoice";
    return path;
  } catch {
    return normalizePath(window.location.pathname);
  }
}

export default function App() {
  // Run seed synchronously before first render so ClientDashboard's useEffect
  // always finds Chinenye's data already in localStorage when it loads state.
  seedChinenye();

  // Site analytics: one page view + presence heartbeat per route (never on admin pages).
  useEffect(() => {
    startSiteAnalytics();
  }, []);

  const [currentPath, setCurrentPath] = useState(getInitialRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "success" | "error">("idle");
  const [newsletterError, setNewsletterError] = useState("");

  useEffect(() => {
    const handlePopState = () => setCurrentPath(getInitialRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);


  useEffect(() => {
    injectAllowedScripts();
    const handler = () => injectAllowedScripts();
    window.addEventListener("consent-updated", handler);
    return () => window.removeEventListener("consent-updated", handler);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    // Hash routes such as #/invoice?num=... are application routes, not section anchors.
    if (!hash || hash.startsWith("#/")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    let target: Element | null = null;
    try {
      target = document.querySelector(hash);
    } catch {
      target = null;
    }

    if (target) {
      requestAnimationFrame(() => target?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [currentPath]);

  const activePost = currentPath.startsWith("/blog/") ? getPostBySlug(currentPath.replace("/blog/", "")) : null;

  const activeMeta = useMemo(() => {
    if (activePost) {
      return {
        title: `${activePost.title} | BuySmart Blog`,
        description: activePost.excerpt,
      };
    }

    return routeMeta[currentPath] ?? routeMeta["/"];
  }, [activePost, currentPath]);

  useEffect(() => {
    document.title = activeMeta.title;
    setMetaTag("description", activeMeta.description);
    setMetaTag("theme-color", "#FAFAF8");
    setMetaTag("og:title", activeMeta.title, true);
    setMetaTag("og:description", activeMeta.description, true);
    setMetaTag("og:type", activePost ? "article" : "website", true);
    setMetaTag("og:url", `${SITE_URL}${currentPath === "/" ? "" : currentPath}`, true);
    setMetaTag("og:image", `${SITE_URL}/brand/logo.png`, true);
    setMetaTag("twitter:card", "summary_large_image");
    setMetaTag("twitter:title", activeMeta.title);
    setMetaTag("twitter:description", activeMeta.description);
    upsertLink("canonical", `${SITE_URL}${currentPath === "/" ? "" : currentPath}`);
    upsertLink("icon", `${SITE_URL}/brand/favicon.png`);
    const invoiceHost = typeof window !== "undefined" && window.location.hostname.toLowerCase().startsWith("invoice.");
    upsertLink("manifest", `${SITE_URL}${currentPath === "/invoice-generator" || invoiceHost ? "/invoice-studio-manifest.json" : "/manifest.json"}`);

    const schemaId = "buysmart-schema";
    let schemaElement = document.getElementById(schemaId) as HTMLScriptElement | null;

    if (!schemaElement) {
      schemaElement = document.createElement("script");
      schemaElement.type = "application/ld+json";
      schemaElement.id = schemaId;
      document.head.appendChild(schemaElement);
    }

    const schemas: object[] = [buildLocalBusinessSchema()];

    if (currentPath === "/faq") {
      schemas.push(buildFaqSchema());
    }

    if (currentPath === "/recent-projects") {
      schemas.push(buildProjectsSchema());
    }

    if (activePost) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: activePost.title,
        description: activePost.excerpt,
        url: `${SITE_URL}/blog/${activePost.slug}`,
        author: {
          "@type": "Organization",
          name: "BuySmart Procurement Limited",
        },
      });
    }

    schemaElement.text = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
  }, [activeMeta.description, activeMeta.title, activePost, currentPath]);

  useEffect(() => {
    // Wait a tick so the page title effect above has run before the view is recorded.
    const timer = window.setTimeout(() => trackPageView(currentPath), 80);
    return () => window.clearTimeout(timer);
  }, [currentPath]);

  // Dynamic Tawk.to Live Desk injection when configured by Admin
  useEffect(() => {
    try {
      const config = getTawkConfig();
      if (config.propertyId && config.propertyId.trim() !== '') {
        const scriptId = 'tawk-live-desk-script';
        if (!document.getElementById(scriptId)) {
          const s1 = document.createElement('script');
          s1.id = scriptId;
          s1.async = true;
          s1.src = `https://embed.tawk.to/${config.propertyId.trim()}/${config.widgetId?.trim() || 'default'}`;
          s1.charset = 'UTF-8';
          s1.setAttribute('crossorigin', '*');
          document.head.appendChild(s1);
        }
      }
    } catch {}
  }, []);

  const navigate = (path: string) => {
    const normalized = normalizePath(path);
    if (normalized === currentPath) {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    window.history.pushState({}, "", normalized);
    setCurrentPath(normalized);
  };

  useEffect(() => {
    const handler = () => navigate("/request-quote");
    window.addEventListener("buysmartai:open", handler as EventListener);
    return () => window.removeEventListener("buysmartai:open", handler as EventListener);
  }, []);

  const renderPage = () => {
    if (currentPath.startsWith("/blog/")) {
      return <BlogPostPage slug={currentPath.replace("/blog/", "")} />;
    }

    switch (currentPath) {
      case "/services":
        return <ServicesPage />;
      case "/installment-plan":
        return <InstallmentPage />;
      case "/shipping-information":
        return <ShippingPage />;
      case "/shipment-cost-estimator":
        return <EstimatorPage />;
      case "/projects":
      case "/recent-projects":
        return <ProjectsPage />;
      case "/testimonials":
        return <TestimonialsPage />;
      case "/faq":
        return <FaqPage />;
      case "/blog":
        return <BlogPage onNavigate={navigate} />;
      case "/privacy-policy":
        return <PrivacyPage />;
      case "/review":
        return <ReviewPage />;
      case "/training":
        return <TrainingLandingPage />;
      case "/admin-reviews":
        return <ReviewAdminPage />;
      case "/why-choose-us":
        return <WhyChoosePage />;
      case "/who-its-for":
        return <WhoItsForPage onNavigate={navigate} />;
      case "/about-us":
        return <AboutUsPage onNavigate={navigate} />;
      case "/company-profile":
        return <CompanyProfilePage />;
      case "/verified-lagos":
        return <VerifiedLagosPage />;
      case "/how-it-works":
        return <HowItWorksPage />;
      case "/cookie-policy":
        return <CookiePolicyPage />;
      case "/contact":
        return <ContactPage />;
      case "/request-quote":
        return <BuySmartAiPage />;
      case "/request-centre":
        return <RequestCentrePage />;
      case "/shipments":
        return <ShipmentList />;
      case "/track/chinenye-esther-anoh":
      case "/track/chinenye":
        return <ChinenyeTrackingPage />;
      case "/track":
        return <PublicTrackingPage />;
      case "/settings":
        return <SettingsScreen />;
      case "/login":
        return <LoginPage />;
      case "/admin":
      case "/staff":
        return <AdminDashboard />;
      case "/client":
      case "/client/dashboard":
        return <ClientDashboard />;
      case "/invoice":
        return <PublicInvoicePage />;
      case "/invoice-generator":
        return <InvoiceGeneratorApp />;
      case "/company-policy":
        return <CompanyPolicyPage />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  // Portal routes: fullscreen, no site header/footer
  const isPortalRoute = currentPath === "/login" || currentPath === "/admin" || currentPath === "/staff" || currentPath === "/client" || currentPath === "/client/dashboard" || currentPath === "/invoice" || currentPath === "/invoice-generator" || currentPath === "/review" || currentPath === "/admin-reviews" || currentPath === "/training";

  if (isPortalRoute) {
    return (
      <div className="min-h-screen w-full" style={{ fontFamily: "'Inter', sans-serif" }}>
        {renderPage()}
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAFAF8]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AnnouncementBar onNavigate={navigate} />
      <Header currentPath={currentPath} onNavigate={navigate} onRequestQuote={() => navigate("/request-quote")} />
      {renderPage()}
      <OfflineBanner />
      <Footer onNavigate={navigate} />
      <BuySmartAiFloatingButton onClick={() => navigate("/request-quote")} />
      <FloatingWhatsAppButton />
      <BackToTopButton />
      <CookieConsent />
      <InstallPrompt />
    </div>
  );
}
