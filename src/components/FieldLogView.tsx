import React, { useState } from 'react';
import { Clock, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import {
  BIHAR_CROPS,
  BIHAR_LAND_UNITS,
  convertToAcres,
  formatPlotLabel,
  type LandUnit,
} from '../data/biharCrops';
import type { AIDiagnosisReport, QueuedFieldCheck } from '../lib/offlineStorage';
import { DiagnosisReportCard } from './DiagnosisReportCard';

interface FieldLogViewProps {
  isOnline: boolean;
  logs: AIDiagnosisReport[];
  queuedChecks: QueuedFieldCheck[];
  plotSizeValue: number;
  plotUnit: LandUnit;
  onDeleteLog: (id: string) => void;
  onSyncQueuedItem: (item: QueuedFieldCheck) => Promise<void>;
  onRemoveQueuedItem: (id: string) => void;
}

export const FieldLogView: React.FC<FieldLogViewProps> = ({
  isOnline,
  logs,
  queuedChecks,
  plotSizeValue,
  plotUnit,
  onDeleteLog,
  onSyncQueuedItem,
  onRemoveQueuedItem,
}) => {
  const [selectedLogId, setSelectedLogId] = useState<string | null>(logs[0]?.id || null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const selectedLog = logs.find((l) => l.id === selectedLogId) ?? logs[0] ?? null;
  const acresEquivalent = convertToAcres(plotSizeValue, plotUnit);
  const unitLabel = BIHAR_LAND_UNITS.find((u) => u.id === plotUnit)?.shortLabel ?? 'Katha';

  const handleSyncOne = async (item: QueuedFieldCheck) => {
    if (!isOnline) {
      setSyncError('Still offline. Sync will work as soon as mobile data returns.');
      return;
    }
    setSyncError(null);
    setSyncingId(item.id);
    try {
      await onSyncQueuedItem(item);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync failed; item remains safely queued.');
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {queuedChecks.length > 0 && (
        <section className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#92400E] flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Offline Field Queue ({queuedChecks.length})
              </h2>
              <p className="mt-1 text-sm text-[#78350F]">
                Saved while signal was down. Tap Sync Now when internet returns to get full AI diagnosis.
              </p>
            </div>
          </div>

          {syncError && (
            <div className="mt-3 rounded-lg bg-white border border-[#FECACA] px-3 py-2 text-xs text-[#991B1B]">
              {syncError}
            </div>
          )}

          <div className="mt-4 divide-y divide-[#FDE68A]">
            {queuedChecks.map((item) => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#111C16]">
                    {item.cropName} · {item.district}
                  </div>
                  <div className="text-xs text-[#78350F] truncate">
                    {item.symptoms.join(', ') || item.notes || 'Queued crop check'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={!isOnline || syncingId === item.id}
                    onClick={() => handleSyncOne(item)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#156E3E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115932] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {syncingId === item.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveQueuedItem(item.id)}
                    aria-label="Discard queued check"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#92400E] hover:bg-[#FDE68A]/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold text-[#111C16]">Saved Field Log</h2>
        <p className="mt-1 text-sm text-[#4B5E52]">
          Stored on this phone so you can show your treatment dose at any Krishi Kendra or shop offline.
        </p>

        {logs.length === 0 ? (
          <div className="mt-6 rounded-xl bg-[#F8F9F7] border border-[#E2E7E1] p-6 text-center text-sm text-[#596B60]">
            No field checks saved yet. Run a check in Crop Doctor to save your first report locally.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <div className="divide-y divide-[#E2E7E1] border-t border-b border-[#E2E7E1]">
              {logs.map((log) => {
                const active = selectedLog?.id === log.id;
                const dateLabel = new Date(log.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                });
                return (
                  <div
                    key={log.id}
                    className={`py-3 px-2 flex items-center justify-between gap-3 transition-colors ${
                      active ? 'bg-[#F3F6F2]' : 'hover:bg-[#F8F9F7]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLogId(log.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer min-h-[44px] flex flex-col justify-center"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#596B60]">
                        <span>{dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{log.cropName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{log.district}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">₹{log.recommendedInput.estimatedCostInr}</span>
                      </div>
                      <div className="text-sm font-bold text-[#111C16] truncate">
                        {log.conditionName}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      aria-label="Delete saved report"
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#596B60] hover:text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {selectedLog && <DiagnosisReportCard report={selectedLog} />}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#111C16]">
              Bihar Mandi &amp; MSP Reference (Offline)
            </h3>
            <p className="mt-1 text-sm text-[#4B5E52]">
              Expected harvest value calculated for {formatPlotLabel(plotSizeValue, plotUnit)} ({plotSizeValue}{' '}
              {unitLabel}) to help decide if spraying pays back.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E7E1] text-xs text-[#596B60]">
                <th className="py-2.5 pr-4 font-semibold">Crop</th>
                <th className="py-2.5 pr-4 font-semibold">Main Bihar Mandi Hub</th>
                <th className="py-2.5 pr-4 font-semibold text-right">MSP / Modal</th>
                <th className="py-2.5 font-semibold text-right">Est. Plot Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7E1]">
              {BIHAR_CROPS.map((crop) => {
                const estPlotValue = Math.round(
                  crop.typicalYieldQuintalPerAcre * acresEquivalent * crop.mspOrModalInrPerQuintal,
                );
                return (
                  <tr key={crop.id}>
                    <td className="py-3 pr-4 font-semibold text-[#111C16] whitespace-nowrap">
                      {crop.name} <span className="text-xs font-normal text-[#596B60]">({crop.localName})</span>
                    </td>
                    <td className="py-3 pr-4 text-[#3F4E44]">{crop.mandiHub}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#111C16] whitespace-nowrap">
                      ₹{crop.mspOrModalInrPerQuintal.toLocaleString('en-IN')}/qtl
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums font-semibold text-[#156E3E] whitespace-nowrap">
                      ₹{estPlotValue.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
