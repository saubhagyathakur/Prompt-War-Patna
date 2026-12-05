import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, ShieldAlert, Sprout } from 'lucide-react';
import { formatPlotLabel } from '../data/biharCrops';
import type { AIDiagnosisReport } from '../lib/offlineStorage';

interface DiagnosisReportCardProps {
  report: AIDiagnosisReport;
}

export const DiagnosisReportCard: React.FC<DiagnosisReportCardProps> = ({ report }) => {
  const [copied, setCopied] = useState(false);

  const severityMeta = (() => {
    switch (report.severity) {
      case 'Critical':
        return {
          textClass: 'text-[#991B1B]',
          bgClass: 'bg-[#FEF2F2] border-[#FECACA]',
          Icon: ShieldAlert,
          label: 'Critical — Act within 24 hours',
        };
      case 'High':
        return {
          textClass: 'text-[#9A3412]',
          bgClass: 'bg-[#FFF7ED] border-[#FED7AA]',
          Icon: AlertTriangle,
          label: 'High Priority — Treat within 48 hours',
        };
      case 'Moderate':
        return {
          textClass: 'text-[#92400E]',
          bgClass: 'bg-[#FFFBEB] border-[#FDE68A]',
          Icon: AlertTriangle,
          label: 'Moderate — Monitor and spot treat',
        };
      default:
        return {
          textClass: 'text-[#156E3E]',
          bgClass: 'bg-[#ECFDF5] border-[#A7F3D0]',
          Icon: CheckCircle2,
          label: 'Low Risk — Preventive care advised',
        };
    }
  })();

  const handleCopyForDealer = async () => {
    const summaryText = [
      `FasalMitra Bihar Field Report`,
      `Crop: ${report.cropName} (${report.growthStage}) · ${report.district}`,
      `Plot: ${formatPlotLabel(report.plotSizeValue, report.plotUnit)}`,
      `Diagnosis: ${report.conditionName} (${report.severity})`,
      `Recommended Input: ${report.recommendedInput.name}`,
      `Mixing Rate: ${report.recommendedInput.dosePerLiter}`,
      `Total Water: ${report.recommendedInput.waterVolumeForPlot}`,
      `Total Qty Needed: ${report.recommendedInput.totalQuantityForPlot}`,
      `Estimated Cost: Rs ${report.recommendedInput.estimatedCostInr}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const SeverityIcon = severityMeta.Icon;

  return (
    <article className="rounded-2xl bg-white border border-[#E2E7E1] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4B5E52]">
            <span>{report.source === 'ai' ? 'AI Field Diagnosis' : 'Offline Bihar Atlas Match'}</span>
            <span aria-hidden="true">·</span>
            <span>{report.cropName}</span>
            <span aria-hidden="true">·</span>
            <span>{report.district}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatPlotLabel(report.plotSizeValue, report.plotUnit)}</span>
          </div>
          <h3 className="mt-1.5 text-xl sm:text-2xl font-bold text-[#111C16] [text-wrap:balance]">
            {report.conditionName}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleCopyForDealer}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#CBD5CD] bg-[#F8F9F7] px-3.5 py-2 text-xs font-semibold text-[#111C16] hover:bg-[#EDF1EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#156E3E]" /> : <Copy className="w-4 h-4 text-[#4B5E52]" />}
          {copied ? 'Copied' : 'Copy for Shop'}
        </button>
      </div>

      <div className={`mt-4 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${severityMeta.bgClass} ${severityMeta.textClass}`}>
        <SeverityIcon className="w-4 h-4 shrink-0" />
        <span>{severityMeta.label}</span>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-[#2C3A31]">{report.summary}</p>
      <p className="mt-1.5 text-xs text-[#596B60]">{report.confidenceNote}</p>

      <div className="mt-5 pt-5 border-t border-[#E2E7E1]">
        <h4 className="text-sm font-bold text-[#111C16]">01. Next 48 Hours in the Field</h4>
        <ol className="mt-3 space-y-2.5">
          {report.immediateSteps48h.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm text-[#2C3A31] leading-relaxed">
              <span className="font-mono tabular-nums text-xs font-semibold text-[#156E3E] pt-0.5 shrink-0">
                0{idx + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 pt-5 border-t border-[#E2E7E1]">
        <h4 className="text-sm font-bold text-[#111C16]">02. Exact Dose for Your Plot</h4>
        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-[#596B60]">Recommended Input</dt>
            <dd className="mt-0.5 font-semibold text-[#111C16]">{report.recommendedInput.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#596B60]">Mix Rate per Liter</dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#111C16]">
              {report.recommendedInput.dosePerLiter}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#596B60]">Water Volume Needed</dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#111C16]">
              {report.recommendedInput.waterVolumeForPlot}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#596B60]">Total Quantity &amp; Est. Cost</dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-[#156E3E]">
              {report.recommendedInput.totalQuantityForPlot} · ₹{report.recommendedInput.estimatedCostInr}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F3F6F2] px-3.5 py-3 text-sm text-[#2C3A31]">
          <Sprout className="w-4 h-4 text-[#156E3E] mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold text-[#111C16]">Organic / Low-Cost Option: </span>
            {report.recommendedInput.organicAlternative}
          </div>
        </div>
      </div>

      <div className="mt-5 pt-5 border-t border-[#E2E7E1]">
        <h4 className="text-sm font-bold text-[#111C16]">03. Profit &amp; Cost Check</h4>
        <p className="mt-1.5 text-sm text-[#2C3A31] leading-relaxed">{report.economicCheck}</p>
      </div>

      <div className="mt-5 pt-5 border-t border-[#E2E7E1] grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <h4 className="text-sm font-bold text-[#111C16]">Prevention</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-[#3F4E44]">
            {report.preventionNextSeason.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-[#111C16]">When to Visit Krishi Kendra (KVK)</h4>
          <p className="mt-2 text-sm text-[#3F4E44] leading-relaxed">{report.whenToVisitKrishiKendra}</p>
        </div>
      </div>
    </article>
  );
};
