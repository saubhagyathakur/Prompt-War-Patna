import React, { useState } from 'react';
import { Calculator, Droplets, Loader2, Sparkles } from 'lucide-react';
import {
  BIHAR_CROPS,
  BIHAR_FERTILIZER_PRESETS,
  BIHAR_LAND_UNITS,
  convertToAcres,
  formatPlotLabel,
  type BiharCropId,
  type LandUnit,
} from '../data/biharCrops';
import type { IrrigationPlanResult } from '../lib/offlineStorage';

interface DosageIrrigationViewProps {
  isOnline: boolean;
  selectedCropId: BiharCropId;
  onSelectCropId: (id: BiharCropId) => void;
  district: string;
  plotSizeValue: number;
  onChangePlotSize: (v: number) => void;
  plotUnit: LandUnit;
  onChangePlotUnit: (u: LandUnit) => void;
  lastIrrigationPlan: IrrigationPlanResult | null;
  onSaveIrrigationPlan: (plan: IrrigationPlanResult) => void;
}

const SPRAY_RATE_PRESETS = [
  { label: '0.4 g/L (Emamectin / Imidacloprid)', rate: 0.4, unit: 'g/ml' },
  { label: '0.6 g/L (Tricyclazole / Pymetrozine)', rate: 0.6, unit: 'g/ml' },
  { label: '1.0 ml/L (Propiconazole Tilt)', rate: 1.0, unit: 'ml' },
  { label: '2.5 g/L (Mancozeb / Curzate)', rate: 2.5, unit: 'g' },
  { label: '3.0 ml/L (Neem Oil 1500 ppm)', rate: 3.0, unit: 'ml' },
];

