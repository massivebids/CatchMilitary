
import { useCallback, useEffect, useRef, useState } from 'react';
import { CountryPanel } from './components/country/CountryPanel';
import { LeftSidebar } from './components/filters/LeftSidebar';
import { CountryMarkers } from './components/globe/CountryMarkers';
import { Globe, GlobeHandle, GlobeTelemetryReading } from './components/globe/Globe';
import { GlobeControls, GlobePresetBar } from './components/globe/GlobeControls';
import { ArticleWorkspace } from './components/articles/ArticleWorkspace';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { StatusBar } from './components/layout/StatusBar';
import { Timeline } from './components/timeline/Timeline';
import { useFullscreen } from './hooks/useFullscreen';
import {
  fetchCountries,
  fetchCountryDossier,
  fetchGlobeData,
  fetchTelemetryOverview,
  fetchTimeline,
  GlobeDataResponse,
  TimelineDataResponse,
} from './services/intelligenceApi';
import type {
  ChokepointItem,
  CountryDossier,
  CountrySummary,
  GlobeLayersState,
  GlobePreset,
  GlobePresetId,
  MapProjection,
  SectorId,
  TelemetryOverview,
  TemporalWindowId,
  TimelineFeedEvent,
  TimelineMarker,
} from './types';

const DEFAULT_COORDINATES = {
  lat: 28.61,
  lon: 77.2,
  latLabel: "28°36'N",
  lonLabel: "77°12'E",
};

