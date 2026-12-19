import { useEffect, useMemo } from 'react'
import { MotionConfig } from 'framer-motion'
import { buildContent, ContentProvider, pageTitle } from './i18n'
import { resolveRoute } from './routes'
import HomeView from './views/HomeView'
import AppLanding from './views/AppLanding'

export default function App({ pathname, rawContent, updated }) {
  const route = resolveRoute(pathname)
  const content = useMemo(
    () => ({ ...buildContent(route.lang, rawContent), route, updated }),
    [route, rawContent, updated],
  )
  const title = pageTitle(route, content)

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <ContentProvider value={content}>
      <MotionConfig reducedMotion="user">
        {route.view === 'app' ? (
          <AppLanding currentApp={content.apps[route.appId]} />
        ) : (
          <HomeView view={route.view} />
        )}
      </MotionConfig>
    </ContentProvider>
  )
}
