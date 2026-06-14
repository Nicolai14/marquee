export function Footer() {
  return (
    <footer className="border-t border-line mt-16 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-ink-faint text-sm">
          <p>
            <a
              href="https://github.com/your-username/marquee"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-muted transition-colors duration-150"
            >
              Marquee
            </a>{' '}
            - Open source Plex showcase
          </p>
          <a
            href="/api/feed"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink-muted transition-colors duration-150 font-mono text-xs px-2 py-1 rounded bg-canvas-2 border border-line hover:border-amber/30"
          >
            /api/feed
          </a>
        </div>
      </div>
    </footer>
  )
}
