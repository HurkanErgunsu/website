import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import type { Content } from './i18n'
import { resolveRoute } from './routes'

// Load only this page's language before hydrating, so client markup matches the prerendered HTML.
const contentByLang = import.meta.glob<Content>('./content/*.json', { import: 'default' })
const route = resolveRoute(window.location.pathname)
const root = document.getElementById('root')!
const content = await contentByLang[`./content/${route.lang}.json`]()

const app = (
  <StrictMode>
    <App route={route} content={content} />
  </StrictMode>
)
// `npm run dev` serves an empty #root (no prerender), so render instead of hydrating there.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
