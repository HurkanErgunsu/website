import type { ReactNode } from 'react'
import { PageProvider, type Content } from './i18n'
import type { Route } from './routes'
import Home from './pages/Home'
import AppPage from './pages/AppPage'
import Support from './pages/Support'
import NotFound from './pages/NotFound'

function Page({ route }: { route: Route }) {
  if (route.view === 'home') return <Home />
  if (route.view === 'app') return <AppPage id={route.appId} />
  if (route.view === 'support') return <Support id={route.appId} />
  return <NotFound />
}

/** children: the page body when it is not one of the interactive views (legal pages). */
export default function App({ route, content, children }: { route: Route; content: Content; children?: ReactNode }) {
  return <PageProvider value={{ ...content, lang: route.lang, route }}>{children ?? <Page route={route} />}</PageProvider>
}
