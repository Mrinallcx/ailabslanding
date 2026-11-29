import { SITE_URL } from "@/lib/site-url";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "LCX AI Labs",
      alternateName: ["LCX.ai", "AI Labs by LCX"],
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/img/logo-512.png`,
        width: 512,
        height: 512,
      },
      image: `${SITE_URL}/assets/img/og.png`,
      description:
        "LCX AI Labs is the AI innovation unit of LCX. Intelligent finance infrastructure for humans and agents: AI trading, LCX Liberty DEX, developer infrastructure and PayAgent.",
      slogan: "The Financial Layer for Autonomous AI.",
      foundingDate: "2025-03",
      parentOrganization: {
        "@id": "https://lcx.com/#organization",
      },
      knowsAbout: [
        "Artificial intelligence",
        "Superintelligence",
        "Autonomous AI agents",
        "AI agent payments",
        "Crypto payments",
        "Model Context Protocol (MCP)",
        "AI trading",
        "Decentralized finance (DeFi)",
        "Tokenization",
        "Real-world assets (RWA)",
        "Blockchain",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "LCX AI Labs",
      alternateName: "LCX.ai",
      description:
        "LCX AI Labs is the AI innovation unit of LCX. Intelligent finance infrastructure for humans and agents: AI trading, LCX Liberty DEX, developer infrastructure and PayAgent.",
      inLanguage: "en",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "LCX AI Labs | The Financial Layer for Autonomous AI",
      headline: "The Financial Layer for Autonomous AI.",
      description:
        "LCX AI Labs is the AI innovation unit of LCX. Intelligent finance infrastructure for humans and agents: AI trading, LCX Liberty DEX, developer infrastructure and PayAgent.",
      inLanguage: "en",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      about: {
        "@id": `${SITE_URL}/#organization`,
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/img/og.png`,
        width: 1024,
        height: 701,
      },
    },
  ],
};

export function SeoJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}