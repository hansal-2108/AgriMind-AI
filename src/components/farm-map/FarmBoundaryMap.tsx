import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GeoJSON, MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import { Filter, Layers, Maximize2, RotateCcw } from 'lucide-react';
import { getSeverityColor } from '../../data/farmFieldsGeoJson';
import type { DamageSeverity, FarmFieldFeature, FarmFieldsGeoJson } from '../../types';

interface FarmBoundaryMapProps {
  geoJson: FarmFieldsGeoJson;
}

const DEFAULT_CENTER: [number, number] = [22.5612, 72.9222];
const DEFAULT_ZOOM = 15;

interface MapResetControllerProps {
  resetSignal: number;
  features: FarmFieldFeature[];
}

const MapResetController: React.FC<MapResetControllerProps> = ({ resetSignal, features }) => {
  const map = useMap();

  useEffect(() => {
    if (resetSignal === 0) return;
    if (features.length > 0) {
      const layer = L.geoJSON({
        type: 'FeatureCollection',
        features,
      } as GeoJSON.GeoJsonObject);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [28, 28] });
        return;
      }
    }
    map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  }, [resetSignal, features, map]);

  return null;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const FarmBoundaryMap: React.FC<FarmBoundaryMapProps> = ({ geoJson }) => {
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | DamageSeverity>('All');
  const [selectedField, setSelectedField] = useState<FarmFieldFeature | null>(
    geoJson.features[1] ?? geoJson.features[0] ?? null,
  );
  const [resetCounter, setResetCounter] = useState(0);
  const [showBoundariesOnly, setShowBoundariesOnly] = useState(false);

  const cropTypes = useMemo(
    () => ['All', ...Array.from(new Set(geoJson.features.map((f) => f.properties.cropName)))],
    [geoJson],
  );

  const filteredFeatures = useMemo(() => {
    return geoJson.features.filter((f) => {
      const matchCrop = cropFilter === 'All' || f.properties.cropName === cropFilter;
      const matchSeverity =
        severityFilter === 'All' || f.properties.severity === severityFilter;
      return matchCrop && matchSeverity;
    });
  }, [geoJson, cropFilter, severityFilter]);

  const summary = useMemo(() => {
    const totalFields = filteredFeatures.length;
    const totalArea = filteredFeatures.reduce((s, f) => s + f.properties.areaAcres, 0);
    const affectedArea = filteredFeatures.reduce(
      (s, f) => s + f.properties.affectedAreaAcres,
      0,
    );
    return {
      totalFields,
      totalArea: Number(totalArea.toFixed(2)),
      affectedArea: Number(affectedArea.toFixed(2)),
    };
  }, [filteredFeatures]);

  const filteredCollection = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: filteredFeatures as unknown as GeoJSON.Feature[],
    }),
    [filteredFeatures],
  );

  const filterKey = `${cropFilter}-${severityFilter}-${showBoundariesOnly}-${filteredFeatures.length}`;

  const severityBadge = (sev: DamageSeverity) => {
    if (sev === 'High') return 'bg-error-container text-on-error-container';
    if (sev === 'Medium') return 'bg-warning-container text-on-warning-container';
    return 'bg-[#DBEAFE] text-[#1E3A8A]';
  };

  return (
    <section
      aria-label="Interactive Farm Map"
      className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-4"
    >
      {/* Header & Disclaimer */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Interactive Farm Boundary &amp; Damage Map
            </h2>
            <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Simulated GeoJSON Data
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant mt-0.5">
            Illustrative Gujarat coordinates (Anand District) · Prototype visualization only — not satellite imagery, NDVI, drone scans, or IoT sensor readings.
          </p>
        </div>

        {/* Map Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBoundariesOnly((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-[12px] font-medium text-on-surface hover:bg-surface-container-low whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showBoundariesOnly ? 'Show Severity Fill' : 'Outline Only'}</span>
          </button>
          <button
            type="button"
            onClick={() => setResetCounter((c) => c + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-[12px] font-medium text-on-surface hover:bg-surface-container-low whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fit Fields</span>
          </button>
          {(cropFilter !== 'All' || severityFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setCropFilter('All');
                setSeverityFilter('All');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-low text-[12px] font-medium text-primary hover:bg-surface-container whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-surface-container-low border border-outline-variant/40 rounded-lg p-3.5">
        <div className="lg:col-span-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-on-surface-variant">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Filters:</span>
          </span>

          <div className="flex items-center gap-1.5">
            <label htmlFor="map-crop-filter" className="text-[12px] text-on-surface-variant">
              Crop
            </label>
            <select
              id="map-crop-filter"
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface"
            >
              {cropTypes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="map-severity-filter" className="text-[12px] text-on-surface-variant">
              Severity
            </label>
            <select
              id="map-severity-filter"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'All' | DamageSeverity)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface"
            >
              <option value="All">All Severities</option>
              <option value="Low">Low (0–30%)</option>
              <option value="Medium">Medium (31–60%)</option>
              <option value="High">High (&gt;60%)</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-3 gap-3 text-left lg:text-right">
          <div>
            <span className="text-[11px] text-on-surface-variant block">Total Fields</span>
            <span className="text-[16px] font-semibold text-on-surface tabular-nums">
              {summary.totalFields}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-on-surface-variant block">Total Area</span>
            <span className="text-[16px] font-semibold text-on-surface tabular-nums">
              {summary.totalArea} Acres
            </span>
          </div>
          <div>
            <span className="text-[11px] text-on-surface-variant block">Est. Affected Area</span>
            <span className="text-[16px] font-semibold text-error tabular-nums">
              {summary.affectedArea} Acres
            </span>
          </div>
        </div>
      </div>

      {/* Map + Legend & Selected Field Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 relative rounded-lg overflow-hidden border border-outline-variant min-h-[400px] z-0">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            zoomControl={false}
            className="w-full h-[400px] lg:h-[430px]"
          >
            <ZoomControl position="topright" />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapResetController resetSignal={resetCounter} features={filteredFeatures} />

            {filteredFeatures.length > 0 && (
              <GeoJSON
                key={filterKey}
                data={filteredCollection}
                style={(feature) => {
                  const props = feature?.properties as FarmFieldFeature['properties'] | undefined;
                  const color = getSeverityColor(props?.severity ?? 'Low');
                  return {
                    color,
                    weight: 2.5,
                    opacity: 0.95,
                    fillColor: color,
                    fillOpacity: showBoundariesOnly ? 0.06 : 0.36,
                  };
                }}
                onEachFeature={(feature, layer) => {
                  const p = feature.properties as FarmFieldFeature['properties'];
                  const color = getSeverityColor(p.severity);
                  const popupHtml = `
                    <div style="min-width:220px;font-family:Plus Jakarta Sans,sans-serif;color:#1F2937;">
                      <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${escapeHtml(p.fieldName)}</div>
                      <div style="font-size:12px;margin-bottom:6px;color:#404941;">
                        <strong>Crop:</strong> ${escapeHtml(p.cropName)} (${escapeHtml(p.variety)})
                      </div>
                      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:12px;margin-bottom:6px;">
                        <div><strong>Field Area:</strong> ${p.areaAcres} Ac</div>
                        <div><strong>Affected:</strong> ${p.affectedAreaAcres} Ac</div>
                        <div><strong>Damage:</strong> ${p.damagePercent}%</div>
                        <div><strong>Severity:</strong> <span style="color:${color};font-weight:700;">${p.severity}</span></div>
                      </div>
                      <div style="font-size:12px;padding-top:6px;border-top:1px solid #DCE5DA;">
                        <strong>Suggested Action:</strong> ${escapeHtml(p.suggestedAction)}
                      </div>
                    </div>
                  `;
                  layer.bindPopup(popupHtml);
                  layer.on('click', () => {
                    setSelectedField(feature as unknown as FarmFieldFeature);
                  });
                }}
              />
            )}
          </MapContainer>

          {filteredFeatures.length === 0 && (
            <div className="absolute inset-0 bg-surface-container-lowest/90 z-[400] flex flex-col items-center justify-center p-6 text-center gap-2">
              <p className="text-[14px] font-semibold text-on-surface">
                No fields match your selected filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setCropFilter('All');
                  setSeverityFilter('All');
                }}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-[12px] font-medium"
              >
                Reset Map Filters
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Map Legend + Selected Field Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
          {/* Map Legend */}
          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-2.5">
            <h3 className="text-[13px] font-semibold text-on-surface">
              Damage Severity Legend (Estimated)
            </h3>
            <ul className="flex flex-col gap-2 text-[12px]">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-on-surface">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#2563EB] inline-block shrink-0" />
                  <span>Low Severity</span>
                </span>
                <span className="font-mono text-on-surface-variant tabular-nums">0–30%</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-on-surface">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#EA580C] inline-block shrink-0" />
                  <span>Medium Severity</span>
                </span>
                <span className="font-mono text-on-surface-variant tabular-nums">31–60%</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-on-surface">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#DC2626] inline-block shrink-0" />
                  <span>High Severity</span>
                </span>
                <span className="font-mono text-on-surface-variant tabular-nums">&gt; 60%</span>
              </li>
            </ul>
          </div>

          {/* Selected Field Details */}
          <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/60 flex-1 flex flex-col justify-between gap-3">
            {selectedField ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-on-surface-variant">
                        Selected Field (Click any polygon)
                      </span>
                      <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                        {selectedField.properties.fieldName}
                      </h3>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${severityBadge(
                        selectedField.properties.severity,
                      )}`}
                    >
                      {selectedField.properties.severity} ({selectedField.properties.damagePercent}%)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 py-2.5 border-y border-outline-variant/40 text-[12px]">
                    <div>
                      <span className="text-on-surface-variant block">Crop</span>
                      <span className="font-semibold text-on-surface">
                        {selectedField.properties.cropName}
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Field Area</span>
                      <span className="font-semibold text-on-surface tabular-nums">
                        {selectedField.properties.areaAcres} Acres
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Est. Affected Area</span>
                      <span className="font-semibold text-error tabular-nums">
                        {selectedField.properties.affectedAreaAcres} Acres
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Growth Stage</span>
                      <span className="font-medium text-on-surface">
                        {selectedField.properties.growthStage}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded bg-surface-container-low text-[12px] text-on-surface-variant">
                  <span className="font-semibold text-on-surface block mb-0.5">
                    Suggested Action
                  </span>
                  {selectedField.properties.suggestedAction}
                </div>
              </>
            ) : (
              <p className="text-[13px] text-on-surface-variant">
                Click any field polygon on the map to inspect estimated crop damage and suggested field actions.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
