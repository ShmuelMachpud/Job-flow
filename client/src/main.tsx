import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import '@fontsource-variable/heebo'
import App from './App.tsx'
import { AppProviders } from './shared/components/AppProviders.tsx'

// App has the routes. This kind of router can stop a "back" that would lose a form, and restore the scroll.
const router = createBrowserRouter([{ path: '*', element: <App /> }])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
