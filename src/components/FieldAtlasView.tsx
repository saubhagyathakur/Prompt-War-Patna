import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, ShieldAlert } from 'lucide-react';
import {
  BIHAR_CROPS,
  OFFLINE_BIHAR_ATLAS,
  SYMPTOM_OPTIONS,
  convertToAcres,
  formatPlotLabel,
  type BiharCropId,
  type LandUnit,
  type SymptomArea,
} from '../data/biharCrops';
import { CropIllustration } from './CropIllustration';

interface FieldAtlasViewProps {
  selectedCropId: BiharCropId | 'all';
  onSelectCropFilter: (id: BiharCropId | 'all') => void;
  plotSizeValue: number;
  plotUnit: LandUnit;
}

export const FieldAtlasView: React.FC<FieldAtlasViewProps> = ({
  selectedCropId,
  onSelectCropFilter,
  plotSizeValue,
  plotUnit,
}) => {
  const [query, setQuery] = useState('');
  const [symptomFilter, setSymptomFilter] = useState<SymptomArea | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(OFFLINE_BIHAR_ATLAS[0].id);

  const acresEquivalent = convertToAcres(plotSizeValue, plotUnit);

  const filteredDiseases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFLINE_BIHAR_ATLAS.filter((item) => {
      if (selectedCropId !== 'all' && item.cropId !== selectedCropId) return false;
      if (symptomFilter !== 'all' && !item.symptomAreas.includes(symptomFilter)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.localRecognition.toLowerCase().includes(q) ||
        item.visualCheck.toLowerCase().includes(q) ||
        item.recommendedInput.product.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCropId, symptomFilter]);

  return (
    <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#111C16] [text-wrap:balance]">
            Offline Bihar Crop Atlas
          </h2>
          <p className="mt-1 text-sm text-[#4B5E52]">
            100% stored on your phone. Dosages below automatically scale to{' '}
            <span className="font-mono tabular-nums font-semibold text-[#111C16]">
              {formatPlotLabel(plotSizeValue, plotUnit)}
            </span>
            .
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#596B60] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search disease, Hindi term (Jhulsa, Mahu, Gerua)..."
            className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-[#F8F9F7] pl-10 pr-3.5 text-sm text-[#111C16] placeholder:text-[#7E8F85] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
          />
        </div>

        <select
          aria-label="Filter by symptom"
          value={symptomFilter}
          onChange={(e) => setSymptomFilter(e.target.value as SymptomArea | 'all')}
          className="min-h-[44px] rounded-xl border border-[#CBD5CD] bg-white px-3 text-sm text-[#111C16] focus:outline-none focus:ring-2 focus:ring-[#156E3E]"
        >
          <option value="all">All symptoms</option>
          {SYMPTOM_OPTIONS.map((sym) => (
            <option key={sym.id} value={sym.id}>
              {sym.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectCropFilter('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCropId === 'all'
              ? 'bg-[#111C16] text-white'
              : 'bg-[#F1F4F0] text-[#3F4E44] hover:bg-[#E4EAE3]'
          }`}
        >
          All Crops ({OFFLINE_BIHAR_ATLAS.length})
        </button>
        {BIHAR_CROPS.map((crop) => (
          <button
            key={crop.id}
            type="button"
            onClick={() => onSelectCropFilter(crop.id)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCropId === crop.id
                ? 'bg-[#156E3E] text-white'
                : 'bg-[#F1F4F0] text-[#3F4E44] hover:bg-[#E4EAE3]'
            }`}
          >
            {crop.name}
          </button>
        ))}
      </div>

      <div className="mt-5 divide-y divide-[#E2E7E1] border-t border-[#E2E7E1]">
        {filteredDiseases.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#596B60]">
            No matching crop condition found. Clear the search or pick another crop filter.
          </div>
        ) : (
          filteredDiseases.map((entry) => {
            const crop = BIHAR_CROPS.find((c) => c.id === entry.cropId)!;
            const isOpen = expandedId === entry.id;
            const scale = Math.max(0.05, acresEquivalent);
            const scaledWater = Math.max(5, Math.round(entry.recommendedInput.waterLitersPerAcre * scale));
            const scaledCost = Math.max(25, Math.round(entry.recommendedInput.estimatedCostPerAcreInr * scale));

            return (
              <div key={entry.id} className="py-4">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : entry.id)}
                  className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CropIllustration cropId={entry.cropId} className="w-10 h-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#596B60]">
                        <span>{crop.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.localRecognition}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            entry.severity === 'Critical'
                              ? 'font-semibold text-[#991B1B]'
                              : entry.severity === 'High'
                                ? 'font-semibold text-[#9A3412]'
                                : 'font-semibold text-[#92400E]'
                          }
                        >
                          {entry.severity} Risk
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#111C16] truncate">{entry.name}</h3>
                    </div>
                  </div>
                  <span className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#4B5E52] shrink-0">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-3 pl-0 sm:pl-13 space-y-4 text-sm text-[#2C3A31]">
                    <div className="rounded-xl bg-[#F8F9F7] p-3.5">
                      <div className="text-xs font-semibold text-[#4B5E52]">How to Confirm in the Field</div>
                      <p className="mt-1 leading-relaxed">{entry.visualCheck}</p>
                      <p className="mt-1.5 text-xs text-[#596B60]">
                        Trigger weather: {entry.triggerWeather}
                      </p>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-[#111C16]">Immediate Cultural Actions</div>
                      <ul className="mt-1.5 space-y-1.5">
                        {entry.immediateActions.map((act, idx) => (
                          <li key={idx}>• {act}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E2E7E1]">
                      <div>
                        <div className="text-xs text-[#596B60]">Recommended Treatment</div>
                        <div className="mt-0.5 font-semibold text-[#111C16]">
                          {entry.recommendedInput.product}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#596B60]">Mix Rate &amp; Plot Water</div>
                        <div className="mt-0.5 font-mono tabular-nums font-semibold text-[#111C16]">
                          {entry.recommendedInput.dosePerLiterWater} · {scaledWater} L
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#596B60]">Est. Plot Input Cost</div>
                        <div className="mt-0.5 font-mono tabular-nums font-semibold text-[#156E3E]">
                          ₹{scaledCost} ({formatPlotLabel(plotSizeValue, plotUnit)})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-xs text-[#4B5E52]">
                      <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111C16]">Organic &amp; Safety: </span>
                        {entry.recommendedInput.organicAlternative} {entry.safetyNote}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