export function App() {
  const [activeNav, setActiveNav] = useState<string>('explore-world');
  const [navNotice, setNavNotice] = useState<string | null>(null);

  // Filter & selection state
  const [selectedCountryId, setSelectedCountryId] = useState<string>('india');
  const [searchQuery, setSearchQuery] = useState<string>('India');
  const [activeWindow, setActiveWindow] = useState<TemporalWindowId>('today');
  const [customStartDate, setCustomStartDate] = useState<string>('2025-01-01');
  const [customEndDate, setCustomEndDate] = useState<string>('2025-01-31');
  const [activeSector, setActiveSector] = useState<SectorId>('all');
  const [activeChokepointId, setActiveChokepointId] = useState<string | null>('cp-ior');

  // Bookmarks state
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => new Set(['ind-1', 'ind-2']));
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);

  // Globe controls & HUD state
  const [activePreset, setActivePreset] = useState<GlobePresetId>('indo-pacific');
  const [layers, setLayers] = useState<GlobeLayersState>({
    satelliteOrbits: true,
    eezMaritimeLimits: false,
    radarCoverageOverlays: true,
    strategicChokepoints: true,
  });
  const [globeReading, setGlobeReading] = useState<GlobeTelemetryReading>({
    bearingDeg: 42,
    fovDeg: 58.4,
  });

  // Timeline state
  const [timelinePosition, setTimelinePosition] = useState<number>(78);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [projection, setProjection] = useState<MapProjection>('WGS-84');

  // API Data state
  const [telemetry, setTelemetry] = useState<TelemetryOverview | null>(null);
  const [globeData, setGlobeData] = useState<GlobeDataResponse | null>(null);
  const [countries, setCountries] = useState<CountrySummary[]>([]);
  const [countriesLoading, setCountriesLoading] = useState<boolean>(false);
  const [dossier, setDossier] = useState<CountryDossier | null>(null);
  const [dossierLoading, setDossierLoading] = useState<boolean>(true);
  const [dossierError, setDossierError] = useState<string | null>(null);
  const [timelineData, setTimelineData] = useState<TimelineDataResponse | null>(null);
  const [apiErrorBanner, setApiErrorBanner] = useState<string | null>(null);

  const globeRef = useRef<GlobeHandle | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const commandAreaRef = useRef<HTMLDivElement | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const isArticleScreen =
    activeNav === 'latest-news' || activeNav === 'newsroom-admin';

  // Keyboard shortcut Cmd/Ctrl + K to focus Geo Intel Filter search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load initial telemetry overview
  useEffect(() => {
    let active = true;
    fetchTelemetryOverview()
      .then((data) => {
        if (!active) return;
        setTelemetry(data);
        setApiErrorBanner(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setApiErrorBanner(
          err instanceof Error
            ? `Backend API unreachable (${err.message}). Start the Express server on port 4000.`
            : 'Backend API unreachable.'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  // Load globe locations & presets when sector filter changes
  useEffect(() => {
    let active = true;
    fetchGlobeData(activeSector)
      .then((data) => {
        if (active) setGlobeData(data);
      })
      .catch(() => {
        // Handled by global banner
      });
    return () => {
      active = false;
    };
  }, [activeSector]);

  // Search/list countries when query, sector, or temporal window changes
  useEffect(() => {
    let active = true;
    setCountriesLoading(true);
    fetchCountries({
      q: searchQuery,
      sector: activeSector,
      window: activeWindow,
    })
      .then((data) => {
        if (active) setCountries(data);
      })
      .catch(() => {
        if (active) setCountries([]);
      })
      .finally(() => {
        if (active) setCountriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, activeSector, activeWindow]);

  // Load selected country dossier
  const loadDossier = useCallback(() => {
    let active = true;
    setDossierLoading(true);
    setDossierError(null);

    fetchCountryDossier(selectedCountryId, {
      sector: activeSector,
      window: activeWindow,
    })
      .then((data) => {
        if (!active) return;
        setDossier(data);
        setApiErrorBanner(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setDossierError(err instanceof Error ? err.message : 'Unable to load country dossier.');
      })
      .finally(() => {
        if (active) setDossierLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCountryId, activeSector, activeWindow]);

  useEffect(() => {
    return loadDossier();
  }, [loadDossier]);

  // Load timeline data when scrubber position or sector changes
  useEffect(() => {
    let active = true;
    fetchTimeline({
      position: timelinePosition,
      sector: activeSector,
      window: activeWindow,
    })
      .then((data) => {
        if (active) setTimelineData(data);
      })
      .catch(() => {
        // Handled by global banner
      });
    return () => {
      active = false;
    };
  }, [timelinePosition, activeSector, activeWindow]);

  // Fly globe whenever selected country dossier coordinates update
  const handleSelectCountry = useCallback(
    (countryId: string) => {
      setSelectedCountryId(countryId);
      setActiveChokepointId(null);

      const matchFromLocations = globeData?.locations.find((l) => l.countryId === countryId);
      if (matchFromLocations) {
        globeRef.current?.flyTo(matchFromLocations.lat, matchFromLocations.lon, 215, false);
        return;
      }

      const matchFromCountries = countries.find((c) => c.id === countryId);
      if (matchFromCountries) {
        globeRef.current?.flyTo(
          matchFromCountries.coordinates.lat,
          matchFromCountries.coordinates.lon,
          215,
          false
        );
      }
    },
    [globeData, countries]
  );

  const handleSelectPreset = useCallback((preset: GlobePreset) => {
    setActivePreset(preset.id);
    globeRef.current?.flyTo(preset.lat, preset.lon, preset.zoom, preset.autoRotate);
  }, []);

  const handleSelectChokepoint = useCallback((chokepoint: ChokepointItem) => {
    setActiveChokepointId(chokepoint.id);
    setSelectedCountryId(chokepoint.countryId);
    globeRef.current?.flyTo(chokepoint.coordinates.lat, chokepoint.coordinates.lon, 200, false);
  }, []);

  const handleToggleLayer = useCallback((key: keyof GlobeLayersState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleToggleBookmark = useCallback((dispatchId: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(dispatchId)) {
        next.delete(dispatchId);
      } else {
        next.add(dispatchId);
      }
      return next;
    });
  }, []);

  const handleSelectNav = useCallback((navId: string) => {
    setActiveNav(navId);

    if (
      navId === 'explore-world' ||
      navId === 'latest-news' ||
      navId === 'newsroom-admin'
    ) {
      setNavNotice(null);
    } else if (navId === 'theatre-briefings') {
      setActiveSector('conflicts');
      setNavNotice('Filtered Explore World view to Conflicts & Tensions.');
    } else if (navId === 'defence-tech') {
      setActiveSector('hypersonic');
      setNavNotice('Filtered Explore World view to Hypersonic & Missiles.');
    } else if (navId === 'research-innovation') {
      setActiveSector('labs');
      setNavNotice('Filtered Explore World view to Defence Labs & Research.');
    } else {
      setNavNotice(
        'Only the Explore World, Latest News and Newsroom Admin screens are currently implemented.'
      );
    }
  }, []);

  const handleSelectTimelineMarker = useCallback(
    (marker: TimelineMarker) => {
      setTimelinePosition(marker.positionPercent);
      handleSelectCountry(marker.countryId);
    },
    [handleSelectCountry]
  );

  const handleSelectFeedEvent = useCallback(
    (event: TimelineFeedEvent) => {
      setTimelinePosition(event.positionPercent);
      handleSelectCountry(event.countryId);
    },
    [handleSelectCountry]
  );

  const handleExportBrief = useCallback(() => {
    window.print();
  }, []);

  const activeCoordinates = dossier?.coordinates ?? DEFAULT_COORDINATES;

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <Header
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        activeSector={activeSector}
        onSelectSector={setActiveSector}
        onFocusSearch={() => searchInputRef.current?.focus()}
        bookmarkCount={bookmarkedIds.size}
        showBookmarksOnly={showBookmarksOnly}
        onToggleBookmarksOnly={() => setShowBookmarksOnly((prev) => !prev)}
        telemetry={telemetry}
      />

      <main className="w-full pt-[120px] bg-background flex-1">
        <div ref={commandAreaRef} className="flex flex-col w-full bg-background">
          {apiErrorBanner ? (
            <div
              role="alert"
              className="w-full px-gutter lg:px-gutter-desktop py-2 bg-error-container text-on-error-container font-label-sm text-label-sm flex items-center justify-between"
            >
              <span>{apiErrorBanner}</span>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="underline uppercase font-semibold"
              >
                Reload
              </button>
            </div>
          ) : null}

          {navNotice ? (
            <div
              role="status"
              className="w-full px-gutter lg:px-gutter-desktop py-1.5 bg-surface-container border-b border-tactical-border font-label-sm text-label-sm text-on-surface-variant flex items-center justify-between"
            >
              <span>{navNotice}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveNav('explore-world');
                  setNavNotice(null);
                }}
                className="text-primary hover:underline uppercase"
              >
                Return to Explore World
              </button>
            </div>
          ) : null}

          {isArticleScreen ? (
            <ArticleWorkspace
              mode={activeNav === 'newsroom-admin' ? 'admin' : 'latest'}
            />
          ) : (
            <>
              <StatusBar
                coordinates={activeCoordinates}
                telemetry={telemetry}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => toggleFullscreen(commandAreaRef.current)}
              />

              {/* 3-Column Core Geospatial Command Layout */}
              <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-0 bg-surface min-h-[760px] relative">
                <LeftSidebar
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                  searchResults={countries}
                  searchLoading={countriesLoading}
                  searchInputRef={searchInputRef}
                  selectedCountryId={selectedCountryId}
                  onSelectCountry={handleSelectCountry}
                  activeWindow={activeWindow}
                  onSelectWindow={setActiveWindow}
                  customStartDate={customStartDate}
                  customEndDate={customEndDate}
                  onCustomDateChange={(field, value) => {
                    if (field === 'start') setCustomStartDate(value);
                    else setCustomEndDate(value);
                  }}
                  activeSector={activeSector}
                  onSelectSector={setActiveSector}
                  chokepoints={globeData?.chokepoints ?? []}
                  activeChokepointId={activeChokepointId}
                  onSelectChokepoint={handleSelectChokepoint}
                  telemetry={telemetry}
                />

                {/* CENTRAL COMMAND CANVAS */}
                <section
                  className="xl:col-span-6 bg-surface-container-lowest relative flex flex-col items-center justify-between overflow-hidden min-h-[620px] xl:min-h-[720px] p-space-md"
                  aria-label="Central 3D Geospatial Globe Canvas"
                >
                  <GlobePresetBar
                    presets={globeData?.presets ?? []}
                    activePreset={activePreset}
                    orbitalSyncStatus={telemetry?.orbitalSyncStatus ?? 'ORBITAL SYNC: NOMINAL'}
                    onSelectPreset={handleSelectPreset}
                  />

                  <div className="relative w-full h-[460px] sm:h-[560px] xl:h-[620px] my-auto flex items-center justify-center">
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none opacity-20"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle
                        className="text-secondary"
                        cx="50%"
                        cy="50%"
                        fill="none"
                        r="280"
                        stroke="currentColor"
                        strokeDasharray="4 8"
                      />
                      <circle
                        className="text-primary"
                        cx="50%"
                        cy="50%"
                        fill="none"
                        r="340"
                        stroke="currentColor"
                        strokeDasharray="2 12"
                      />
                      <line
                        className="text-outline"
                        stroke="currentColor"
                        strokeDasharray="2 6"
                        x1="0"
                        x2="100%"
                        y1="50%"
                        y2="50%"
                      />
                      <line
                        className="text-outline"
                        stroke="currentColor"
                        strokeDasharray="2 6"
                        x1="50%"
                        x2="50%"
                        y1="0"
                        y2="100%"
                      />
                    </svg>

                    <div className="w-full h-full relative z-10 flex items-center justify-center">
                      <Globe
                        ref={globeRef}
                        locations={globeData?.locations ?? []}
                        layers={layers}
                        onSelectCountry={handleSelectCountry}
                        onTelemetryChange={setGlobeReading}
                      />

                      <CountryMarkers
                        hotspots={globeData?.hotspots ?? []}
                        selectedCountryId={selectedCountryId}
                        visible={layers.strategicChokepoints}
                        onSelectCountry={handleSelectCountry}
                      />
                    </div>

                    <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-1 bg-surface-container-lowest/80 border border-tactical-border/70 p-space-xs backdrop-blur-sm tabular-nums-strict">
                      <div className="flex items-center gap-space-xs text-outline font-label-sm text-[10px]">
                        <span className="w-1.5 h-1.5 bg-secondary" />
                        <span>BEARING: {String(globeReading.bearingDeg).padStart(3, '0')}° TRUE</span>
                      </div>
                      <div className="flex items-center gap-space-xs text-outline font-label-sm text-[10px]">
                        <span className="w-1.5 h-1.5 bg-primary" />
                        <span>FIELD OF VIEW: {globeReading.fovDeg.toFixed(1)}°</span>
                      </div>
                    </div>
                  </div>

                  <GlobeControls
                    layers={layers}
                    onToggleLayer={handleToggleLayer}
                    onZoomIn={() => globeRef.current?.zoomIn()}
                    onZoomOut={() => globeRef.current?.zoomOut()}
                    onRecenter={() => {
                      setActivePreset('global');
                      globeRef.current?.recenter();
                    }}
                  />
                </section>

                <CountryPanel
                  dossier={dossier}
                  loading={dossierLoading}
                  error={dossierError}
                  bookmarkedIds={bookmarkedIds}
                  showBookmarksOnly={showBookmarksOnly}
                  onToggleBookmark={handleToggleBookmark}
                  onRetry={loadDossier}
                />
              </div>

              <Timeline
                positionPercent={timelinePosition}
                onPositionChange={setTimelinePosition}
                markers={timelineData?.markers ?? []}
                events={timelineData?.events ?? []}
                activeMarkerId={timelineData?.activeMarkerId ?? null}
                audioEnabled={audioEnabled}
                onToggleAudio={() => setAudioEnabled((prev) => !prev)}
                projection={projection}
                onToggleProjection={() =>
                  setProjection((prev) => (prev === 'WGS-84' ? 'MERCATOR' : 'WGS-84'))
                }
                onExportBrief={handleExportBrief}
                onSelectMarker={handleSelectTimelineMarker}
                onSelectFeedEvent={handleSelectFeedEvent}
              />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;