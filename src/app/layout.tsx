import '@/styles/globals.css'
import type { Metadata } from 'next'
import { TRPCProvider } from '@/components/TRPCProvider'

export const metadata: Metadata = {
  title: 'Restaurant Order System',
  description: 'QR-based restaurant ordering',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  )
}