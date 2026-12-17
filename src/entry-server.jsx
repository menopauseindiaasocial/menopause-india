import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import { routes, staticPaths } from './routes'
import { site } from './site.config'

export { staticPaths, site }

const handler = createStaticHandler(routes)

// Renders one URL to HTML at build time. Returns the app markup; head tags are hoisted by the caller.
export async function render(path) {
  const request = new Request(`${site.url}${path}`)
  const context = await handler.query(request)
  if (context instanceof Response) throw new Error(`Unexpected redirect while prerendering ${path}`)
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </StrictMode>,
  )
}