export const DosageIrrigationView: React.FC<DosageIrrigationViewProps> = ({
  isOnline,
  selectedCropId,
  onSelectCropId,
  district,
  plotSizeValue,
  onChangePlotSize,
  plotUnit,
  onChangePlotUnit,
  lastIrrigationPlan,
  onSaveIrrigationPlan,
}) => {
  const [tankLiters, setTankLiters] = useState<number>(15);
  const [dosePerLiter, setDosePerLiter] = useState<number>(2.5);
  const [waterPerAcre, setWaterPerAcre] = useState<number>(200);
  const [selectedFertId, setSelectedFertId] = useState<string>(BIHAR_FERTILIZER_PRESETS[0].id);

  const activeCrop = BIHAR_CROPS.find((c) => c.id === selectedCropId) ?? BIHAR_CROPS[0];
  const [growthStage, setGrowthStage] = useState<string>(activeCrop.stages[0]);
  const [soilCondition, setSoilCondition] = useState<string>('Dry top 3 cm (light cracks)');
  const [daysSinceRain, setDaysSinceRain] = useState<number>(9);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const unitConfig = BIHAR_LAND_UNITS.find((u) => u.id === plotUnit) ?? BIHAR_LAND_UNITS[0];
  const acresEquivalent = convertToAcres(plotSizeValue, plotUnit);

  const totalWaterNeeded = Math.max(2, Math.round(acresEquivalent * waterPerAcre));
  const tanksNeeded = Number((totalWaterNeeded / tankLiters).toFixed(1));
  const dosePerTank = Number((dosePerLiter * tankLiters).toFixed(1));
  const totalProductNeeded = Math.round(totalWaterNeeded * dosePerLiter);

  const activeFert =
    BIHAR_FERTILIZER_PRESETS.find((f) => f.id === selectedFertId) ?? BIHAR_FERTILIZER_PRESETS[0];

  const handleCropSelect = (id: BiharCropId) => {
    onSelectCropId(id);
    const found = BIHAR_CROPS.find((c) => c.id === id);
    if (found) {
      setGrowthStage(found.stages[0]);
    }
    const matchingFert = BIHAR_FERTILIZER_PRESETS.find((f) => f.cropId === id);
    if (matchingFert) {
      setSelectedFertId(matchingFert.id);
    }
  };

  const handleGenerateIrrigationPlan = async () => {
    setPlanError(null);
    if (!isOnline) {
      setPlanError('You are offline right now. Use the offline Bihar water guidance shown above until signal returns.');
      return;
    }

    setIsLoadingPlan(true);
    try {
      const response = await fetch('/api/irrigation-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName: `${activeCrop.name} (${activeCrop.localName})`,
          district,
          growthStage,
          soilCondition,
          daysSinceRain,
          plotSizeValue,
          plotUnitLabel: unitConfig.shortLabel,
          acresEquivalent,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate irrigation plan.');
      }

      const plan: IrrigationPlanResult = {
        id: `irr_${Date.now()}`,
        createdAt: new Date().toISOString(),
        cropName: activeCrop.name,
        district,
        growthStage,
        irrigateToday: Boolean(data.irrigateToday),
        urgencyLabel: data.urgencyLabel || 'Check soil moisture before pumping',
        waterDepthAdvice: data.waterDepthAdvice || activeCrop.waterNeedNote,
        bestSprayWindow: data.bestSprayWindow || 'Early morning (6–9 AM) or after 4:30 PM',
        sevenDayChecklist: Array.isArray(data.sevenDayChecklist) ? data.sevenDayChecklist : [],
        costSavingTip: data.costSavingTip || '',
      };
      onSaveIrrigationPlan(plan);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to reach AI planner.');
    } finally {
      setIsLoadingPlan(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#111C16] [text-wrap:balance]">
              Bihar Katha &amp; Bigha Dosage Calculator
            </h2>
            <p className="mt-1 text-sm text-[#4B5E52]">
              Works 100% offline. Avoid burning crops or over-buying inputs at the agro shop.
            </p>
          </div>
          <Calculator className="w-5 h-5 text-[#156E3E] shrink-0 mt-1" />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="calc-plot-size" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Plot Area
            </label>
            <input
              id="calc-plot-size"
              type="number"
              min={0.5}
              step={0.5}
              value={plotSizeValue}
              onChange={(e) => onChangePlotSize(Math.max(0.5, Number(e.target.value) || 1))}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm font-mono tabular-nums text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="calc-unit" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Local Bihar Unit ({acresEquivalent.toFixed(3)} Acres)
            </label>
            <select
              id="calc-unit"
              value={plotUnit}
              onChange={(e) => onChangePlotUnit(e.target.value as LandUnit)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
            >
              {BIHAR_LAND_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} — {u.regionNote}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E2E7E1]">
          <h3 className="text-base font-bold text-[#111C16]">01. Spray Tank Mix Calculator</h3>

          <div className="mt-3 flex flex-wrap gap-2">
            {SPRAY_RATE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDosePerLiter(p.rate)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  dosePerLiter === p.rate
                    ? 'border-[#156E3E] bg-[#ECFDF5] text-[#156E3E] font-semibold'
                    : 'border-[#D4DDD6] bg-[#F8F9F7] text-[#2C3A31] hover:bg-[#EDF1EC]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="calc-dose" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Dose per Liter (g or ml/L)
              </label>
              <input
                id="calc-dose"
                type="number"
                min={0.1}
                step={0.1}
                value={dosePerLiter}
                onChange={(e) => setDosePerLiter(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm font-mono tabular-nums text-[#111C16]"
              />
            </div>

            <div>
              <label htmlFor="calc-tank" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Sprayer Tank Size
              </label>
              <select
                id="calc-tank"
                value={tankLiters}
                onChange={(e) => setTankLiters(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
              >
                <option value={15}>15 L Manual Knapsack</option>
                <option value={16}>16 L Battery Sprayer</option>
                <option value={20}>20 L Power Sprayer</option>
              </select>
            </div>

            <div>
              <label htmlFor="calc-water-acre" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
                Crop Canopy Water Need
              </label>
              <select
                id="calc-water-acre"
                value={waterPerAcre}
                onChange={(e) => setWaterPerAcre(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
              >
                <option value={160}>160 L/acre (Young crop)</option>
                <option value={200}>200 L/acre (Standard full field)</option>
                <option value={320}>320 L/acre (Litchi orchard trees)</option>
              </select>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl bg-[#F3F6F2] p-4">
            <div>
              <dt className="text-xs text-[#596B60]">Water for Plot</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {totalWaterNeeded} L
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">Sprayer Tanks</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {tanksNeeded} tanks
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">Add Per {tankLiters}L Tank</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#156E3E]">
                {dosePerTank} g/ml
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">Buy Exactly</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {totalProductNeeded} g/ml
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E2E7E1]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#111C16]">02. Fertilizer Dose for {formatPlotLabel(plotSizeValue, plotUnit)}</h3>
            <select
              aria-label="Fertilizer crop preset"
              value={selectedFertId}
              onChange={(e) => setSelectedFertId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
            >
              {BIHAR_FERTILIZER_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.stageLabel}
                </option>
              ))}
            </select>
          </div>

          <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl bg-[#F8F9F7] border border-[#E2E7E1] p-4">
            <div>
              <dt className="text-xs text-[#596B60]">Urea (46% N)</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {(activeFert.ureaKgPerAcre * acresEquivalent).toFixed(1)} kg
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">DAP (18-46-0)</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {(activeFert.dapKgPerAcre * acresEquivalent).toFixed(1)} kg
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">MOP Potash</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {(activeFert.mopKgPerAcre * acresEquivalent).toFixed(1)} kg
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#596B60]">Zinc Sulphate</dt>
              <dd className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#111C16]">
                {(activeFert.zincKgPerAcre * acresEquivalent).toFixed(1)} kg
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 text-xs text-[#4B5E52]">{activeFert.note}</p>
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[#111C16]">
              Irrigation &amp; Spray Timing Check
            </h3>
            <p className="mt-1 text-sm text-[#4B5E52]">
              Save diesel pump runs by matching irrigation to critical growth windows.
            </p>
          </div>
          <Droplets className="w-5 h-5 text-[#156E3E] shrink-0 mt-1" />
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="irr-crop" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Crop
            </label>
            <select
              id="irr-crop"
              value={selectedCropId}
              onChange={(e) => handleCropSelect(e.target.value as BiharCropId)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
            >
              {BIHAR_CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="irr-stage" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Stage
            </label>
            <select
              id="irr-stage"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
            >
              {activeCrop.stages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="irr-soil" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Soil Moisture Feel
            </label>
            <select
              id="irr-soil"
              value={soilCondition}
              onChange={(e) => setSoilCondition(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16]"
            >
              <option value="Dry top 3 cm (light cracks)">Dry top 3 cm (light cracks)</option>
              <option value="Moist ball forms when squeezed">Moist ball forms when squeezed</option>
              <option value="Wet or shallow standing water">Wet or shallow standing water</option>
            </select>
          </div>

          <div>
            <label htmlFor="irr-days" className="block text-xs font-semibold text-[#3F4E44] mb-1.5">
              Days Since Rain / Watering
            </label>
            <input
              id="irr-days"
              type="number"
              min={0}
              max={60}
              value={daysSinceRain}
              onChange={(e) => setDaysSinceRain(Math.max(0, Number(e.target.value) || 0))}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm font-mono tabular-nums text-[#111C16]"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-[#F3F6F2] px-4 py-3 text-sm text-[#2C3A31]">
          <span className="font-semibold text-[#111C16]">Bihar Offline Rule ({activeCrop.name}): </span>
          {activeCrop.waterNeedNote}
        </div>

        {planError && (
          <div className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
            {planError}
          </div>
        )}

        <div className="mt-4">
          <button
            type="button"
            disabled={isLoadingPlan}
            onClick={handleGenerateIrrigationPlan}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#156E3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115932] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isLoadingPlan ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Building 7-Day Plan...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Get AI 7-Day Irrigation &amp; Spray Plan
              </>
            )}
          </button>
        </div>

        {lastIrrigationPlan && (
          <div className="mt-5 pt-5 border-t border-[#E2E7E1] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[#596B60]">
                {lastIrrigationPlan.cropName} · {lastIrrigationPlan.growthStage} · {lastIrrigationPlan.district}
              </div>
              <span
                className={`text-xs font-bold ${
                  lastIrrigationPlan.irrigateToday ? 'text-[#B45309]' : 'text-[#156E3E]'
                }`}
              >
                {lastIrrigationPlan.urgencyLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-[#596B60]">Water Depth Advice</div>
                <p className="mt-0.5 font-medium text-[#111C16]">{lastIrrigationPlan.waterDepthAdvice}</p>
              </div>
              <div>
                <div className="text-xs text-[#596B60]">Safe Spray / Urea Window</div>
                <p className="mt-0.5 font-medium text-[#111C16]">{lastIrrigationPlan.bestSprayWindow}</p>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#3F4E44]">7-Day Checklist</div>
              <ul className="mt-1.5 space-y-1 text-sm text-[#2C3A31]">
                {lastIrrigationPlan.sevenDayChecklist.map((step, i) => (
                  <li key={i}>• {step}</li>
                ))}
              </ul>
            </div>

            {lastIrrigationPlan.costSavingTip && (
              <p className="text-xs text-[#156E3E] font-medium">
                Pump &amp; Input Tip: {lastIrrigationPlan.costSavingTip}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
