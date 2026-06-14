import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { getConfig } from '@/lib/config'

export async function generateMetadata(): Promise<Metadata> {
  const config = getConfig()
  const appName = config.app.name

  return {
    title: {
      template: `%s | ${appName}`,
      default: appName,
    },
    description: `Recently added media on ${config.plex.serverName}`,
    metadataBase: new URL(config.app.url),
    openGraph: {
      type: 'website',
      siteName: appName,
    },
    robots: config.feedVisibility === 'public' ? 'index, follow' : 'noindex',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
