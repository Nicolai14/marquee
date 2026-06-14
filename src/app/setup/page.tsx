'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

interface TestResult {
  success: boolean
  serverName?: string
  version?: string
  libraries?: Array<{ key: string; title: string; type: string; count: number }>
  error?: string
}

export default function SetupPage() {
  const [token, setToken] = useState('')
  const [plexUrl, setPlexUrl] = useState('')
  const [plexToken, setPlexToken] = useState('')
  const [serverName, setServerName] = useState('')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)

  async function testConnection() {
    setTesting(true)
    setTestResult(null)

    try {
      const res = await fetch('/api/admin/status', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = (await res.json()) as TestResult & { connected?: boolean }

      if (!res.ok) {
        setTestResult({ success: false, error: data.error ?? 'Connection failed' })
      } else {
        setTestResult({
          success: data.connected ?? false,
          serverName: data.serverName ?? undefined,
          version: data.version ?? undefined,
          libraries: data.libraries,
          error: !data.connected ? 'Could not reach Plex server' : undefined,
        })
      }
    } catch {
      setTestResult({ success: false, error: 'Request failed' })
    } finally {
      setTesting(false)
    }
  }

  async function triggerSync() {
    setTesting(true)
    try {
      const res = await fetch('/api/admin/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = (await res.json()) as { itemsAdded?: number; error?: string }
      if (res.ok) {
        setTestResult({
          success: true,
          serverName: `Synced ${data.itemsAdded ?? 0} items`,
        })
      } else {
        setTestResult({ success: false, error: data.error ?? 'Sync failed' })
      }
    } catch {
      setTestResult({ success: false, error: 'Sync request failed' })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line py-4 px-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-semibold text-ink hover:text-amber transition-colors duration-150">
            Marquee
          </Link>
          <span className="text-ink-muted text-sm">Setup</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div>
          <h1 className="text-2xl font-bold text-ink mb-2">Server setup</h1>
          <p className="text-ink-muted text-sm">
            Configure your Plex server connection via environment variables.
            Use this page to test the connection and trigger a manual sync.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-ink">Environment variables</h2>
          <div className="bg-canvas-1 border border-line rounded-lg p-4 font-mono text-xs text-ink-muted space-y-1.5">
            <p><span className="text-amber">PLEX_URL</span>=http://your-server:32400</p>
            <p><span className="text-amber">PLEX_TOKEN</span>=your-plex-token</p>
            <p><span className="text-amber">PLEX_SERVER_NAME</span>=My Server</p>
            <p><span className="text-amber">ADMIN_TOKEN</span>=your-admin-token</p>
            <p><span className="text-amber">WEBHOOK_SECRET</span>=your-webhook-secret</p>
          </div>
          <p className="text-ink-muted text-xs">
            Copy <code className="text-ink bg-canvas-2 px-1 rounded">.env.example</code> to{' '}
            <code className="text-ink bg-canvas-2 px-1 rounded">.env</code> and fill in your values.
            Never commit <code className="text-ink bg-canvas-2 px-1 rounded">.env</code>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-ink">Test connection</h2>

          <div className="space-y-3">
            <label className="block">
              <span className="text-sm text-ink-muted mb-1.5 block">Admin token</span>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Your ADMIN_TOKEN value"
                className="w-full bg-canvas-1 border border-line rounded-md px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={testConnection}
              disabled={!token || testing}
              className="flex items-center gap-2 px-4 py-2 bg-canvas-2 border border-line rounded-md text-sm text-ink hover:bg-canvas-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
            >
              {testing && <LoadingSpinner size="sm" />}
              Test connection
            </button>
            <button
              onClick={triggerSync}
              disabled={!token || testing}
              className="flex items-center gap-2 px-4 py-2 bg-amber/10 border border-amber/20 rounded-md text-sm text-amber hover:bg-amber/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
            >
              {testing && <LoadingSpinner size="sm" />}
              Sync now
            </button>
          </div>

          {testResult && (
            <div
              className={`p-4 rounded-lg border text-sm ${
                testResult.success
                  ? 'bg-canvas-1 border-line text-ink'
                  : 'bg-red-950/20 border-red-900/30 text-red-400'
              }`}
            >
              {testResult.success ? (
                <div className="space-y-2">
                  <p className="font-medium text-ink">Connected</p>
                  {testResult.serverName && (
                    <p className="text-ink-muted text-xs font-mono">
                      Server: {testResult.serverName}
                    </p>
                  )}
                  {testResult.version && (
                    <p className="text-ink-muted text-xs font-mono">
                      Version: {testResult.version}
                    </p>
                  )}
                  {testResult.libraries && testResult.libraries.length > 0 && (
                    <div>
                      <p className="text-ink-muted text-xs mb-1">Libraries:</p>
                      <ul className="space-y-0.5">
                        {testResult.libraries.map((lib) => (
                          <li key={lib.key} className="text-xs font-mono text-ink-muted">
                            [{lib.key}] {lib.title} ({lib.type}) - {lib.count} items
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <p>{testResult.error ?? 'Unknown error'}</p>
              )}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-ink">Plex webhook</h2>
          <p className="text-ink-muted text-sm">
            Add this URL as a webhook in Plex Media Server settings to automatically sync new content:
          </p>
          <div className="bg-canvas-1 border border-line rounded-lg p-4 font-mono text-xs text-ink-muted">
            <p>
              <span className="text-amber">POST</span>{' '}
              https://your-domain.com/api/webhooks/plex
            </p>
            {process.env.WEBHOOK_SECRET && (
              <p className="mt-1.5">
                <span className="text-amber">X-Plex-Token:</span> Add in the URL as{' '}
                <code>?secret=your-webhook-secret</code>
              </p>
            )}
          </div>
          <p className="text-ink-muted text-xs">
            Read the{' '}
            <a
              href="https://github.com/your-username/marquee/blob/main/docs/webhooks.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber hover:text-amber-hover transition-colors duration-150"
            >
              webhook documentation
            </a>{' '}
            for detailed setup instructions.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-ink">Finding your Plex token</h2>
          <ol className="space-y-2 text-sm text-ink-muted list-decimal list-inside">
            <li>Open Plex Web and play any media item</li>
            <li>Click &quot;...&quot; next to the item, then &quot;Get Info&quot;</li>
            <li>Click &quot;View XML&quot; at the bottom</li>
            <li>
              Find <code className="text-ink bg-canvas-2 px-1 rounded">X-Plex-Token</code> in the URL bar
            </li>
          </ol>
          <p className="text-ink-muted text-xs">
            Alternatively, check the{' '}
            <a
              href="https://support.plex.tv/articles/204059436-finding-an-authentication-token-x-plex-token/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber hover:text-amber-hover transition-colors duration-150"
            >
              official Plex documentation
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  )
}
