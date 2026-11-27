import { ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import type { CountryDossier } from '../../types';
import { CountryInformation } from './CountryInformation';

interface CountryPanelProps {
  dossier: CountryDossier | null;
  loading: boolean;
  error: string | null;
  bookmarkedIds: ReadonlySet<string>;
  showBookmarksOnly: boolean;
  onToggleBookmark: (dispatchId: string) => void;
  onRetry: () => void;
}

export function CountryPanel({
  dossier,
  loading,
  error,
  bookmarkedIds,
  showBookmarksOnly,
  onToggleBookmark,
  onRetry,
}: CountryPanelProps) {
  const [expandedDispatchId, setExpandedDispatchId] = useState<string | null>(null);
  const [showSummaryDrawer, setShowSummaryDrawer] = useState(false);

  return (
    <aside
      className="xl:col-span-3 bg-surface-container-lowest border-t xl:border-t-0 xl:border-l border-tactical-border p-space-md flex flex-col justify-between gap-space-md overflow-y-auto tactical-scroll xl:max-h-[820px]"
      aria-label="Country Intelligence Dossier"
    >
      {loading && !dossier ? (
        <div className="space-y-space-sm py-space-md">
          <div className="h-4 w-2/3 bg-surface-container animate-pulse" />
          <div className="h-8 w-full bg-surface-container animate-pulse" />
          <div className="grid grid-cols-2 gap-space-xs">
            <div className="h-16 bg-surface-container animate-pulse" />
            <div className="h-16 bg-surface-container animate-pulse" />
            <div className="h-16 bg-surface-container animate-pulse" />
            <div className="h-16 bg-surface-container animate-pulse" />
          </div>
          <p className="font-label-sm text-label-sm text-outline uppercase">
            LOADING INTELLIGENCE DOSSIER...
          </p>
        </div>
      ) : error ? (
        <div className="bg-surface-container border border-tactical-critical p-space-sm space-y-space-sm">
          <p className="font-label-sm text-label-sm text-tertiary uppercase">
            DOSSIER RETRIEVAL ERROR
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="px-space-sm py-1 bg-primary-container text-on-primary-container font-label-sm text-label-sm uppercase font-semibold hover:bg-primary transition-colors"
          >
            RETRY CONNECTION
          </button>
        </div>
      ) : dossier ? (
        <>
          <CountryInformation
            dossier={dossier}
            bookmarkedIds={bookmarkedIds}
            showBookmarksOnly={showBookmarksOnly}
            onToggleBookmark={onToggleBookmark}
            expandedDispatchId={expandedDispatchId}
            onToggleExpandDispatch={(id) =>
              setExpandedDispatchId((prev) => (prev === id ? null : id))
            }
          />

          {/* Action Button: Open Full Dossier */}
          <div className="pt-space-sm flex flex-col gap-space-xs">
            <button
              type="button"
              onClick={() => setShowSummaryDrawer((prev) => !prev)}
              aria-expanded={showSummaryDrawer}
              className="w-full py-2.5 px-space-md bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold flex items-center justify-center gap-space-xs transition-colors"
            >
              <span>
                {dossier.id === 'india'
                  ? `OPEN FULL INDIAN DEFENCE DOSSIER (${dossier.dossierTabCount} TABS)`
                  : `OPEN FULL ${dossier.name} DOSSIER (${dossier.dossierTabCount} TABS)`}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            {showSummaryDrawer ? (
              <div className="bg-tactical-elevated border border-primary-container/30 p-space-sm space-y-space-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-[10px] text-primary uppercase font-semibold">
                    DOSSIER BRIEF // {dossier.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSummaryDrawer(false)}
                    aria-label="Close dossier brief"
                    className="text-outline hover:text-on-surface"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="font-body-sm text-[11px] text-on-surface-variant leading-relaxed">
                  {dossier.overviewNotes}
                </p>
                <div className="font-label-sm text-[10px] text-outline tabular-nums-strict">
                  COORDS: {dossier.coordinates.latLabel} / {dossier.coordinates.lonLabel} • DEMO DATA
                </div>
              </div>
            ) : null}

            <div className="flex items-center justify-between text-[10px] font-label-sm text-outline px-1">
              <span>{dossier.classification}</span>
              <span>CATCHMILITARY ARCHIVE</span>
            </div>
          </div>
        </>
      ) : null}
    </aside>
  );
}
