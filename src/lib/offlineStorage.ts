import type { BiharCropId, LandUnit } from '../data/biharCrops';

export interface AIDiagnosisReport {
  id: string;
  createdAt: string;
  source: 'ai' | 'offline_atlas';
  cropId: BiharCropId;
  cropName: string;
  district: string;
  growthStage: string;
  plotSizeValue: number;
  plotUnit: LandUnit;
  symptomsSummary: string;
  conditionName: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  confidenceNote: string;
  summary: string;
  immediateSteps48h: string[];
  recommendedInput: {
    name: string;
    dosePerLiter: string;
    waterVolumeForPlot: string;
    totalQuantityForPlot: string;
    estimatedCostInr: number;
    organicAlternative: string;
  };
  economicCheck: string;
  preventionNextSeason: string[];
  whenToVisitKrishiKendra: string;
}

export interface QueuedFieldCheck {
  id: string;
  createdAt: string;
  cropId: BiharCropId;
  cropName: string;
  district: string;
  growthStage: string;
  plotSizeValue: number;
  plotUnit: LandUnit;
  symptoms: string[];
  notes: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface IrrigationPlanResult {
  id: string;
  createdAt: string;
  cropName: string;
  district: string;
  growthStage: string;
  irrigateToday: boolean;
  urgencyLabel: string;
  waterDepthAdvice: string;
  bestSprayWindow: string;
  sevenDayChecklist: string[];
  costSavingTip: string;
}

const LOGS_STORAGE_KEY = 'fasalmitra_field_logs_v1';
const QUEUE_STORAGE_KEY = 'fasalmitra_offline_queue_v1';
const IRRIGATION_STORAGE_KEY = 'fasalmitra_last_irrigation_v1';
const PROFILE_STORAGE_KEY = 'fasalmitra_farmer_prefs_v1';

export interface FarmerPrefs {
  district: string;
  defaultUnit: LandUnit;
  defaultPlotSize: number;
}

export function loadFarmerPrefs(): FarmerPrefs {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FarmerPrefs>;
      return {
        district: parsed.district || 'Patna',
        defaultUnit: parsed.defaultUnit || 'katha_patna',
        defaultPlotSize: typeof parsed.defaultPlotSize === 'number' && parsed.defaultPlotSize > 0 ? parsed.defaultPlotSize : 10,
      };
    }
  } catch {
    // ignore storage read errors
  }
  return { district: 'Patna', defaultUnit: 'katha_patna', defaultPlotSize: 10 };
}

export function saveFarmerPrefs(prefs: FarmerPrefs): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function loadFieldLogs(): AIDiagnosisReport[] {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFieldLog(report: AIDiagnosisReport): AIDiagnosisReport[] {
  const existing = loadFieldLogs().filter((item) => item.id !== report.id);
  const next = [report, ...existing].slice(0, 30);
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteFieldLog(id: string): AIDiagnosisReport[] {
  const next = loadFieldLogs().filter((item) => item.id !== id);
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadQueuedChecks(): QueuedFieldCheck[] {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueFieldCheck(item: QueuedFieldCheck): QueuedFieldCheck[] {
  const existing = loadQueuedChecks();
  const next = [item, ...existing].slice(0, 12);
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // If imageBase64 exceeds localStorage quota on low-end phone, retry without image
    const lightItem: QueuedFieldCheck = { ...item, imageBase64: undefined, imageMimeType: undefined };
    const lightNext = [lightItem, ...existing].slice(0, 12);
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(lightNext));
    } catch {
      // ignore
    }
    return lightNext;
  }
  return next;
}

export function removeQueuedCheck(id: string): QueuedFieldCheck[] {
  const next = loadQueuedChecks().filter((q) => q.id !== id);
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadLastIrrigationPlan(): IrrigationPlanResult | null {
  try {
    const raw = localStorage.getItem(IRRIGATION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as IrrigationPlanResult;
  } catch {
    return null;
  }
}

export function saveLastIrrigationPlan(plan: IrrigationPlanResult): void {
  try {
    localStorage.setItem(IRRIGATION_STORAGE_KEY, JSON.stringify(plan));
  } catch {
    // ignore
  }
}
