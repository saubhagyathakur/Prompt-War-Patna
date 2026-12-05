import { useEffect, useState } from 'react';
import { BookOpen, Calculator, ClipboardList, Stethoscope, WifiOff } from 'lucide-react';
import { CropDoctorView } from './components/CropDoctorView';
import { CropIllustration } from './components/CropIllustration';
import { DosageIrrigationView } from './components/DosageIrrigationView';
import { FieldAtlasView } from './components/FieldAtlasView';
import { FieldLogView } from './components/FieldLogView';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  BIHAR_CROPS,
  BIHAR_LAND_UNITS,
  OFFLINE_BIHAR_ATLAS,
  convertToAcres,
  formatPlotLabel,
  type BiharCropId,
  type LandUnit,
} from './data/biharCrops';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  deleteFieldLog,
  enqueueFieldCheck,
  loadFarmerPrefs,
  loadFieldLogs,
  loadLastIrrigationPlan,
  loadQueuedChecks,
  removeQueuedCheck,
  saveFarmerPrefs,
  saveFieldLog,
  saveLastIrrigationPlan,
  type AIDiagnosisReport,
  type IrrigationPlanResult,
  type QueuedFieldCheck,
} from './lib/offlineStorage';

type TabKey = 'doctor' | 'atlas' | 'dosage' | 'log';

