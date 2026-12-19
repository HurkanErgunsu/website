// Non-text configuration. All user-facing copy lives in src/content/{lang}.json.

import bubbleLevelLogo from '../assets/bubble-level.png'
import pdfConverterLogo from '../assets/pdf-converter-logo.png'
import plannerIcon from '../assets/planner-icon.png'
import waterSyncIcon from '../assets/water-sync-icon.png'
import portraitPhoto from '../assets/portrait.jpg'
import portfolioLogo from '../assets/portfolio-logo.svg'

export const PORTFOLIO = {
  name: "Turan Hürkan Ergünsu",
  shortName: "THE",
  logo: portfolioLogo,
  portrait: portraitPhoto,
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
    logo: bubbleLevelLogo,
    theme: {
      primary: "#4ADE80",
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
        src: "/apps/bubble-level/screenshots/1.png",
        color: "from-slate-700 to-slate-900"
      },
      {
        id: 2,
        src: "/apps/bubble-level/screenshots/2.png",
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
    logo: pdfConverterLogo,
    theme: {
      primary: "#e90000",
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
        src: "/apps/pdf-converter/screenshots/1.png",
        color: "from-red-500 to-red-800"
      },
      {
        id: 2,
        src: "/apps/pdf-converter/screenshots/2.png",
        color: "from-red-600 to-rose-900"
      },
      {
        id: 3,
        src: "/apps/pdf-converter/screenshots/3.png",
        color: "from-rose-600 to-red-900"
      },
      {
        id: 4,
        src: "/apps/pdf-converter/screenshots/4.png",
        color: "from-red-500 to-red-700"
      },
      {
        id: 5,
        src: "/apps/pdf-converter/screenshots/5.png",
        color: "from-red-600 to-red-800"
      },
      {
        id: 6,
        src: "/apps/pdf-converter/screenshots/6.png",
        color: "from-rose-500 to-red-800"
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
    logo: plannerIcon,
    theme: {
      primary: "#4FACFE",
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
        src: "/apps/planner/screenshots/1.png",
        color: "from-sky-400 to-indigo-500"
      },
      {
        id: 2,
        src: "/apps/planner/screenshots/2.png",
        color: "from-blue-400 to-violet-500"
      },
      {
        id: 3,
        src: "/apps/planner/screenshots/3.png",
        color: "from-indigo-400 to-purple-500"
      }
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
    logo: waterSyncIcon,
    theme: {
      primary: "#2F80ED",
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
        src: "/apps/water-tracker/screenshots/1.jpg",
        color: "from-sky-400 to-blue-600",
        framed: true
      },
      {
        id: 2,
        src: "/apps/water-tracker/screenshots/2.png",
        color: "from-blue-500 to-indigo-600",
        framed: true
      },
      {
        id: 3,
        src: "/apps/water-tracker/screenshots/3.png",
        color: "from-cyan-500 to-blue-700",
        framed: true
      }
    ]
  }
}
