import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import HistoryPage from './pages/HistoryPage'
import AccountingPage from './pages/AccountingPage'
import ReportsPage from './pages/ReportsPage'
import ChatPage from './pages/ChatPage'
import TaxPaymentPage from './features/payment/TaxPaymentPage'
import TasksPage from './pages/TasksPage'
import TaskDetailPage from './pages/TaskDetailPage'
import PinnedTaskPage from './pages/PinnedTaskPage'
import { ROUTES } from './routes'

export { ROUTES }

const Moderator = lazy(() => import('./research/Moderator'))
const TransitionDemo = lazy(() => import('./research/TransitionDemo'))
const PrototypeBlockDemo = lazy(() => import('./research/PrototypeBlockDemo'))
const PlacementDemo = lazy(() => import('./research/PlacementDemo'))
const FilterDemo = lazy(() => import('./research/FilterDemo'))
const NotificationDemo = lazy(() => import('./research/NotificationDemo'))
const HypothesisMediaDemo = lazy(() => import('./research/HypothesisMediaDemo'))
const HypothesisControlsDemo = lazy(() => import('./research/HypothesisControlsDemo'))

export const router = createBrowserRouter([
  { path: '/moderator', element: <Suspense fallback={<p>Loading moderator dashboard…</p>}><Moderator /></Suspense> },
  { path: '/moderator/transition-demo', element: <Suspense fallback={<p>Loading demo…</p>}><TransitionDemo /></Suspense> },
  { path: '/moderator/prototype-blocks', element: <Suspense fallback={null}><PrototypeBlockDemo /></Suspense> },
  { path: '/moderator/prototype-placements', element: <Suspense fallback={null}><PlacementDemo /></Suspense> },
  { path: '/moderator/filter-demo', element: <Suspense fallback={<p>Loading demo…</p>}><FilterDemo /></Suspense> },
  { path: '/moderator/notification-demo', element: <Suspense fallback={<p>Loading demo…</p>}><NotificationDemo /></Suspense> },
  { path: '/moderator/hypothesis-media-demo', element: <Suspense fallback={<p>Loading demo…</p>}><HypothesisMediaDemo /></Suspense> },
  { path: '/moderator/hypothesis-controls-demo', element: <Suspense fallback={<p>Loading demo…</p>}><HypothesisControlsDemo /></Suspense> },
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to={ROUTES.home} replace /> },
      { path: 'home', element: <HomePage /> },
      { path: 'chat', element: <ChatPage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'accounting', element: <AccountingPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'pay/:id', element: <TaxPaymentPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'tasks/pinned/:id', element: <PinnedTaskPage /> },
      { path: 'tasks/:id', element: <TaskDetailPage /> },
      { path: '*', element: <Navigate to={ROUTES.home} replace /> },
    ],
  },
], {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})
