import type { RouteObject } from 'react-router'
import { SiteLayout } from './layouts/SiteLayout'
import { BookingPage } from './pages/BookingPage'
import { HomePage } from './pages/HomePage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectPage } from './pages/ProjectPage'

export const routes: RouteObject[] = [
  {
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'proyectos/:slug', element: <ProjectPage /> },
      { path: 'agendar', element: <BookingPage /> },
      { path: 'legal/:slug', element: <LegalPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
