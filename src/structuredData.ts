// schema.org JSON-LD, one @graph per page. Only content that is visible on the page is marked up.
import { APPS, isReleased } from './config/apps'
import { PERSON, SITE_ORIGIN } from './config/site'
import { imageSize, largestImage } from './images'
import { LANGS, type AppId, type Content, type Lang } from './i18n'
import type { Route } from './routes'

export type PageInfo = { url: string; title: string; description: string; lang: Lang; updated?: string }
type Node = Record<string, unknown>

const PERSON_ID = `${SITE_ORIGIN}/#person`
const WEBSITE_ID = `${SITE_ORIGIN}/#website`
const ref = (id: string) => ({ '@id': id })

function person({ portfolio, ui }: Content, lang: Lang, full: boolean): Node {
  const base = { '@type': 'Person', '@id': PERSON_ID, name: PERSON.name, url: `${SITE_ORIGIN}/${lang}/` }
  if (!full) return base
  const [university, highSchool] = portfolio.education
  return {
    ...base,
    image: SITE_ORIGIN + largestImage('portrait/hurkan'),
    description: portfolio.bio,
    jobTitle: ui.meta.role,
    email: `mailto:${PERSON.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Hannover', addressCountry: 'DE' },
    affiliation: { '@type': 'CollegeOrUniversity', name: university.place },
    alumniOf: { '@type': 'EducationalOrganization', name: highSchool.place },
    knowsLanguage: portfolio.skills.languages.map((l) => l.name),
    knowsAbout: portfolio.skills.groups.flatMap((g) => g.items),
    sameAs: Object.values(PERSON.links).filter(Boolean),
  }
}

const website: Node = { '@type': 'WebSite', '@id': WEBSITE_ID, url: `${SITE_ORIGIN}/`, name: PERSON.name, inLanguage: LANGS, publisher: ref(PERSON_ID) }

const breadcrumbs = (url: string, items: string[][]): Node => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#breadcrumb`,
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
})

const webPage = (type: string, page: PageInfo, extra: Node): Node => ({
  '@type': type,
  '@id': `${page.url}#webpage`,
  url: page.url,
  name: page.title,
  description: page.description,
  inLanguage: page.lang,
  isPartOf: ref(WEBSITE_ID),
  ...(page.updated && { dateModified: page.updated }),
  ...extra,
})

function mobileApp(content: Content, id: AppId, url: string): Node {
  const { category, appStore, playStore } = APPS[id]
  const stores = [appStore, playStore].filter(Boolean)
  const app = content.apps[id]
  const shots = app.screenshotLabels.map((_, i) => `screenshots/${id}/${i + 1}`).filter(imageSize)
  return {
    '@type': 'MobileApplication',
    '@id': `${url}#app`,
    name: app.name,
    description: app.whatIs,
    url,
    image: SITE_ORIGIN + largestImage(`icons/${id}`),
    operatingSystem: 'iOS, Android',
    applicationCategory: category,
    ...(isReleased(id) && { offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, installUrl: stores, downloadUrl: stores }),
    ...(shots.length && { screenshot: shots.map((s) => SITE_ORIGIN + largestImage(s)) }),
    author: ref(PERSON_ID),
  }
}

/** crumbs: [[name, absolute URL], …] ending with the page itself. */
export function jsonLd(route: Route, content: Content, page: PageInfo, crumbs: string[][]) {
  const trail = { breadcrumb: ref(`${page.url}#breadcrumb`) }
  const graph: Node[] =
    route.view === 'home'
      ? [webPage('ProfilePage', page, { mainEntity: ref(PERSON_ID) }), person(content, page.lang, true), website]
      : route.view === 'app'
        ? [
            webPage('WebPage', page, { ...trail, mainEntity: ref(`${page.url}#app`) }),
            breadcrumbs(page.url, crumbs),
            mobileApp(content, route.appId, page.url),
            {
              '@type': 'FAQPage',
              '@id': `${page.url}#faq`,
              mainEntity: content.apps[route.appId].faq.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
            },
            person(content, page.lang, false),
            website,
          ]
        : [webPage('WebPage', page, trail), breadcrumbs(page.url, crumbs), website]
  // "</" is escaped so the JSON can never close the <script> element.
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/<\//g, '<\\/')}</script>`
}
