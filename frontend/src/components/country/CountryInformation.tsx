import { BadgeCheck, Bookmark } from 'lucide-react';
import { Fragment } from 'react';
import type { CountryDossier, DefenceDispatch } from '../../types';
import { FlagEmblem } from '../ui/FlagEmblem';

interface CountryInformationProps {
  dossier: CountryDossier;
  bookmarkedIds: ReadonlySet<string>;
  showBookmarksOnly: boolean;
  onToggleBookmark: (dispatchId: string) => void;
  expandedDispatchId: string | null;
  onToggleExpandDispatch: (dispatchId: string) => void;
}

export function CountryInformation({
  dossier,
  bookmarkedIds,
  showBookmarksOnly,
  onToggleBookmark,
  expandedDispatchId,
  onToggleExpandDispatch,
}: CountryInformationProps) {
  const visibleDispatches: DefenceDispatch[] = showBookmarksOnly
    ? dossier.dispatches.filter((d) => bookmarkedIds.has(d.id))
    : dossier.dispatches;

  return (
    <div className="flex flex-col gap-space-md">
      {/* Country Header & Classification */}
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">
            DOSSIER // COUNTRY INTEL
          </span>
          <span className="px-1.5 py-0.5 bg-secondary-container text-on-secondary-container font-label-sm text-[10px] font-semibold uppercase">
            {dossier.verificationBadge}
          </span>
        </div>

        <div className="flex items-center gap-space-sm pt-space-xs">
          <FlagEmblem flag={dossier.flag} />
          <div className="flex flex-col">
            <h2 className="font-headline-sm text-headline-sm text-primary tracking-wide leading-tight">
              {dossier.name}
            </h2>
            <span className="font-label-sm text-label-sm text-outline tracking-wider">
              {dossier.formalName}
            </span>
          </div>
        </div>

        <p className="font-body-sm text-body-sm text-on-surface-variant pt-space-xs leading-relaxed">
          {dossier.tagline}
        </p>
      </div>

      {/* Strategic Defence Metrics Grid */}
      <div className="flex flex-col gap-space-xs">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
          STRATEGIC DEFENCE METRICS
        </span>
        <div className="grid grid-cols-2 gap-space-xs">
          {dossier.metrics.map((metric) => {
            const valueColor =
              metric.accent === 'primary'
                ? 'text-primary'
                : metric.accent === 'secondary'
                ? 'text-secondary'
                : 'text-on-surface';

            return (
              <div
                key={metric.label}
                className="bg-surface-container border border-tactical-border/70 p-space-xs flex flex-col"
              >
                <span className="font-label-sm text-[10px] text-outline uppercase">
                  {metric.label}
                </span>
                <span
                  className={`font-headline-sm text-[18px] font-semibold leading-tight tabular-nums-strict ${valueColor}`}
                >
                  {metric.value}
                </span>
                <span
                  className={`font-label-sm text-[9px] flex items-center gap-0.5 ${
                    metric.verified ? 'text-secondary' : 'text-outline'
                  }`}
                >
                  {metric.verified ? (
                    <BadgeCheck className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  ) : null}
                  <span>{metric.sublabel}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Defence Industrial Nodes */}
      <div className="flex flex-col gap-space-xs">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
          PRIMARY DEFENCE INDUSTRIAL NODES
        </span>
        <div className="flex flex-wrap gap-1 font-label-sm text-label-sm">
          {dossier.industrialNodes.map((node, index) => (
            <span
              key={node}
              className={`px-space-xs py-0.5 bg-surface-container-high border border-tactical-border/60 ${
                index === 0 ? 'text-primary' : 'text-on-surface'
              }`}
            >
              {node}
            </span>
          ))}
        </div>
      </div>

      {/* Verified Defence Wire */}
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
           DEMONSTRATION DEFENCE WIRE
          </span>
          <span className="font-label-sm text-[10px] text-secondary">
            {showBookmarksOnly ? 'BOOKMARKED' : 'HOT DISPATCHES'}
          </span>
        </div>

        {visibleDispatches.length === 0 ? (
          <div className="p-space-sm bg-surface-container border border-tactical-border font-body-sm text-body-sm text-outline">
            No demonstration dispatches match the active sector, window, or bookmark filter for{' '}
            {dossier.name}.
          </div>
        ) : (
          <div className="space-y-space-xs font-body-sm text-body-sm">
            {visibleDispatches.map((item) => {
              const isBookmarked = bookmarkedIds.has(item.id);
              const isExpanded = expandedDispatchId === item.id;
              return (
                <article
                  key={item.id}
                  className="bg-surface-container hover:bg-surface-container-high border border-tactical-border/70 transition-colors p-space-xs"
                >
                  <div className="flex items-center justify-between gap-space-xs mb-0.5">
                    <span
                      className={`font-label-sm text-[10px] font-semibold uppercase ${
                        item.accent === 'secondary' ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {item.category}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-label-sm text-[10px] text-outline tabular-nums-strict">
                        DEMO · {item.timeAgo}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark dispatch'}
                        aria-pressed={isBookmarked}
                        className={`p-0.5 transition-colors ${
                          isBookmarked ? 'text-primary' : 'text-outline hover:text-on-surface'
                        }`}
                      >
                        <Bookmark
                          className="w-3 h-3"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleExpandDispatch(item.id)}
                    className="w-full text-left font-body-sm text-body-sm text-on-surface hover:text-primary transition-colors font-medium leading-snug"
                  >
                    {item.headline}
                  </button>

                  {isExpanded ? (
                    <p className="mt-1.5 pt-1.5 border-t border-tactical-border/60 font-body-sm text-[11px] text-on-surface-variant leading-relaxed">
                      {item.summary}
                    </p>
                  ) : null}

                  {item.tags.length > 0 ? (
                    <div className="mt-1 flex flex-wrap items-center gap-space-xs text-[10px] font-label-sm text-outline">
                      {item.tags.map((tag, idx) => (
                        <Fragment key={tag}>
                          {idx > 0 ? <span>•</span> : null}
                          <span>{tag}</span>
                        </Fragment>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Theatre Exercises */}
      <div className="bg-surface-container border border-tactical-border/70 p-space-xs flex flex-col gap-space-xs">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
          EXERCISE PROFILES
        </span>
        <div className="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
          {dossier.exercises.map((exercise) => (
            <div key={exercise.name} className="flex items-center justify-between text-[13px]">
              <span className={exercise.highlighted ? 'text-primary font-medium' : ''}>
                • {exercise.name}
              </span>
              <span
                className={`font-label-sm text-[10px] ${
                  exercise.highlighted ? 'text-secondary' : 'text-outline'
                }`}
              >
                DEMO · {exercise.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
