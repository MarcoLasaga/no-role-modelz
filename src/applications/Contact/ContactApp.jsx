import { useEffect, useState } from 'react'
import { Check, Copy, ExternalLink, Mail } from 'lucide-react'
import EmptyState from '../../components/EmptyState/EmptyState'
import { PORTFOLIO } from '../../data/portfolioData'

// Shows "github.com" for a link, without crashing if the address is not valid.
function getHostname(url) {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

// Everything shown here comes from src/data/portfolioData.js.
export default function ContactApp() {
  const { message, email, links = [] } = PORTFOLIO.contact
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'copied' | 'failed'

  // Put the button label back to normal after two seconds.
  useEffect(() => {
    if (copyState === 'idle') return
    const timeoutId = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timeoutId)
  }, [copyState])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email.address)
      setCopyState('copied')
    } catch {
      setCopyState('failed') // clipboard blocked by the browser
    }
  }

  const hasEmail = Boolean(email?.address)
  const hasLinks = links.length > 0

  if (!hasEmail && !hasLinks) {
    return (
      <EmptyState
        icon={Mail}
        title="No contact details yet"
        hint="They will show up here once they are added."
      />
    )
  }

  return (
    <div className="max-w-md space-y-6 p-6">
      <header>
        <h1 className="text-xl font-medium">Get in touch</h1>
        {message && <p className="mt-2 text-sm leading-relaxed">{message}</p>}
      </header>

      {hasEmail && (
        <section aria-labelledby="contact-email-heading">
          <h2 id="contact-email-heading" className="text-sm font-medium">
            Email
          </h2>
          <div className="mt-2 flex items-center gap-2">
            {/* mailto: opens the visitor's default email app */}
            <a
              href={`mailto:${email.address}`}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
            >
              <Mail size={16} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{email.address}</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
            >
              {copyState === 'copied' ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              {copyState === 'copied' ? 'Copied' : 'Copy'}
            </button>
          </div>
          {copyState === 'failed' && (
            <p role="status" className="mt-2 text-xs text-ink-muted">
              Could not copy automatically. Select the address and copy it by hand.
            </p>
          )}
        </section>
      )}

      {hasLinks && (
        <section aria-labelledby="contact-links-heading">
          <h2 id="contact-links-heading" className="text-sm font-medium">
            Elsewhere
          </h2>
          <ul className="mt-2 list-none space-y-2 p-0">
            {links.map((link) => (
              <li key={link.id}>
                {/* Social links open in a new tab */}
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
                >
                  <span>
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                  <span className="flex items-center gap-2 text-ink-muted">
                    {getHostname(link.url)}
                    <ExternalLink size={14} aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}