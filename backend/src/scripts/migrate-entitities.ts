
import { COUNTRY_DOSSIERS } from '../models/demoData';
import { db } from '../config/db';

type EntityType =
  | 'country'
  | 'region'
  | 'maritime_zone'
  | 'corridor'
  | 'chokepoint';

// Explicit mapping prevents geographical regions from
// accidentally being classified as sovereign countries.
const entityTypes: Record<string, EntityType> = {
  india: 'country',
  japan: 'country',
  'united-states': 'region',

  'taiwan-strait': 'maritime_zone',
  'south-china-sea': 'maritime_zone',
  'black-sea': 'maritime_zone',

  'suwalki-corridor': 'corridor',

  'korean-peninsula': 'region',
  'baltic-shield': 'region',
  'levant-perimeter': 'region',

  'bab-el-mandeb': 'chokepoint',
  'strait-of-hormuz': 'chokepoint',
  'giuk-gap': 'chokepoint',
};

async function migrateEntities() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const entity of COUNTRY_DOSSIERS) {
      const entityType = entityTypes[entity.id];

      if (!entityType) {
        throw new Error(`Missing entity type for ${entity.id}`);
      }

      const result = await client.query(
        `INSERT INTO entities (
          id,
          code,
          name,
          formal_name,
          entity_type,
          theatre,
          tagline,
          verification_badge,
          classification,
          latitude,
          longitude,
          latitude_label,
          longitude_label,
          flag,
          status_label,
          status_tone,
          overview_notes,
          is_demo_data
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14, $15, $16, $17, $18
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          entity.id,
          entity.code,
          entity.name,
          entity.formalName,
          entityType,
          entity.theatre,
          entity.tagline,
          entity.verificationBadge,
          entity.classification,
          entity.coordinates.lat,
          entity.coordinates.lon,
          entity.coordinates.latLabel,
          entity.coordinates.lonLabel,
          JSON.stringify(entity.flag),
          entity.statusLabel ?? null,
          entity.statusTone ?? null,
          entity.overviewNotes,
          entity.isDemoData,
        ]
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }
    }

    await client.query('COMMIT');

    console.log('Entity migration completed!');
    console.log('Total source entities:', COUNTRY_DOSSIERS.length);
    console.log('Inserted:', inserted);
    console.log('Skipped (already existed):', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Entity migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateEntities();
