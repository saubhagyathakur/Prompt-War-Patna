import React, { useRef, useState } from 'react';
import { Camera, Check, Clock, CloudOff, Loader2, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  BIHAR_LAND_UNITS,
  OFFLINE_BIHAR_ATLAS,
  SYMPTOM_OPTIONS,
  convertToAcres,
  type BiharCropId,
  type LandUnit,
  type SymptomArea,
} from '../data/biharCrops';
import { compressCropImage, type CompressedImageResult } from '../lib/imageCompress';
import type { AIDiagnosisReport, QueuedFieldCheck } from '../lib/offlineStorage';
import { CropIllustration } from './CropIllustration';
import { DiagnosisReportCard } from './DiagnosisReportCard';

interface CropDoctorViewProps {
  isOnline: boolean;
  selectedCropId: BiharCropId;
  onSelectCropId: (id: BiharCropId) => void;
  district: string;
  onChangeDistrict: (d: string) => void;
  plotSizeValue: number;
  onChangePlotSize: (v: number) => void;
  plotUnit: LandUnit;
  onChangePlotUnit: (u: LandUnit) => void;
  onReportGenerated: (report: AIDiagnosisReport) => void;
  onQueueOfflineCheck: (item: QueuedFieldCheck) => void;
  latestReport: AIDiagnosisReport | null;
}

interface QuickCasePreset {
  label: string;
  cropId: BiharCropId;
  district: string;
  stageIdx: number;
  symptoms: SymptomArea[];
  notes: string;
}

const SAMPLE_FIELD_CASES: QuickCasePreset[] = [
  {
    label: 'Paddy leaf diamond spots',
    cropId: 'paddy',
    district: 'Patna',
    stageIdx: 1,
    symptoms: ['leaf_spots'],
    notes: 'Grey-centered diamond lesions on lower leaves after morning dew and recent Urea broadcast.',
  },
  {
    label: 'Potato foggy black blight',
    cropId: 'potato',
    district: 'Nalanda',
    stageIdx: 2,
    symptoms: ['leaf_spots', 'stem_wilt'],
    notes: 'Dark water-soaked black spots spreading fast after 3 days of cold winter fog with white fuzz underneath.',
  },
  {
    label: 'Maize whorl worm damage',
    cropId: 'maize',
    district: 'Purnia',
    stageIdx: 0,
    symptoms: ['chewed_holes', 'stem_wilt'],
    notes: 'Young maize leaves ragged with wet sawdust-like frass inside the central whorl.',
  },
];

