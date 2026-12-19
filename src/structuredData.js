// schema.org JSON-LD, one @graph per page. Only content that is visible on the page is marked up.
import { LANGS } from './i18n'
import { SITE_ORIGIN } from './routes'

const PERSON_ID = `${SITE_ORIGIN}/#person`
const WEBSITE_ID = `${SITE_ORIGIN}/#website`
const abs = (url) => (url.startsWith('http') ? url : SITE_ORIGIN + url)

function person(content, full) {
  const { portfolio, ui, lang } = content
  if (!full) return { '@type': 'Person', '@id': PERSON_ID, name: portfolio.name, url: `${SITE_ORIGIN}/${lang}/` }
  const [university, highSchool] = portfolio.education
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: portfolio.name,
    url: `${SITE_ORIGIN}/${lang}/`,
    image: abs(portfolio.portrait),
    description: portfolio.bio,
    jobTitle: ui.header.role,
    email: `mailto:${portfolio.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Hannover', addressCountry: 'DE' },
    affiliation: { '@type': 'CollegeOrUniversity', name: university.place },
    alumniOf: { '@type': 'EducationalOrganization', name: highSchool.place },
    knowsLanguage: portfolio.skills.languages.map((l) => l.name),
    knowsAbout: portfolio.skills.groups.flatMap((g) => g.items),
    // TODO(owner): add the App Store developer page URL once known.
    sameAs: [portfolio.links.github, portfolio.links.linkedin, portfolio.links.instagram].filter(Boolean),
  }
}

const website = (content) => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_ORIGIN}/`,
  name: content.portfolio.name,
  inLanguage: LANGS,
  publisher: { '@id': PERSON_ID },
})

function breadcrumbs(pageUrl, items) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })),
  }
}

/** page: { url, title, description, lang, updated }. */
const webPage = (type, page, extra = {}) => ({
  '@type': type,
  '@id': `${page.url}#webpage`,
  url: page.url,
  name: page.title,
  description: page.description,
  inLanguage: page.lang,
  isPartOf: { '@id': WEBSITE_ID },
  ...(page.updated && { dateModified: page.updated }),
  ...extra,
})

function app(content, appData, pageUrl) {
  const { appStore, playStore } = appData.links
  const stores = [appData.stores.ios && appStore, appData.stores.android && playStore].filter(Boolean)
  return {
    '@type': 'MobileApplication',
    '@id': `${pageUrl}#app`,
    name: appData.name,
    description: appData.whatIs,
    url: pageUrl,
    image: abs(appData.logo),
    operatingSystem: [appData.stores.ios && 'iOS', appData.stores.android && 'Android'].filter(Boolean).join(', '),
    applicationCategory: appData.category,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    ...(stores.length && { installUrl: stores, downloadUrl: stores }),
    screenshot: appData.screenshots.filter((s) => s.src).map((s) => abs(s.src)),
    author: { '@id': PERSON_ID },
    // TODO(owner): add inLanguage with the languages the app itself supports.
  }
}

const faqPage = (appData, pageUrl) => ({
  '@type': 'FAQPage',
  '@id': `${pageUrl}#faq`,
  mainEntity: appData.faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
})

/** JSON-LD <script> for a React page; route from routes.js, page as for webPage(). */
export function pageJsonLd(route, content, page) {
  const { ui, lang } = content
  const home = [ui.pages.home, `${SITE_ORIGIN}/${lang}/`]
  const projects = [ui.pages.projectsTitle, `${SITE_ORIGIN}/${lang}/projects/`]
  let graph
  if (route.view === 'home') {
    graph = [webPage('ProfilePage', page, { mainEntity: { '@id': PERSON_ID } }), person(content, true), website(content)]
  } else if (route.view === 'projects') {
    graph = [
      webPage('CollectionPage', page, { breadcrumb: { '@id': `${page.url}#breadcrumb` } }),
      breadcrumbs(page.url, [home, projects]),
      person(content, false),
      website(content),
    ]
  } else {
    const appData = content.apps[route.appId]
    graph = [
      webPage('WebPage', page, { breadcrumb: { '@id': `${page.url}#breadcrumb` }, mainEntity: { '@id': `${page.url}#app` } }),
      breadcrumbs(page.url, [home, projects, [appData.shortName ?? appData.name, page.url]]),
      app(content, appData, page.url),
      faqPage(appData, page.url),
      person(content, false),
      website(content),
    ]
  }
  return toScript(graph)
}

/** JSON-LD for a legal page: the page itself with its breadcrumb trail. */
export function legalJsonLd(content, page, appCrumb, typeTitle) {
  const { ui, lang } = content
  return toScript([
    webPage('WebPage', page, { breadcrumb: { '@id': `${page.url}#breadcrumb` } }),
    breadcrumbs(page.url, [
      [ui.pages.home, `${SITE_ORIGIN}/${lang}/`],
      [ui.pages.projectsTitle, `${SITE_ORIGIN}/${lang}/projects/`],
      appCrumb, // null when the app has no page yet
      [typeTitle, page.url],
    ].filter(Boolean)),
    website(content),
  ])
}

// "</" is escaped so the JSON can never close the <script> element.
const toScript = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/<\//g, '<\\/')}</script>`
