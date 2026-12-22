// Non-text configuration. All user-facing copy lives in src/content/{lang}.json.
// Image paths are bases: scripts/images.mjs builds {base}-{width}.{avif,webp} from src/images/.

export const PORTFOLIO = {
  name: "Turan Hürkan Ergünsu",
  shortName: "THE",
  portrait: "/img/portrait",
  cvUrl: "/cv/turan-hurkan-ergunsu-cv.pdf",
  email: "hurkan.ergunsu@gmail.com",
  phone: "+49 176 21822471",
  links: {
    linkedin: "https://de.linkedin.com/in/turan-h%C3%BCrkan-erg%C3%BCnsu-8b293a252",
    github: "https://github.com/HurkanErgunsu",
    instagram: "https://www.instagram.com/hurkanergunsu/",
    tiktok: null,
    facebook: null
  }
}

export const HOME_SECTION_IDS = [
  "experience",
  "skills",
  "education",
  "projects",
  "contact"
]

export const HOME_THEMES = {
  dark: {
    background: "#0b0f14",
    surface: "rgba(255,255,255,0.06)",
    text: "#f4f7fb",
    textMuted: "#9aa4b2",
    border: "rgba(255,255,255,0.12)",
    footerBg: "#070a0e",
    footerText: "#8b95a5",
    accent: "#3b82f6",
    accentSolid: "#2563eb", // fill behind white text (AA 5.2:1)
    accentHover: "#60a5fa",
    navBg: "rgba(11, 15, 20, 0.42)",
    navBorder: "rgba(255,255,255,0.12)",
    chipBg: "rgba(255,255,255,0.05)",
    chipBorder: "rgba(255,255,255,0.15)"
  },
  light: {
    background: "#f4f6f9",
    surface: "rgba(255,255,255,0.72)",
    text: "#0f172a",
    textMuted: "#64748b",
    border: "rgba(15,23,42,0.1)",
    footerBg: "#e8edf4",
    footerText: "#64748b",
    accent: "#2563eb",
    accentSolid: "#2563eb", // fill behind white text (AA 5.2:1)
    accentHover: "#1d4ed8",
    navBg: "rgba(255, 255, 255, 0.48)",
    navBorder: "rgba(15,23,42,0.1)",
    chipBg: "rgba(15,23,42,0.04)",
    chipBorder: "rgba(15,23,42,0.1)"
  }
}

