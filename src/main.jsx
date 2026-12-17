import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from './routes'
import './styles/global.css'

const router = createBrowserRouter(routes)
const container = document.getElementById('root')
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

if (container.firstElementChild) {
  // The page was prerendered at build time (scripts/prerender.mjs). Its per-page <head> tags are
  // marked data-ssr so crawlers and link previews see them without JavaScript. React re-creates the
  // same tags on hydration, so drop the static copies first to avoid duplicates on later navigation.
  document.head.querySelectorAll('[data-ssr]').forEach((el) => el.remove())
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