export default function App() {
  const isOnline = useOnlineStatus();
  const initialPrefs = loadFarmerPrefs();

  const [activeTab, setActiveTab] = useState<TabKey>('doctor');
  const [selectedCropId, setSelectedCropId] = useState<BiharCropId>('paddy');
  const [atlasCropFilter, setAtlasCropFilter] = useState<BiharCropId | 'all'>('all');
  const [district, setDistrict] = useState<string>(initialPrefs.district);
  const [plotSizeValue, setPlotSizeValue] = useState<number>(initialPrefs.defaultPlotSize);
  const [plotUnit, setPlotUnit] = useState<LandUnit>(initialPrefs.defaultUnit);

  const [logs, setLogs] = useState<AIDiagnosisReport[]>(() => loadFieldLogs());
  const [latestReport, setLatestReport] = useState<AIDiagnosisReport | null>(() => loadFieldLogs()[0] ?? null);
  const [queuedChecks, setQueuedChecks] = useState<QueuedFieldCheck[]>(() => loadQueuedChecks());
  const [lastIrrigationPlan, setLastIrrigationPlan] = useState<IrrigationPlanResult | null>(() =>
    loadLastIrrigationPlan(),
  );

  useEffect(() => {
    saveFarmerPrefs({
      district,
      defaultUnit: plotUnit,
      defaultPlotSize: plotSizeValue,
    });
  }, [district, plotUnit, plotSizeValue]);

  const activeCrop = BIHAR_CROPS.find((c) => c.id === selectedCropId) ?? BIHAR_CROPS[0];
  const unitConfig = BIHAR_LAND_UNITS.find((u) => u.id === plotUnit) ?? BIHAR_LAND_UNITS[0];
  const acresEquivalent = convertToAcres(plotSizeValue, plotUnit);
  const estPlotValueInr = Math.round(
    activeCrop.typicalYieldQuintalPerAcre * acresEquivalent * activeCrop.mspOrModalInrPerQuintal,
  );

  const handleReportGenerated = (report: AIDiagnosisReport) => {
    setLatestReport(report);
    setLogs(saveFieldLog(report));
  };

  const handleQueueOfflineCheck = (item: QueuedFieldCheck) => {
    setQueuedChecks(enqueueFieldCheck(item));
  };

  const handleDeleteLog = (id: string) => {
    const next = deleteFieldLog(id);
    setLogs(next);
    if (latestReport?.id === id) {
      setLatestReport(next[0] ?? null);
    }
  };

  const handleRemoveQueuedItem = (id: string) => {
    setQueuedChecks(removeQueuedCheck(id));
  };

  const handleSyncQueuedItem = async (item: QueuedFieldCheck) => {
    const itemUnitCfg = BIHAR_LAND_UNITS.find((u) => u.id === item.plotUnit) ?? BIHAR_LAND_UNITS[0];
    const itemAcres = convertToAcres(item.plotSizeValue, item.plotUnit);

    const response = await fetch('/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cropName: item.cropName,
        district: item.district,
        growthStage: item.growthStage,
        plotSizeValue: item.plotSizeValue,
        plotUnitLabel: itemUnitCfg.shortLabel,
        acresEquivalent: itemAcres,
        symptoms: item.symptoms,
        notes: item.notes,
        imageBase64: item.imageBase64,
        imageMimeType: item.imageMimeType,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Could not sync queued check.');
    }

    const syncedReport: AIDiagnosisReport = {
      id: `ai_${Date.now()}`,
      createdAt: new Date().toISOString(),
      source: 'ai',
      cropId: item.cropId,
      cropName: item.cropName,
      district: item.district,
      growthStage: item.growthStage,
      plotSizeValue: item.plotSizeValue,
      plotUnit: item.plotUnit,
      symptomsSummary: item.symptoms.join(', ') || item.notes || 'Synced field check',
      conditionName: data.conditionName || 'Crop Stress Assessment',
      severity: ['Low', 'Moderate', 'High', 'Critical'].includes(data.severity)
        ? data.severity
        : 'Moderate',
      confidenceNote: data.confidenceNote || 'Synced from offline field queue.',
      summary: data.summary || '',
      immediateSteps48h: Array.isArray(data.immediateSteps48h) ? data.immediateSteps48h : [],
      recommendedInput: {
        name: data.recommendedInput?.name || 'Consult block KVK',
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

    handleReportGenerated(syncedReport);
    setQueuedChecks(removeQueuedCheck(item.id));
  };

  const handleSaveIrrigationPlan = (plan: IrrigationPlanResult) => {
    setLastIrrigationPlan(plan);
    saveLastIrrigationPlan(plan);
  };

  const navItems: Array<{ key: TabKey; label: string; mobileLabel: string; Icon: typeof Stethoscope }> = [
    { key: 'doctor', label: 'Crop Doctor', mobileLabel: 'Doctor', Icon: Stethoscope },
    { key: 'atlas', label: 'Field Atlas', mobileLabel: 'Atlas', Icon: BookOpen },
    { key: 'dosage', label: 'Katha Dosage', mobileLabel: 'Dosage', Icon: Calculator },
    { key: 'log', label: 'Field Log', mobileLabel: 'Log', Icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#111C16]">
      <header className="relative md:sticky md:top-0 z-30 bg-[#F8F9F7]/95 backdrop-blur-md border-b border-[#E2E7E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('doctor');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111C16] whitespace-nowrap shrink-0"
          >
            FasalMitra Bihar
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map(({ key, label }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#156E3E] text-[#111C16] font-semibold'
                      : 'border-transparent text-[#4B5E52] hover:text-[#111C16]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton onFallbackAction={() => setActiveTab('doctor')} />
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="bg-[#FFFBEB] border-b border-[#FDE68A] text-[#92400E]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              Offline Mode — Field Atlas, Katha dosage calculator, and local diagnosis work without internet.
            </span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#596B60]">
            <span>Stage 02: Crop Growing &amp; Health Care</span>
            <span aria-hidden="true">·</span>
            <span>{district} District, Bihar</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatPlotLabel(plotSizeValue, plotUnit)}</span>
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#111C16] tracking-tight [text-wrap:balance]">
            Smarter crop care for Bihar fields, online or offline
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8 min-w-0">
            {activeTab === 'doctor' && (
              <CropDoctorView
                isOnline={isOnline}
                selectedCropId={selectedCropId}
                onSelectCropId={setSelectedCropId}
                district={district}
                onChangeDistrict={setDistrict}
                plotSizeValue={plotSizeValue}
                onChangePlotSize={setPlotSizeValue}
                plotUnit={plotUnit}
                onChangePlotUnit={setPlotUnit}
                onReportGenerated={handleReportGenerated}
                onQueueOfflineCheck={handleQueueOfflineCheck}
                latestReport={latestReport}
              />
            )}

            {activeTab === 'atlas' && (
              <FieldAtlasView
                selectedCropId={atlasCropFilter}
                onSelectCropFilter={setAtlasCropFilter}
                plotSizeValue={plotSizeValue}
                plotUnit={plotUnit}
              />
            )}

            {activeTab === 'dosage' && (
              <DosageIrrigationView
                isOnline={isOnline}
                selectedCropId={selectedCropId}
                onSelectCropId={setSelectedCropId}
                district={district}
                plotSizeValue={plotSizeValue}
                onChangePlotSize={setPlotSizeValue}
                plotUnit={plotUnit}
                onChangePlotUnit={setPlotUnit}
                lastIrrigationPlan={lastIrrigationPlan}
                onSaveIrrigationPlan={handleSaveIrrigationPlan}
              />
            )}

            {activeTab === 'log' && (
              <FieldLogView
                isOnline={isOnline}
                logs={logs}
                queuedChecks={queuedChecks}
                plotSizeValue={plotSizeValue}
                plotUnit={plotUnit}
                onDeleteLog={handleDeleteLog}
                onSyncQueuedItem={handleSyncQueuedItem}
                onRemoveQueuedItem={handleRemoveQueuedItem}
              />
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5">
              <div className="flex items-center gap-3">
                <CropIllustration cropId={activeCrop.id} className="w-11 h-11 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-[#596B60]">{activeCrop.season}</div>
                  <h2 className="text-lg font-bold text-[#111C16] truncate">
                    {activeCrop.name} ({activeCrop.localName})
                  </h2>
                </div>
              </div>

              <dl className="mt-4 pt-4 border-t border-[#E2E7E1] space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#596B60]">Your Plot Area</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#111C16] text-right">
                    {plotSizeValue} {unitConfig.shortLabel} ({acresEquivalent.toFixed(2)} ac)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#596B60]">Bihar MSP / Modal</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#111C16]">
                    ₹{activeCrop.mspOrModalInrPerQuintal.toLocaleString('en-IN')}/qtl
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#596B60]">Est. Plot Value</dt>
                  <dd className="font-mono tabular-nums font-bold text-[#156E3E]">
                    ₹{estPlotValueInr.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#596B60]">Key Mandi Hub</dt>
                  <dd className="font-medium text-[#111C16] text-right">{activeCrop.mandiHub}</dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-[#E2E7E1]">
                <div className="text-xs font-semibold text-[#3F4E44]">Water Window Rule</div>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5E52]">{activeCrop.waterNeedNote}</p>
              </div>
            </section>

            <section className="rounded-2xl bg-white border border-[#E2E7E1] p-5">
              <h2 className="text-base font-bold text-[#111C16]">Offline Phone Storage</h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#596B60]">Bihar Diseases Cached</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#111C16]">
                    {OFFLINE_BIHAR_ATLAS.length} guides
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#596B60]">Saved Field Reports</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#111C16]">
                    {logs.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#596B60]">Queued for AI Sync</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#B45309]">
                    {queuedChecks.length}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-[#E2E7E1] flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAtlasCropFilter(selectedCropId);
                    setActiveTab('atlas');
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5CD] bg-[#F8F9F7] px-4 py-2 text-xs font-semibold text-[#111C16] hover:bg-[#EDF1EC] transition-colors cursor-pointer"
                >
                  Open {activeCrop.name} Offline Guides
                </button>
                {queuedChecks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('log')}
                    className="w-full min-h-[44px] rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] transition-colors cursor-pointer"
                  >
                    Review {queuedChecks.length} Queued Check{queuedChecks.length > 1 ? 's' : ''}
                  </button>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <footer className="hidden md:block border-t border-[#E2E7E1] bg-white py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#596B60]">
          <span>FasalMitra Bihar · Built for farmers on basic smartphones &amp; patchy rural networks</span>
          <span>Always confirm chemical sprays with your block Krishi Vigyan Kendra (KVK) when unsure</span>
        </div>
      </footer>

      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E7E1] pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {navItems.map(({ key, mobileLabel, Icon }) => {
            const active = activeTab === key;
            const badgeCount = key === 'log' ? queuedChecks.length : 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#156E3E]' : 'text-[#596B60]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {badgeCount > 0 && (
                    <span className="absolute -top-1 -right-2.5 text-[10px] font-mono font-bold text-[#B45309]">
                      {badgeCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-none whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
