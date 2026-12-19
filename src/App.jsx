import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { APPS_DATA } from './config/appConfig'
import { resolveRoute } from './routes'
import HomeView from './views/HomeView'
import AppLanding from './views/AppLanding'

export default function App({ pathname }) {
  const route = resolveRoute(pathname)

  useEffect(() => {
    document.title = route.title
  }, [route.title])

  return (
    <MotionConfig reducedMotion="user">
      {route.view === 'app' ? (
        <AppLanding currentApp={APPS_DATA[route.appId]} />
      ) : (
        <HomeView view={route.view} />
      )}
    </MotionConfig>
  )
}
