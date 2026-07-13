export interface User {
  email: string;
  name: string;
  role?: string;
  hospital?: string;
}

export interface EnhancementMetrics {
  psnr: number;
  ssim: number;
  processingTimeMs: number;
  originalQuality: number;
  enhancedQuality: number;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  scanType: 'X-Ray' | 'MRI' | 'CT Scan' | 'Ultrasound';
  originalUrl: string;
  enhancedUrl: string;
  method: string;
  metrics: EnhancementMetrics;
  notes: string;
  aiRecommendation?: string;
  patientName?: string;
  patientId?: string;
}

export type EnhancementMethod = 'balanced' | 'clahe' | 'sharpen' | 'denoise' | 'extreme_contrast';

export interface AIRecommendationResponse {
  findingsSummary: string;
  clinicalImpact: string;
  anatomicalDetailsEnhanced: string[];
  diagnosticAssistance: string;
  caveat: string;
}
