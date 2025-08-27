// src/pages/_app.tsx
import '../styles/globals.css'
import type { AppProps } from 'next/app'
import { AuthProvider } from '../contexts/AuthContext'
import { EnrollmentProvider } from '../contexts/EnrollmentContext'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <EnrollmentProvider>
        <Component {...pageProps} />
      </EnrollmentProvider>
    </AuthProvider>
  )
}
