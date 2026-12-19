import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { resolveRoute } from './routes'

// Load only this page's language before hydrating, so client markup matches the prerendered HTML.
const contentByLang = import.meta.glob('./content/*.json', { import: 'default' })
const { pathname } = window.location
const root = document.getElementById('root')
const rawContent = await contentByLang[`./content/${resolveRoute(pathname).lang}.json`]()

hydrateRoot(
  root,
  <StrictMode>
    <App pathname={pathname} rawContent={rawContent} updated={root.dataset.updated} />
  </StrictMode>,
)
