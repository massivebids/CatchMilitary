import { FormEvent, useState } from 'react';
import { subscribeNewsletter } from '../../services/intelligenceApi';

const INTEGRITY_LINKS = [
  'Editorial Standards & Review',
  'Open-Source Verification Protocol',
  'Archival Correction Log',
  'Non-Tactical Data Compliance',
  'Methodology & Geolocation Sources',
];

const SERVICES_LINKS = [
  'API & Enterprise Raw Feed',
  'Military Hardware Database',
  'National Security Indices',
  'Defence Lab Prototype Tracker',
  'Daily Briefing Telemetry',
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await subscribeNewsletter(trimmed);
      setFeedback({
        type: 'success',
        text:
          result.status === 'already_subscribed'
            ? `${result.email} is already subscribed (demo store).`
            : `Subscribed ${result.email} — ${result.deliverySchedule}.`,
      });
      setEmail('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Subscription request failed.';
      setFeedback({ type: 'error', text: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="w-full bg-surface-container-lowest border-t border-tactical-border mt-space-xl">
      <div className="w-full px-gutter lg:px-gutter-desktop mx-auto pt-space-xl pb-space-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-lg mb-space-xl">
          <div className="lg:col-span-2 space-y-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-headline-sm uppercase tracking-wider text-primary">
                CATCHMILITARY
              </span>
              <span className="font-label-sm text-label-sm text-outline">
                DEFENCE INTELLIGENCE
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              &ldquo;The World of Military and Defence. One Intelligence Platform.&rdquo; Unbiased
              geopolitical situational mapping, hardware telemetry verification, and
              defense-industrial strategic intelligence for state agencies and enterprise
              strategists.
            </p>
            <div className="pt-space-xs flex flex-wrap items-center gap-space-md">
              <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-secondary" /> ISO 9001 OSINT PROTOCOL
              </span>
              <span className="font-label-sm text-label-sm text-outline flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-outline" /> REUTERS TIE CONCORDANCE
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-primary mb-space-sm">
              Integrity &amp; Standards
            </h4>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
              {INTEGRITY_LINKS.map((label) => (
                <li key={label}>
                  <span className="text-on-surface-variant hover:text-primary transition-colors cursor-default">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-primary mb-space-sm">
              Intelligence Services
            </h4>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
              {SERVICES_LINKS.map((label) => (
                <li key={label}>
                  <span className="text-on-surface-variant hover:text-primary transition-colors cursor-default">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-space-sm">
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-primary">
              Newsletter Dispatch
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Classified analytical digest delivered each morning at 05:00 UTC.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-space-xs">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="intel.officer@domain.mil"
                aria-label="Newsletter dispatch email"
                className="px-space-sm py-1.5 bg-tactical-rail border border-tactical-border text-on-surface text-body-sm placeholder:text-outline focus:outline-none focus:border-primary-container"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-space-sm py-1.5 bg-primary-container text-on-primary-container font-label-md text-label-md uppercase tracking-wider font-semibold hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors"
              >
                {submitting ? 'SUBSCRIBING...' : 'SUBSCRIBE DISPATCH'}
              </button>
              {feedback ? (
                <p
                  role="status"
                  className={`font-label-sm text-[11px] ${
                    feedback.type === 'success' ? 'text-secondary' : 'text-tertiary'
                  }`}
                >
                  {feedback.text}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="pt-space-md border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-space-sm">
          <div className="font-label-sm text-label-sm text-outline">
            © 2025 CATCHMILITARY DEFENCE NETWORK. RIGID VERIFICATION • OPERATIONAL ARCHIVE PROTOCOL.
            DEMONSTRATION DATA MODE.
          </div>
          <div className="flex items-center gap-space-md font-label-sm text-label-sm text-outline">
            <span>DATA INTEGRITY</span>
            <span>SECURITY CLEARANCE</span>
            <span>CONTACT BUREAU</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