export const CropDoctorView: React.FC<CropDoctorViewProps> = ({
  isOnline,
  selectedCropId,
  onSelectCropId,
  district,
  onChangeDistrict,
  plotSizeValue,
  onChangePlotSize,
  plotUnit,
  onChangePlotUnit,
  onReportGenerated,
  onQueueOfflineCheck,
  latestReport,
}) => {
  const activeCrop = BIHAR_CROPS.find((c) => c.id === selectedCropId) ?? BIHAR_CROPS[0];
  const [growthStage, setGrowthStage] = useState<string>(activeCrop.stages[1] || activeCrop.stages[0]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomArea[]>([]);
  const [notes, setNotes] = useState('');
  const [compressedImage, setCompressedImage] = useState<CompressedImageResult | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [queuedNotice, setQueuedNotice] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unitConfig = BIHAR_LAND_UNITS.find((u) => u.id === plotUnit) ?? BIHAR_LAND_UNITS[0];
  const acresEquivalent = convertToAcres(plotSizeValue, plotUnit);

  const handleCropChange = (id: BiharCropId) => {
    onSelectCropId(id);
    const crop = BIHAR_CROPS.find((c) => c.id === id);
    if (crop) {
      setGrowthStage(crop.stages[0]);
    }
    setErrorMsg(null);
  };

  const toggleSymptom = (id: SymptomArea) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    setErrorMsg(null);
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setIsCompressing(true);
    try {
      const result = await compressCropImage(file);
      setCompressedImage(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process photo.');
    } finally {
      setIsCompressing(false);
    }
  };

  const applySampleCase = (preset: QuickCasePreset) => {
    const crop = BIHAR_CROPS.find((c) => c.id === preset.cropId) ?? BIHAR_CROPS[0];
    onSelectCropId(preset.cropId);
    onChangeDistrict(preset.district);
    setGrowthStage(crop.stages[preset.stageIdx] || crop.stages[0]);
    setSelectedSymptoms(preset.symptoms);
    setNotes(preset.notes);
    setErrorMsg(null);
    setQueuedNotice(null);
  };

  const buildOfflineAtlasReport = (): AIDiagnosisReport | null => {
    const cropDiseases = OFFLINE_BIHAR_ATLAS.filter((d) => d.cropId === selectedCropId);
    if (cropDiseases.length === 0) return null;

    let bestMatch = cropDiseases[0];
    let bestScore = -1;
    for (const entry of cropDiseases) {
      const overlap = entry.symptomAreas.filter((s) => selectedSymptoms.includes(s)).length;
      if (overlap > bestScore) {
        bestScore = overlap;
        bestMatch = entry;
      }
    }

    const scale = Math.max(0.05, acresEquivalent);
    const totalWaterLiters = Math.max(5, Math.round(bestMatch.recommendedInput.waterLitersPerAcre * scale));
    const tanksCount = Math.max(0.5, Number((totalWaterLiters / 15).toFixed(1)));
    const estimatedCost = Math.max(25, Math.round(bestMatch.recommendedInput.estimatedCostPerAcreInr * scale));
    const potentialYieldValue = Math.round(
      activeCrop.typicalYieldQuintalPerAcre * scale * activeCrop.mspOrModalInrPerQuintal,
    );

    const symptomLabels = selectedSymptoms
      .map((s) => SYMPTOM_OPTIONS.find((opt) => opt.id === s)?.label)
      .filter(Boolean)
      .join(', ');

    return {
      id: `offline_${Date.now()}`,
      createdAt: new Date().toISOString(),
      source: 'offline_atlas',
      cropId: selectedCropId,
      cropName: activeCrop.name,
      district,
      growthStage,
      plotSizeValue,
      plotUnit,
      symptomsSummary: symptomLabels || notes || bestMatch.localRecognition,
      conditionName: bestMatch.name,
      severity: bestMatch.severity,
      confidenceNote: `Matched offline using ${bestMatch.localRecognition}. Check visually: ${bestMatch.visualCheck}`,
      summary: `Common in Bihar during ${bestMatch.triggerWeather.toLowerCase()}. ${bestMatch.visualCheck}`,
      immediateSteps48h: bestMatch.immediateActions,
      recommendedInput: {
        name: bestMatch.recommendedInput.product,
        dosePerLiter: bestMatch.recommendedInput.dosePerLiterWater,
        waterVolumeForPlot: `${totalWaterLiters} L (${tanksCount} × 15L tanks)`,
        totalQuantityForPlot: `Mix ${bestMatch.recommendedInput.dosePerLiterWater} in ${totalWaterLiters} L`,
        estimatedCostInr: estimatedCost,
        organicAlternative: bestMatch.recommendedInput.organicAlternative,
      },
      economicCheck: `Estimated input cost is ₹${estimatedCost.toLocaleString('en-IN')} for your plot, protecting an expected harvest worth ~₹${potentialYieldValue.toLocaleString('en-IN')} at ₹${activeCrop.mspOrModalInrPerQuintal.toLocaleString('en-IN')}/qtl.`,
      preventionNextSeason: [
        bestMatch.safetyNote,
        'Always inspect border rows twice a week in humid or foggy weather.',
      ],
      whenToVisitKrishiKendra: 'If symptoms keep spreading 4 days after treatment, bring 2–3 uprooted plants in a paper bag to your block Krishi Vigyan Kendra (KVK).',
    };
  };

  const handleRunOfflineMatch = () => {
    setErrorMsg(null);
    setQueuedNotice(null);
    const report = buildOfflineAtlasReport();
    if (!report) {
      setErrorMsg('No offline match found for this selection.');
      return;
    }
    onReportGenerated(report);
  };

  const handleQueueForLater = () => {
    const symptomLabels = selectedSymptoms
      .map((s) => SYMPTOM_OPTIONS.find((opt) => opt.id === s)?.label || s);
    onQueueOfflineCheck({
      id: `queue_${Date.now()}`,
      createdAt: new Date().toISOString(),
      cropId: selectedCropId,
      cropName: activeCrop.name,
      district,
      growthStage,
      plotSizeValue,
      plotUnit,
      symptoms: symptomLabels,
      notes,
      imageBase64: compressedImage?.base64,
      imageMimeType: compressedImage?.mimeType,
    });
    const offlineReport = buildOfflineAtlasReport();
    if (offlineReport) {
      onReportGenerated(offlineReport);
    }
    setQueuedNotice('Saved to Offline Queue. Immediate Offline Atlas guidance is shown below, and your photo/notes will sync to AI when signal returns.');
  };

  const handleAIDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setQueuedNotice(null);

    if (selectedSymptoms.length === 0 && !notes.trim() && !compressedImage) {
      setErrorMsg('Please attach a crop photo, pick at least one symptom, or write a short note.');
      return;
    }

    if (!isOnline) {
      handleQueueForLater();
      return;
    }

    const symptomLabels = selectedSymptoms.map(
      (s) => SYMPTOM_OPTIONS.find((opt) => opt.id === s)?.label || s,
    );

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName: `${activeCrop.name} (${activeCrop.localName})`,
          district,
          growthStage,
          plotSizeValue,
          plotUnitLabel: unitConfig.shortLabel,
          acresEquivalent,
          symptoms: symptomLabels,
          notes: notes.trim(),
          imageBase64: compressedImage?.base64,
          imageMimeType: compressedImage?.mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not reach AI diagnosis service.');
      }

      const report: AIDiagnosisReport = {
        id: `ai_${Date.now()}`,
        createdAt: new Date().toISOString(),
        source: 'ai',
        cropId: selectedCropId,
        cropName: activeCrop.name,
        district,
        growthStage,
        plotSizeValue,
        plotUnit,
        symptomsSummary: symptomLabels.join(', ') || notes.trim() || 'Leaf/crop photo analysis',
        conditionName: data.conditionName || 'Crop Stress Assessment',
        severity: ['Low', 'Moderate', 'High', 'Critical'].includes(data.severity)
          ? data.severity
          : 'Moderate',
        confidenceNote: data.confidenceNote || 'Verify visually on 5–10 plants across the field.',
        summary: data.summary || '',
        immediateSteps48h: Array.isArray(data.immediateSteps48h) ? data.immediateSteps48h : [],
        recommendedInput: {
          name: data.recommendedInput?.name || 'Consult block KVK before spraying',
          dosePerLiter: data.recommendedInput?.dosePerLiter || 'Follow label rate',
          waterVolumeForPlot: data.recommendedInput?.waterVolumeForPlot || '—',
          totalQuantityForPlot: data.recommendedInput?.totalQuantityForPlot || '—',
          estimatedCostInr: Number(data.recommendedInput?.estimatedCostInr) || 0,
          organicAlternative: data.recommendedInput?.organicAlternative || 'Neem oil (3 ml/L)',
        },
        economicCheck: data.economicCheck || '',
        preventionNextSeason: Array.isArray(data.preventionNextSeason) ? data.preventionNextSeason : [],
        whenToVisitKrishiKendra: data.whenToVisitKrishiKendra || '',
      };

      onReportGenerated(report);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network dropped during upload.';
      setErrorMsg(`${msg} You can still get immediate offline advice below.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#111C16] [text-wrap:balance]">
              Field Crop Doctor
            </h2>
            <p className="mt-1 text-sm text-[#4B5E52]">
              Snap a leaf photo or tap symptoms. Works online with AI and offline via the Bihar Field Atlas.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#596B60]">Quick test cases:</span>
          {SAMPLE_FIELD_CASES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applySampleCase(preset)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#D4DDD6] bg-[#F8F9F7] text-xs font-medium text-[#111C16] hover:bg-[#EAF0EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleAIDiagnose} className="mt-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#111C16] mb-2">
              1. Select Bihar Crop
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BIHAR_CROPS.map((crop) => {
                const active = crop.id === selectedCropId;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => handleCropChange(crop.id)}
                    className={`min-h-[52px] flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#156E3E] bg-[#ECFDF5] text-[#111C16]'
                        : 'border-[#E2E7E1] bg-white text-[#2C3A31] hover:bg-[#F8F9F7]'
                    }`}
                  >
                    <CropIllustration cropId={crop.id} className="w-8 h-8 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{crop.name}</div>
                      <div className="text-[11px] text-[#596B60] truncate">{crop.localName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-[#E2E7E1]">
            <div>
              <label htmlFor="doctor-district" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                District
              </label>
              <select
                id="doctor-district"
                value={district}
                onChange={(e) => onChangeDistrict(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
              >
                {BIHAR_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="doctor-stage" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Crop Stage
              </label>
              <select
                id="doctor-stage"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
              >
                {activeCrop.stages.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="doctor-plot-val" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Plot Size ({unitConfig.shortLabel})
              </label>
              <div className="flex gap-2">
                <input
                  id="doctor-plot-val"
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={plotSizeValue}
                  onChange={(e) => onChangePlotSize(Math.max(0.5, Number(e.target.value) || 1))}
                  className="w-20 min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-2.5 text-sm font-mono tabular-nums text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
                />
                <select
                  aria-label="Bihar Land Unit"
                  value={plotUnit}
                  onChange={(e) => onChangePlotUnit(e.target.value as LandUnit)}
                  className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-2.5 text-sm text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
                >
                  {BIHAR_LAND_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E7E1]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-[#111C16]">
                2. Photo of Affected Leaf / Plant (Optional)
              </span>
              {compressedImage && (
                <span className="text-xs font-mono tabular-nums text-[#156E3E] font-medium">
                  Compressed to {compressedImage.sizeKb} KB
                </span>
              )}
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleImageFile(e.target.files?.[0])}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageFile(e.target.files?.[0])}
            />

            {!compressedImage ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isCompressing}
                  onClick={() => cameraInputRef.current?.click()}
                  className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-[#CBD5CD] bg-[#F8F9F7] px-4 py-2.5 text-sm font-semibold text-[#111C16] hover:bg-[#EDF1EC] transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#156E3E]" />
                  {isCompressing ? 'Compressing photo...' : 'Take Crop Photo'}
                </button>
                <button
                  type="button"
                  disabled={isCompressing}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-[#CBD5CD] bg-white px-4 py-2.5 text-sm font-semibold text-[#111C16] hover:bg-[#F8F9F7] transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#4B5E52]" />
                  Choose from Phone Gallery
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E7E1] bg-[#F8F9F7] p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={compressedImage.dataUrl}
                    alt="Selected affected crop sample"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover border border-[#D4DDD6] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111C16]">Crop photo ready</div>
                    <div className="text-xs text-[#4B5E52] font-mono tabular-nums">
                      {compressedImage.width}×{compressedImage.height}px · {compressedImage.sizeKb} KB (low-data JPEG)
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCompressedImage(null)}
                  aria-label="Remove crop photo"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E2E7E1]">
            <label className="block text-sm font-semibold text-[#111C16] mb-2">
              3. What Do You See on the Crop?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SYMPTOM_OPTIONS.map((sym) => {
                const checked = selectedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`min-h-[48px] flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#156E3E] bg-[#ECFDF5] text-[#111C16]'
                        : 'border-[#E2E7E1] bg-white text-[#2C3A31] hover:bg-[#F8F9F7]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                        checked ? 'bg-[#156E3E] border-[#156E3E] text-white' : 'border-[#94A399] bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#111C16]">{sym.label}</div>
                      <div className="text-[11px] text-[#596B60]">{sym.hint}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label htmlFor="field-notes" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Extra Field Details (Optional — e.g. recent rain, fog, fertilizer applied)
              </label>
              <textarea
                id="field-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Example: White powder under leaves after 2 days of fog, applied Urea 5 days ago..."
                className="w-full rounded-xl border border-[#CBD5CD] bg-white px-3.5 py-2.5 text-sm text-[#111C16] placeholder:text-[#7E8F85] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          {queuedNotice && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]">
              {queuedNotice}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            {isOnline ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#156E3E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#115932] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing with Crop AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Get AI Diagnosis &amp; Plot Dose
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleQueueForLater}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#B45309] px-5 py-3 text-sm font-semibold text-white hover:bg-[#92400E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Clock className="w-4 h-4" />
                Save to Offline Queue &amp; Match Now
              </button>
            )}

            <button
              type="button"
              onClick={handleRunOfflineMatch}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5CD] bg-white px-5 py-3 text-sm font-semibold text-[#111C16] hover:bg-[#F8F9F7] transition-colors cursor-pointer whitespace-nowrap"
            >
              <CloudOff className="w-4 h-4 text-[#4B5E52]" />
              Instant Offline Match
            </button>
          </div>
        </form>
      </section>

      {latestReport && <DiagnosisReportCard report={latestReport} />}
    </div>
  );
};
