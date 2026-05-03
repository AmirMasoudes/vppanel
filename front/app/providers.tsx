'use client'

import { ThemeProvider } from './base/hooks/useTheme'

export function Providers({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>
}

