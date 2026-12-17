import App from './App'
import Home from './pages/Home'
import About from './pages/About'
import Blogs from './pages/Blogs'
import BlogPost from './pages/BlogPost'
import Article from './pages/Article'
import Learn from './pages/Learn'
import Contact from './pages/Contact'
import Podcast from './pages/Podcast'
import Episode from './pages/Episode'
import NotFound from './pages/NotFound'
import { articles } from './content/articles'
import { blogs } from './content/blogs'
import { episodes } from './content/episodes'

// Shared by the browser entry (main.jsx) and the build-time prerenderer (entry-server.jsx).
export const routes = [
  {
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: <About /> },
      { path: '/blogs', element: <Blogs /> },
      { path: '/blogs/:slug', element: <BlogPost /> },
      { path: '/learn', element: <Learn /> },
      { path: '/learn/:slug', element: <Article /> },
      { path: '/podcast', element: <Podcast /> },
      { path: '/podcast/:slug', element: <Episode /> },
      { path: '/contact', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

// Every indexable URL. Drives prerendering and sitemap.xml.
export const staticPaths = [
  '/',
  '/about',
  '/learn',
  '/blogs',
  '/podcast',
  '/contact',
  ...articles.map((a) => `/learn/${a.slug}`),
  ...blogs.map((b) => `/blogs/${b.slug}`),
  ...episodes.map((e) => `/podcast/${e.slug}`),
]