export const APPS_DATA = {
  "bubble-level": {
    id: "bubble-level",
    // schema.org applicationCategory — TODO(owner): confirm it matches the store category
    category: "UtilitiesApplication",
    stores: {
      ios: true,
      android: true
    },
    logo: "/img/icons/bubble-level",
    theme: {
      primary: "#4ADE80",
      primaryText: "#177F3D", // darkest-needed shade of primary for text / white-on-colour (WCAG AA 4.5:1)
      primaryLight: "#86EFAC",
      primaryDark: "#22C55E",
      background: "#F2F2F7",
      surface: "#FFFFFF",
      text: "#1A1D26",
      textMuted: "#6B7280",
      footerBg: "#0F1218",
      footerText: "#9CA3AF"
    },
    links: {
      appStore: "https://apps.apple.com/de/app/bubble-level-angle-finder/id6762563537",
      playStore: "https://play.google.com/store/apps/details?id=com.ergunsu.bubblelevel",
      tiktok: null,
      instagram: null,
      facebook: null
    },
    screenshots: [
      {
        id: 1,
        src: "/img/screenshots/bubble-level/1",
        color: "from-slate-700 to-slate-900"
      },
      {
        id: 2,
        src: "/img/screenshots/bubble-level/2",
        color: "from-emerald-600 to-green-800"
      }
    ]
  },
  "pdf-converter": {
    id: "pdf-converter",
    // schema.org applicationCategory — TODO(owner): confirm it matches the store category
    category: "BusinessApplication",
    stores: {
      ios: true,
      android: false
    },
    logo: "/img/icons/pdf-converter",
    theme: {
      primary: "#e90000",
      primaryText: "#DF0000", // darkest-needed shade of primary for text / white-on-colour (WCAG AA 4.5:1)
      primaryLight: "#ED2224",
      primaryDark: "#911517",
      background: "#F2F2F7",
      surface: "#FFFFFF",
      text: "#1A1C1E",
      textMuted: "#6C727A",
      footerBg: "#0F1218",
      footerText: "#9CA3AF"
    },
    links: {
      appStore: "https://apps.apple.com/de/app/pdf-converter-docs-images/id6761284464",
      playStore: "https://play.google.com/store/apps/details?id=com.ergunsu.pdfconverter",
      tiktok: null,
      instagram: null,
      facebook: null
    },
    screenshots: [
      {
        id: 1,
        src: "/img/screenshots/pdf-converter/1",
        framed: true
      },
      {
        id: 2,
        src: "/img/screenshots/pdf-converter/2",
        framed: true
      },
      {
        id: 3,
        src: "/img/screenshots/pdf-converter/3",
        framed: true
      },
      {
        id: 4,
        src: "/img/screenshots/pdf-converter/4",
        framed: true
      },
      {
        id: 5,
        src: "/img/screenshots/pdf-converter/5",
        framed: true
      },
      {
        id: 6,
        src: "/img/screenshots/pdf-converter/6",
        framed: true
      }
    ]
  },
  planner: {
    id: "planner",
    // schema.org applicationCategory — TODO(owner): confirm it matches the store category
    category: "BusinessApplication",
    stores: {
      ios: true,
      android: false
    },
    logo: "/img/icons/planner",
    theme: {
      primary: "#4FACFE",
      primaryText: "#016ECF", // darkest-needed shade of primary for text / white-on-colour (WCAG AA 4.5:1)
      primaryLight: "#7B8CFF",
      primaryDark: "#6366f1",
      background: "#F2F2F7",
      surface: "#FFFFFF",
      text: "#111827",
      textMuted: "#6B7280",
      footerBg: "#0B0D12",
      footerText: "#9CA3AF"
    },
    links: {
      appStore: "https://apps.apple.com/app/planly-planner-shared-lists/id6761867070",
      playStore: "https://play.google.com/store/apps/details?id=com.ergunsu.planner",
      tiktok: null,
      instagram: null,
      facebook: null
    },
    screenshots: [
      {
        id: 1,
        src: "/img/screenshots/planner/1",
        framed: true
      },
      {
        id: 2,
        src: "/img/screenshots/planner/2",
        framed: true
      },
      {
        id: 3,
        src: "/img/screenshots/planner/3",
        framed: true
      },
      {
        id: 4,
        src: "/img/screenshots/planner/4",
        framed: true
      },
      {
        id: 5,
        src: "/img/screenshots/planner/5",
        framed: true
      },
      {
        id: 6,
        src: "/img/screenshots/planner/6",
        framed: true
      },
      {
        id: 7,
        src: "/img/screenshots/planner/7",
        framed: true
      },
      {
        id: 8,
        src: "/img/screenshots/planner/8",
        framed: true
      }
    ]
  },
  pandi: {
    id: "pandi",
    // schema.org applicationCategory — TODO(owner): confirm it matches the store category
    category: "HealthApplication",
    stores: {
      ios: true,
      android: false
    },
    logo: "/img/icons/pandi",
    theme: {
      primary: "#C8553D",
      primaryText: "#A8431C", // darkest-needed shade of primary for text / white-on-colour (WCAG AA 4.5:1)
      primaryLight: "#E08A45",
      primaryDark: "#6B2D1F",
      background: "#FAF5EC",
      surface: "#FFFFFF",
      text: "#2A1810",
      textMuted: "#6B5548",
      footerBg: "#1F120C",
      footerText: "#C4B2A6"
    },
    links: {
      appStore: "", // empty = "Coming soon" badge; set once the app is live
      playStore: "",
      tiktok: null,
      instagram: null,
      facebook: null
    },
    screenshots: [
      { id: 1, src: "/img/screenshots/pandi/1", framed: true },
      { id: 2, src: "/img/screenshots/pandi/2", framed: true },
      { id: 3, src: "/img/screenshots/pandi/3", framed: true },
      { id: 4, src: "/img/screenshots/pandi/4", framed: true },
      { id: 5, src: "/img/screenshots/pandi/5", framed: true },
      { id: 6, src: "/img/screenshots/pandi/6", framed: true }
    ]
  },
  "water-sync": {
    id: "water-sync",
    // schema.org applicationCategory — TODO(owner): confirm it matches the store category
    category: "HealthApplication",
    // 'coming-soon' hides the landing page and disables its card; set 'released' once store links exist
    status: "coming-soon",
    stores: {
      ios: true,
      android: true
    },
    logo: "/img/icons/water-sync",
    theme: {
      primary: "#2F80ED",
      primaryText: "#136BE0", // darkest-needed shade of primary for text / white-on-colour (WCAG AA 4.5:1)
      primaryLight: "#56A0FF",
      primaryDark: "#1D5FC4",
      background: "#EEF5FC",
      surface: "#FFFFFF",
      text: "#0F172A",
      textMuted: "#64748B",
      footerBg: "#0B1220",
      footerText: "#94A3B8"
    },
    links: {
      appStore: "",
      playStore: "",
      tiktok: null,
      instagram: null,
      facebook: null
    },
    screenshots: [
      {
        id: 1,
        src: "/img/screenshots/water-sync/1",
        color: "from-sky-400 to-blue-600",
        framed: true
      },
      {
        id: 2,
        src: "/img/screenshots/water-sync/2",
        color: "from-blue-500 to-indigo-600",
        framed: true
      },
      {
        id: 3,
        src: "/img/screenshots/water-sync/3",
        color: "from-cyan-500 to-blue-700",
        framed: true
      }
    ]
  }
}
