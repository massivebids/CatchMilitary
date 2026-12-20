
import { db } from '../config/db';
import type {
  CountryDossier,
  CountrySummary,
  DefenceDispatch,
  SectorId,
  TemporalWindowId,
  TheatreId,
  StrategicMetric,
  TheatreExercise,
} from '../types';

export interface CountryFilterOptions {
  q?: string;
  theatre?: TheatreId;
  sector?: SectorId;
  window?: TemporalWindowId;
}

const WINDOW_RANK: Record<Exclude<TemporalWindowId, 'custom'>, number> = {
  today: 1,
  '7d': 2,
  '30d': 3,
};

function getWindowRank(window?: TemporalWindowId): number {
  if (!window || window === 'custom') return 3;
  return WINDOW_RANK[window];
}

export async function listCountries(
  filters: CountryFilterOptions
): Promise<CountrySummary[]> {
  const query = filters.q?.trim() ?? '';
  const sector = filters.sector && filters.sector !== 'all'
    ? filters.sector
    : null;

  const result = await db.query(
    `SELECT
       e.id,
       e.code,
       e.name,
       e.formal_name,
       e.theatre,
       e.latitude,
       e.longitude,
       e.latitude_label,
       e.longitude_label,
       e.status_label,
       e.status_tone,
       COUNT(d.id)::INTEGER AS dispatch_count
     FROM entities e
     LEFT JOIN defence_dispatches d
       ON d.entity_id = e.id
       AND ($2::text IS NULL OR d.sector = $2)
       AND (
         CASE d.temporal_window
           WHEN 'today' THEN 1
           WHEN '7d' THEN 2
           WHEN '30d' THEN 3
         END
       ) <= $3
     WHERE
       ($1::text = '' OR
         e.name ILIKE '%' || $1 || '%' OR
         e.formal_name ILIKE '%' || $1 || '%' OR
         e.code ILIKE '%' || $1 || '%' OR
         e.theatre ILIKE '%' || $1 || '%' OR
         COALESCE(e.tagline, '') ILIKE '%' || $1 || '%' OR
         EXISTS (
           SELECT 1
           FROM entity_industrial_nodes n
           WHERE n.entity_id = e.id
             AND n.name ILIKE '%' || $1 || '%'
         )
       )
       AND ($4::text IS NULL OR e.theatre = $4)
     GROUP BY e.id
     ORDER BY e.name`,
    [
      query,
      sector,
      getWindowRank(filters.window),
      filters.theatre ?? null,
    ]
  );

  return result.rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    formalName: row.formal_name,
    theatre: row.theatre as TheatreId,
    coordinates: {
      lat: Number(row.latitude),
      lon: Number(row.longitude),
      latLabel: row.latitude_label,
      lonLabel: row.longitude_label,
    },
    statusLabel: row.status_label ?? undefined,
    statusTone: row.status_tone ?? undefined,
    dispatchCount: row.dispatch_count,
  }));
}

export async function getCountryDossier(
  countryId: string,
  sector?: SectorId,
  timeWindow?: TemporalWindowId
): Promise<CountryDossier | null> {
  const entityResult = await db.query(
    `SELECT *
     FROM entities
     WHERE LOWER(id) = LOWER($1)
     LIMIT 1`,
    [countryId]
  );

  if (entityResult.rows.length === 0) {
    return null;
  }

  const entity = entityResult.rows[0];

  const sectorFilter = sector && sector !== 'all' ? sector : null;
  const windowRank = getWindowRank(timeWindow);

  const [metricsResult, nodesResult, dispatchesResult, exercisesResult] =
    await Promise.all([
      db.query(
        `SELECT label, value, sublabel, verified, accent
         FROM entity_metrics
         WHERE entity_id = $1
         ORDER BY display_order, id`,
        [entity.id]
      ),

      db.query(
        `SELECT name
         FROM entity_industrial_nodes
         WHERE entity_id = $1
         ORDER BY display_order, id`,
        [entity.id]
      ),

      db.query(
        `SELECT
           id,
           entity_id,
           category,
           sector,
           time_ago,
           temporal_window,
           headline,
           tags,
           accent,
           summary,
           is_demo_data
         FROM defence_dispatches
         WHERE entity_id = $1
           AND ($2::text IS NULL OR sector = $2)
           AND (
             CASE temporal_window
               WHEN 'today' THEN 1
               WHEN '7d' THEN 2
               WHEN '30d' THEN 3
             END
           ) <= $3
         ORDER BY created_at, id`,
        [entity.id, sectorFilter, windowRank]
      ),

      db.query(
        `SELECT name, status, highlighted
         FROM exercises
         WHERE entity_id = $1
         ORDER BY display_order, id`,
        [entity.id]
      ),
    ]);

  const metrics: StrategicMetric[] = metricsResult.rows.map((row) => ({
    label: row.label,
    value: row.value,
    sublabel: row.sublabel,
    verified: row.verified,
    accent: row.accent,
  }));

  const dispatches: DefenceDispatch[] = dispatchesResult.rows.map((row) => ({
    id: row.id,
    countryId: row.entity_id,
    category: row.category,
    sector: row.sector as SectorId,
    timeAgo: row.time_ago,
    window: row.temporal_window as Exclude<TemporalWindowId, 'custom'>,
    headline: row.headline,
    tags: row.tags,
    accent: row.accent,
    summary: row.summary,
    isDemoData: Boolean(row.is_demo_data),
  }));

  const exercises: TheatreExercise[] = exercisesResult.rows.map((row) => ({
    name: row.name,
    status: row.status,
    highlighted: row.highlighted,
  }));

  return {
    id: entity.id,
    code: entity.code,
    name: entity.name,
    formalName: entity.formal_name,
    theatre: entity.theatre as TheatreId,
    tagline: entity.tagline,
    verificationBadge: entity.verification_badge,
    classification: entity.classification,
    coordinates: {
      lat: Number(entity.latitude),
      lon: Number(entity.longitude),
      latLabel: entity.latitude_label,
      lonLabel: entity.longitude_label,
    },
    flag: entity.flag,
    statusLabel: entity.status_label ?? undefined,
    statusTone: entity.status_tone ?? undefined,
    metrics,
    industrialNodes: nodesResult.rows.map((row) => row.name),
    dispatches,
    exercises,
    dossierTabCount: entity.dossier_tab_count,
    overviewNotes: entity.overview_notes,
    isDemoData: Boolean(entity.is_demo_data),
  };
}
