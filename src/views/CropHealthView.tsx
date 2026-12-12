import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  ScanLine,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { LEAF_SAMPLE_IMAGES } from '../data/demoData';
import { agriMindApi } from '../services/apiClient';
import type { FarmAppState, ScreeningRecord } from '../types';

interface CropHealthViewProps {
  state: FarmAppState;
  onAddScreening: (record: ScreeningRecord) => void;
}

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

export const CropHealthView: React.FC<CropHealthViewProps> = ({
  state,
  onAddScreening,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedSamplePath, setSelectedSamplePath] = useState<string | null>(
    LEAF_SAMPLE_IMAGES[1].path,
  );
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);

  const [plotName, setPlotName] = useState(state.plots[1]?.name ?? 'Field B1 · Canal Side Cotton');
  const [cropName, setCropName] = useState('Bt Cotton');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<ScreeningRecord>(state.screenings[0]);

  const previewUrl = uploadedDataUrl || selectedSamplePath;

  const validateAndLoadFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const validExt = ['jpg', 'jpeg', 'png'].includes(ext);
    const validType = ACCEPTED_MIME_TYPES.includes(file.type.toLowerCase());

    if (!validExt && !validType) {
      setErrorMsg('Invalid file type. Please upload a JPG, JPEG, or PNG leaf image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image exceeds 10 MB size limit. Please choose a smaller photo.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedDataUrl(reader.result);
        setUploadedFileName(file.name);
        setSelectedSamplePath(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndLoadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndLoadFile(file);
  };

  const handleRemoveImage = () => {
    setUploadedDataUrl(null);
    setUploadedFileName(undefined);
    setSelectedSamplePath(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setErrorMsg('Please upload a JPG/PNG leaf image or pick a sample leaf first.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const record = await agriMindApi.detectDisease({
        imageUrl: previewUrl,
        fileName: uploadedFileName,
        cropName,
        plotName,
      });
      onAddScreening(record);
      setActiveRecord(record);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze leaf image.');
    } finally {
      setLoading(false);
    }
  };

  const severityBadgeClass = (severity: ScreeningRecord['severity']) => {
    if (severity === 'Healthy') return 'bg-success-container text-on-success-container';
    if (severity === 'Mild') return 'bg-warning-container text-on-warning-container';
    return 'bg-error-container text-on-error-container';
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              AI Crop Health &amp; Disease Screening
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Demo Screening Service
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Upload a leaf photo (JPG/JPEG/PNG) or select a sample leaf for prototype screening — structured for future PlantVillage MobileNetV2 FastAPI inference.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Controls */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Leaf Image Input
            </h2>
            {previewUrl && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-[12px] font-medium text-on-surface hover:bg-surface-container-low"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replace</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-[12px] font-medium text-error hover:bg-error-container/40"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            id="leaf-upload"
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={handleFileChange}
            className="sr-only"
          />

          {/* Drag & Drop / Preview */}
          {previewUrl ? (
            <div className="relative rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low aspect-[4/3]">
              <img
                src={previewUrl}
                alt="Selected crop leaf preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`rounded-lg border-2 border-dashed p-8 text-center cursor-pointer transition-colors aspect-[4/3] flex flex-col items-center justify-center gap-2 ${
                isDragging
                  ? 'border-primary bg-primary-container/40'
                  : 'border-outline-variant bg-surface-container-low hover:border-primary/60'
              }`}
            >
              <UploadCloud className="w-8 h-8 text-primary" aria-hidden="true" />
              <p className="text-[14px] font-semibold text-on-surface">
                Drag and drop a leaf photo here
              </p>
              <p className="text-[12px] text-on-surface-variant">
                or click to browse · Accepts JPG, JPEG, or PNG (max 10 MB)
              </p>
            </div>
          )}

          {/* Sample Leaf Strip */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium text-on-surface-variant">
              Sample Farm Leaf Photos (Quick Demo)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {LEAF_SAMPLE_IMAGES.map((sample) => {
                const selected = !uploadedDataUrl && selectedSamplePath === sample.path;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setUploadedDataUrl(null);
                      setUploadedFileName(undefined);
                      setSelectedSamplePath(sample.path);
                      setPlotName(sample.plotName);
                      setCropName(sample.cropName);
                      setErrorMsg(null);
                    }}
                    className={`rounded border p-1.5 text-left transition-colors ${
                      selected
                        ? 'border-primary bg-primary-container/50'
                        : 'border-outline-variant/60 hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="aspect-[4/3] rounded overflow-hidden bg-surface-container mb-1.5">
                      <img
                        src={sample.path}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-on-surface line-clamp-1 block">
                      {sample.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="scr-plot">
                Field / Plot
              </label>
              <select
                id="scr-plot"
                value={plotName}
                onChange={(e) => setPlotName(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
              >
                {state.plots.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="scr-crop">
                Crop Name
              </label>
              <input
                id="scr-crop"
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded bg-error-container text-on-error-container text-[12px] leading-4"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !previewUrl}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            <ScanLine className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{loading ? 'Analyzing Leaf Image...' : 'Analyze Image'}</span>
          </button>
        </form>

        {/* Results Panel & History */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {activeRecord && (
            <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[12px] text-on-surface-variant">
                    Crop: {activeRecord.cropName} · {activeRecord.plotName} · {activeRecord.dateLabel}
                  </span>
                  <h2 className="font-headline text-[20px] font-semibold text-on-surface mt-0.5">
                    {activeRecord.predictedClass}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded text-[12px] font-semibold ${severityBadgeClass(
                      activeRecord.severity,
                    )}`}
                  >
                    {activeRecord.severity}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-surface-container-low text-[12px] font-semibold text-on-surface tabular-nums">
                    {activeRecord.confidencePercent}% Demo Confidence
                  </span>
                </div>
              </div>

              <div className="p-4 rounded bg-surface-container-low border border-outline-variant/40 text-[13px]">
                <span className="font-semibold text-on-surface block mb-1">Explanation</span>
                <p className="text-on-surface-variant">{activeRecord.explanation}</p>
              </div>

              <div className="p-4 rounded border border-outline-variant/50 flex flex-col gap-2">
                <span className="text-[13px] font-semibold text-primary">
                  Suggested Next Steps
                </span>
                <ul className="list-disc pl-4 text-[13px] text-on-surface-variant flex flex-col gap-1">
                  {activeRecord.suggestedNextSteps.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>

              {/* Uncertainty & Expert Consultation Warning */}
              <div
                role="alert"
                className="flex items-start gap-3 p-3.5 rounded-lg bg-warning-container border border-accent/40 text-on-warning-container text-[12px] leading-5"
              >
                <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{activeRecord.expertWarning}</span>
              </div>
            </article>
          )}

          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-headline text-[16px] font-semibold text-on-surface">
              Recent Screening History ({state.screenings.length})
            </h3>
            <div className="divide-y divide-outline-variant/40">
              {state.screenings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveRecord(item)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-surface-container-low/60 px-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.predictedClass}
                      referrerPolicy="no-referrer"
                      className="w-12 h-10 rounded object-cover border border-outline-variant shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[14px] font-semibold text-on-surface block truncate">
                        {item.predictedClass}
                      </span>
                      <span className="text-[12px] text-on-surface-variant">
                        {item.cropName} · {item.plotName} · {item.dateLabel}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${severityBadgeClass(
                        item.severity,
                      )}`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[13px] font-semibold tabular-nums text-on-surface">
                      {item.confidencePercent}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
