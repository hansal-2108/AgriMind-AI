import type { DamageSeverity, FarmFieldsGeoJson } from '../types';

/**
 * Illustrative GeoJSON field boundaries located near Anand, Gujarat (approx. 22.558° N, 72.922° E).
 * NOTE: Simulated agricultural data for hackathon demonstration only.
 * Does NOT represent satellite imagery, NDVI telemetry, drone scans, or verified field damage.
 */
export const FARM_FIELDS_GEOJSON: FarmFieldsGeoJson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'field-a1',
        fieldName: 'Field A1 · North Cotton Block',
        cropName: 'Bt Cotton',
        variety: 'RCH-659 BG II',
        areaAcres: 2.4,
        damagePercent: 14,
        affectedAreaAcres: 0.34,
        severity: 'Low',
        growthStage: 'Flowering (Day 68)',
        soilType: 'Black alluvial soil',
        suggestedAction:
          'Routine monitoring. Maintain morning drip schedule and inspect lower leaves after Monday rainfall.',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.9185, 22.5635],
            [72.9212, 22.5635],
            [72.9212, 22.5612],
            [72.9185, 22.5612],
            [72.9185, 22.5635],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'field-b1',
        fieldName: 'Field B1 · Canal Side Cotton',
        cropName: 'Bt Cotton',
        variety: 'G.Cot Hy-8',
        areaAcres: 1.8,
        damagePercent: 46,
        affectedAreaAcres: 0.83,
        severity: 'Medium',
        growthStage: 'Flowering (Day 64)',
        soilType: 'Clay loam',
        suggestedAction:
          'Moderate leaf spot risk near canal humidity. Prune affected lower leaves and apply preventive Neem oil spray.',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.9215, 22.5635],
            [72.9241, 22.5635],
            [72.9241, 22.5612],
            [72.9215, 22.5612],
            [72.9215, 22.5635],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'field-c1',
        fieldName: 'Field C1 · West Groundnut Block',
        cropName: 'Groundnut',
        variety: 'GG-20 Bold',
        areaAcres: 1.5,
        damagePercent: 22,
        affectedAreaAcres: 0.33,
        severity: 'Low',
        growthStage: 'Pod Development (Day 55)',
        soilType: 'Sandy loam',
        suggestedAction:
          'Minor border pest feeding. Install 4 yellow sticky traps per acre and continue micro-sprinkler rotation.',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.9185, 22.5609],
            [72.9209, 22.5609],
            [72.9209, 22.5588],
            [72.9185, 22.5588],
            [72.9185, 22.5609],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'field-d1',
        fieldName: 'Field D1 · South Ridge Bajra',
        cropName: 'Bajra (Pearl Millet)',
        variety: 'GHB-558',
        areaAcres: 1.2,
        damagePercent: 68,
        affectedAreaAcres: 0.82,
        severity: 'High',
        growthStage: 'Grain Filling (Day 62)',
        soilType: 'Loamy black soil',
        suggestedAction:
          'High localized waterlogging & lodging near south drainage bund. Clear runoff trench immediately and consult local KVK agronomist.',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.9212, 22.5609],
            [72.9241, 22.5609],
            [72.9241, 22.5592],
            [72.9212, 22.5592],
            [72.9212, 22.5609],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'field-e1',
        fieldName: 'Field E1 · East Pulses Strip',
        cropName: 'Green Gram (Moong)',
        variety: 'GAM-5',
        areaAcres: 1.1,
        damagePercent: 38,
        affectedAreaAcres: 0.42,
        severity: 'Medium',
        growthStage: 'Pod Initiation (Day 40)',
        soilType: 'Black alluvial soil',
        suggestedAction:
          'Medium aphid pressure along east hedgerow. Apply targeted neem seed kernel extract (5%) during calm evening hours.',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.9244, 22.5632],
            [72.9262, 22.5632],
            [72.9262, 22.5594],
            [72.9244, 22.5594],
            [72.9244, 22.5632],
          ],
        ],
      },
    },
  ],
};

export function getSeverityColor(severity: DamageSeverity): string {
  if (severity === 'High') return '#DC2626'; // Red: > 60%
  if (severity === 'Medium') return '#EA580C'; // Orange: 31-60%
  return '#2563EB'; // Blue: 0-30%
}

export function getSeverityFromPercent(damagePercent: number): DamageSeverity {
  if (damagePercent > 60) return 'High';
  if (damagePercent > 30) return 'Medium';
  return 'Low';
}
