import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import AuthProvider from '@/contexts/AuthProvider'

import './index.css'

import App from './App.jsx'
import ErrorBoundary from '@/components/common/ErrorBoundary'

import { Toaster } from 'sonner'

createRoot(document.getElementById('root')).render(
  <StrictMode>

    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>

    <Toaster
      position="top-right"
      richColors
      closeButton
      duration={3000}
    />

  </StrictMode>,
)
