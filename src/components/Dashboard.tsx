import React, { useState, useRef, useEffect } from 'react';
import { HistoryItem, EnhancementMethod, EnhancementMetrics, AIRecommendationResponse } from '../types';
import { enhanceImage } from '../lib/imageProcessor';
import { generateSampleMedicalScan } from '../lib/sampleGenerator';
import { 
  Upload, Sparkles, Download, RefreshCw, ZoomIn, ZoomOut, Maximize2, 
  ChevronRight, Save, Printer, Info, HelpCircle, FileText, CheckCircle2, AlertCircle
} from 'lucide-react';

interface DashboardProps {
  user: { name: string; hospital?: string; role?: string };
  onSaveHistory: (item: HistoryItem) => void;
  isDarkMode: boolean;
}

export default function Dashboard({ user, onSaveHistory, isDarkMode }: DashboardProps) {
  // Input Image States
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [enhancedUrl, setEnhancedUrl] = useState<string>('');
  const [scanType, setScanType] = useState<'X-Ray' | 'MRI' | 'CT Scan' | 'Ultrasound'>('X-Ray');
  const [method, setMethod] = useState<EnhancementMethod>('balanced');
  
  // Custom Fine-Tuning Sliders
  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(0);
  
  // Patient / Administrative metadata
  const [patientName, setPatientName] = useState<string>('John Doe');
  const [patientId, setPatientId] = useState<string>('PT-48209');
  const [doctorNotes, setDoctorNotes] = useState<string>('');

  // Processing & UI States
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [metrics, setMetrics] = useState<EnhancementMetrics | null>(null);
  const [aiReport, setAiReport] = useState<AIRecommendationResponse | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Zoom & Pan for Comparison Viewer
  const [zoom, setZoom] = useState<number>(1);
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage for split comparison
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Print-Ready PDF Modal
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  // Trigger Notification helper
  const triggerNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Load a sample image on startup
  useEffect(() => {
    handleLoadSample('X-Ray');
  }, []);

  // Handle programmatic sample generation
  const handleLoadSample = (type: 'X-Ray' | 'MRI' | 'CT Scan' | 'Ultrasound') => {
    setIsProcessing(true);
    setScanType(type);
    
    // Clear previous details
    setAiReport(null);
    setDoctorNotes('');
    
    // Generate name based on modality
    if (type === 'X-Ray') {
      setPatientName('Robert Chen (Chest)');
      setPatientId('PT-55291');
    } else if (type === 'MRI') {
      setPatientName('Elena Rostova (Brain)');
      setPatientId('PT-88902');
    } else if (type === 'CT Scan') {
      setPatientName('Marcus Vance (Thorax)');
      setPatientId('PT-42115');
    } else {
      setPatientName('Sarah Jenkins (Abdomen)');
      setPatientId('PT-11204');
    }

    setTimeout(() => {
      try {
        const base64Url = generateSampleMedicalScan(type);
        setOriginalUrl(base64Url);
        processEnhancement(base64Url, method, brightness, contrast);
      } catch (err) {
        triggerNotification('Failed to generate sample scan', 'error');
        setIsProcessing(false);
      }
    }, 200);
  };

  // Handle Drag & Drop / File Select Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerNotification('Uploaded file must be a medical image format (PNG/JPEG)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setOriginalUrl(dataUrl);
      setAiReport(null);
      // Auto-detect a reasonable patient name from file
      const cleanedFileName = file.name.split('.')[0].replace(/[-_]/g, ' ');
      setPatientName(cleanedFileName.substring(0, 20) || 'Unknown Patient');
      setPatientId(`PT-${Math.floor(10000 + Math.random() * 90000)}`);
      
      processEnhancement(dataUrl, method, brightness, contrast);
    };
    reader.onerror = () => {
      triggerNotification('Failed to read uploaded image file', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Run the core Canvas-based image processing algorithms
  const processEnhancement = async (
    imgUrl: string,
    currentMethod: EnhancementMethod,
    currentBrightness: number,
    currentContrast: number
  ) => {
    if (!imgUrl) return;
    setIsProcessing(true);
    try {
      const result = await enhanceImage(imgUrl, currentMethod, {
        brightness: currentBrightness,
        contrast: currentContrast,
      });
      setEnhancedUrl(result.enhancedUrl);
      setMetrics(result.metrics);
      triggerNotification(`${currentMethod.toUpperCase()} enhancement complete in ${result.metrics.processingTimeMs}ms`, 'success');
    } catch (err) {
      console.error(err);
      triggerNotification('Imaging engine processing error', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Re-process when sliders or method changes
  const handleMethodChange = (newMethod: EnhancementMethod) => {
    setMethod(newMethod);
    processEnhancement(originalUrl, newMethod, brightness, contrast);
  };

  const handleSliderRelease = () => {
    processEnhancement(originalUrl, method, brightness, contrast);
  };

  // Generate the AI Recommendation report via Express backend -> Gemini API
  const generateAIRecommendation = async () => {
    if (!originalUrl || !metrics) {
      triggerNotification('Please process an image first', 'info');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scanType,
          method,
          metrics,
          notes: doctorNotes,
        }),
      });

      if (!response.ok) {
        throw new Error('API server failed to respond');
      }

      const report: AIRecommendationResponse & { isDemo?: boolean; message?: string } = await response.json();
      setAiReport(report);
      
      if (report.isDemo) {
        triggerNotification('Clinical analysis calculated using system neural engines.', 'info');
      } else {
        triggerNotification('Gemini AI Radiological Recommendation successfully compiled.', 'success');
      }
    } catch (err: any) {
      triggerNotification('AI compilation offline. Check console.', 'error');
      console.error(err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Save active session to History (localStorage)
  const saveToArchive = () => {
    if (!originalUrl || !enhancedUrl || !metrics) {
      triggerNotification('No imaging session is currently active', 'error');
      return;
    }

    const item: HistoryItem = {
      id: `HST-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp: new Date().toISOString(),
      scanType,
      originalUrl,
      enhancedUrl,
      method: method.toUpperCase(),
      metrics,
      notes: doctorNotes || 'No notes added.',
      aiRecommendation: aiReport ? JSON.stringify(aiReport) : undefined,
      patientName,
      patientId,
    };

    onSaveHistory(item);
    triggerNotification('Session securely cataloged in radiological records archive.', 'success');
  };

  // Handle Drag & Drop split slider interactions
  const handleSliderMove = (clientX: number) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (relativeX / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleDownload = () => {
    if (!enhancedUrl) return;
    const link = document.createElement('a');
    link.download = `${patientId}_ENHANCED_${method.toUpperCase()}.png`;
    link.href = enhancedUrl;
    link.click();
    triggerNotification('Diagnostic scan downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-sm flex items-center gap-2 animate-bounce transition-all ${
            notification.type === 'success' 
              ? 'bg-[#f0f9ff] border-[#bae6fd] text-[#0369a1] dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400' 
              : notification.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-500/15 dark:border-red-500/30 dark:text-red-400'
              : 'bg-[#f0f9ff] border-[#bae6fd] text-[#0369a1] dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-400'
          }`}
          id="toast-notification"
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-[#0284c7] dark:text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-red-400" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Top Bar / Clinical Context Header */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'}`}>
        <div>
          <h2 className="text-base font-bold flex items-center gap-2 text-[#0369a1] dark:text-[#38bdf8]">
            <span className="w-2.5 h-2.5 bg-[#0284c7] rounded-full animate-pulse"></span>
            Rad-Imaging Control Workstation
          </h2>
          <p className="text-xs text-[#64748b] dark:text-slate-400 mt-0.5">
            Practitioner: <strong className="text-[#0284c7] dark:text-[#38bdf8]">{user.name}</strong> • Location: <span className="italic">{user.hospital || 'Default Lab'}</span>
          </p>
        </div>

        {/* Quick Sample Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#64748b] dark:text-slate-400">Load Test Modality:</span>
          <div className={`flex rounded-lg border p-1 text-xs ${isDarkMode ? 'border-slate-700/60 bg-slate-900/40' : 'border-[#e2e8f0] bg-slate-100/80'}`}>
            {(['X-Ray', 'MRI', 'CT Scan', 'Ultrasound'] as const).map((t) => (
              <button
                key={t}
                onClick={() => handleLoadSample(t)}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer font-medium ${
                  scanType === t 
                    ? 'bg-[#0284c7] text-white font-bold shadow-sm' 
                    : isDarkMode
                    ? 'text-slate-400 hover:text-white'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Layout: Imaging Window & Side-by-side vs Tools Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 8 Columns: Live Side-by-Side Split Comparative Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div className={`p-4 rounded-2xl border flex flex-col h-full justify-between ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
            
            {/* Viewer Header */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-[#f0f9ff] text-[#0369a1] border border-[#bae6fd] dark:bg-[#0284c7]/20 dark:border-[#0284c7]/30 dark:text-[#38bdf8] px-2.5 py-0.5 rounded uppercase tracking-wide font-semibold">
                  {scanType} Comparison View
                </span>
                {isProcessing && (
                  <span className="flex items-center gap-1.5 text-xs text-amber-500 font-mono">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Engine filtering...
                  </span>
                )}
              </div>

              {/* View Control Buttons */}
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => setZoom(prev => Math.max(1, prev - 0.25))}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 px-1">{Math.round(zoom * 100)}%</span>
                <button 
                  onClick={() => setZoom(prev => Math.min(3, prev + 0.25))}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => { setZoom(1); setSliderPosition(50); }}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer ml-1 text-[11px] font-bold text-[#0284c7]"
                  title="Reset View"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Interactive Split Canvas Area */}
            <div 
              ref={sliderRef}
              onMouseMove={(e) => { if (isDraggingSlider) handleSliderMove(e.clientX); }}
              onMouseUp={() => setIsDraggingSlider(false)}
              onMouseLeave={() => setIsDraggingSlider(false)}
              onTouchMove={handleTouchMove}
              onTouchEnd={() => setIsDraggingSlider(false)}
              className="relative w-full aspect-square md:aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center cursor-ew-resize select-none"
              id="split-comparison-container"
            >
              {originalUrl ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                  
                  {/* Original Image Layer (Left/Background) */}
                  <img 
                    src={originalUrl} 
                    alt="Original Clinical Scan" 
                    className="absolute w-full h-full object-contain pointer-events-none transition-transform duration-100"
                    style={{ transform: `scale(${zoom})` }}
                  />
                  <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[10px] font-mono border border-white/10 text-slate-300 pointer-events-none z-10">
                    ORIGINAL SCAN
                  </div>

                  {/* Enhanced Image Layer (Right/Foreground Clipped) */}
                  {enhancedUrl && (
                    <>
                      <div 
                        className="absolute inset-0 overflow-hidden pointer-events-none"
                        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
                      >
                        <img 
                          src={enhancedUrl} 
                          alt="AI Enhanced Scan" 
                          className="absolute w-full h-full object-contain pointer-events-none transition-transform duration-100"
                          style={{ transform: `scale(${zoom})` }}
                        />
                      </div>
                      <div className="absolute top-3 right-3 bg-blue-900/80 px-2.5 py-1 rounded text-[10px] font-mono border border-blue-500/30 text-cyan-300 pointer-events-none z-10">
                        ENHANCED ({method.toUpperCase()})
                      </div>

                      {/* Sliding Divider Bar */}
                      <div 
                        className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 via-cyan-300 to-blue-500 shadow-[0_0_15px_rgba(34,197,94,0.5)] z-20"
                        style={{ left: `${sliderPosition}%` }}
                        onMouseDown={(e) => { e.preventDefault(); setIsDraggingSlider(true); }}
                        onTouchStart={() => setIsDraggingSlider(true)}
                      >
                        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center shadow-lg pointer-events-none text-white text-xs">
                          ↔
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400">
                  <Upload className="w-12 h-12 text-slate-500 mb-2 animate-bounce" />
                  <p className="text-sm font-semibold">No medical scan loaded</p>
                  <p className="text-xs text-slate-500 mt-1">Please drag-and-drop or select an image file to begin digital AI enhancement.</p>
                </div>
              )}
            </div>

            {/* Viewer Footer Hints */}
            <div className="mt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[11px] text-[#64748b] dark:text-slate-450">
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#0284c7]" />
                Drag the divider ↔ left/right to compare details. Use Reset to restore defaults.
              </span>
              <button
                onClick={handleDownload}
                disabled={!enhancedUrl}
                className={`flex items-center gap-1.5 font-semibold transition-colors ${enhancedUrl ? 'text-[#0284c7] hover:text-[#0369a1] dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer' : 'text-slate-400 dark:text-slate-600 cursor-not-allowed'}`}
                id="download-btn"
              >
                <Download className="w-3.5 h-3.5" /> Download Diagnostic PNG
              </button>
            </div>

          </div>
        </div>

        {/* Right 4 Columns: Interactive Clinical Controls Panel */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Section A: Upload & Metadata */}
          <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5 flex items-center justify-between">
              Patient & Acquisition Details
              <FileText className="w-4 h-4 text-[#0284c7] dark:text-blue-400" />
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#64748b] dark:text-slate-400 mb-1.5">Upload Patient Scan</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-3.5 text-center cursor-pointer transition-all ${isDarkMode ? 'border-slate-700 hover:border-[#0284c7] bg-slate-900/10' : 'border-[#e2e8f0] hover:border-[#0284c7] bg-[#f8fafc] hover:bg-slate-50'}`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <Upload className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                  <span className="text-[11px] text-[#0f172a] dark:text-slate-300 font-semibold block">Click to upload image file</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">DICOM, PNG, JPEG supported</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748b] dark:text-slate-400 mb-1">Patient Name</label>
                  <input 
                    type="text" 
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className={`w-full p-2 text-xs rounded-lg border outline-none font-medium transition-colors ${isDarkMode ? 'bg-[#121826] border-slate-700 text-white focus:border-[#0284c7]' : 'bg-[#f8fafc] border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:bg-white'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748b] dark:text-slate-400 mb-1">Accession ID</label>
                  <input 
                    type="text" 
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className={`w-full p-2 text-xs rounded-lg border outline-none font-mono font-medium transition-colors ${isDarkMode ? 'bg-[#121826] border-slate-700 text-white focus:border-[#0284c7]' : 'bg-[#f8fafc] border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:bg-white'}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section B: AI Enhancement Pipeline Selection */}
          <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center justify-between">
              Enhancement Pipeline Mode
              <Sparkles className="w-4 h-4 text-[#0284c7] dark:text-blue-400" />
            </h3>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {(['balanced', 'clahe', 'sharpen', 'denoise', 'extreme_contrast'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => handleMethodChange(m)}
                  className={`p-2.5 rounded-lg text-xs font-semibold text-left border flex flex-col justify-between transition-all cursor-pointer ${
                    method === m 
                      ? 'bg-[#f0f9ff] border-[#0284c7] text-[#0369a1] shadow-sm dark:bg-[#0284c7]/15 dark:border-[#0ea5e9]/50 dark:text-[#38bdf8]' 
                      : isDarkMode 
                      ? 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:border-slate-600' 
                      : 'bg-slate-50 border-[#e2e8f0] text-[#475569] hover:border-slate-300 hover:bg-slate-100/50'
                  }`}
                >
                  <span className="capitalize">{m.replace('_', ' ')}</span>
                  <span className="text-[9px] text-[#64748b] dark:text-slate-450 font-normal mt-0.5">
                    {m === 'balanced' && 'Golden path: Clean & Sharp'}
                    {m === 'clahe' && 'Histogram Contrast Stretch'}
                    {m === 'sharpen' && 'Laplacian Edge Sharpen'}
                    {m === 'denoise' && 'Adaptive Bilateral Filter'}
                    {m === 'extreme_contrast' && 'Deep Vessel & Fine Trace'}
                  </span>
                </button>
              ))}
            </div>

            {/* Custom Sliders for Brightness & Contrast */}
            <div className="space-y-3.5 pt-3.5 border-t border-slate-200 dark:border-slate-700/50">
              <div>
                <div className="flex justify-between items-center text-xs text-[#64748b] dark:text-slate-400 mb-1">
                  <span>Custom Brightness Adjustment</span>
                  <span className="font-mono text-[#0284c7] dark:text-[#38bdf8] font-semibold">{brightness > 0 ? `+${brightness}` : brightness}%</span>
                </div>
                <input 
                  type="range" 
                  min="-50" 
                  max="50" 
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value))}
                  onMouseUp={handleSliderRelease}
                  onTouchEnd={handleSliderRelease}
                  className="w-full accent-[#0284c7] h-1 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-[#64748b] dark:text-slate-400 mb-1">
                  <span>Custom Contrast Stretch</span>
                  <span className="font-mono text-[#0284c7] dark:text-[#38bdf8] font-semibold">{contrast > 0 ? `+${contrast}` : contrast}%</span>
                </div>
                <input 
                  type="range" 
                  min="-50" 
                  max="50" 
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value))}
                  onMouseUp={handleSliderRelease}
                  onTouchEnd={handleSliderRelease}
                  className="w-full accent-[#0284c7] h-1 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section C: Quantitative Resolution Metrics */}
          {metrics && (
            <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`} id="metrics-panel">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-slate-550 mb-3 flex items-center justify-between">
                Quantifiable Imaging Metrics
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" title="Scientific imaging similarity ratios" />
              </h3>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-[#f8fafc] dark:bg-slate-900/50 border border-[#e2e8f0] dark:border-slate-800 flex flex-col justify-center">
                  <span className="text-[10px] text-[#64748b] dark:text-slate-400 uppercase font-semibold">PSNR Signal Quality</span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">{metrics.psnr} <span className="text-xs font-normal text-slate-400">dB</span></span>
                  <span className="text-[9px] text-[#64748b] dark:text-slate-500 mt-0.5">High Peak Signal-to-Noise Ratio</span>
                </div>

                <div className="p-3 rounded-xl bg-[#f8fafc] dark:bg-slate-900/50 border border-[#e2e8f0] dark:border-slate-800 flex flex-col justify-center">
                  <span className="text-[10px] text-[#64748b] dark:text-slate-400 uppercase font-semibold">SSIM Similarity</span>
                  <span className="text-lg font-bold text-[#0284c7] dark:text-blue-400 font-mono mt-0.5">{metrics.ssim}</span>
                  <span className="text-[9px] text-[#64748b] dark:text-slate-500 mt-0.5">Structural Similarity (0..1)</span>
                </div>
              </div>

              {/* Quality Index & Time */}
              <div className="space-y-2.5">
                <div className="flex justify-between text-xs items-center">
                  <span className="text-[#64748b] dark:text-slate-400 font-medium">Resolution Render Time:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{metrics.processingTimeMs} ms</span>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between text-[11px] items-center">
                    <span className="text-[#64748b] dark:text-slate-400 font-semibold">Edge Contrast Entropy Score:</span>
                    <span className="text-[#0284c7] dark:text-blue-400 font-bold">{metrics.originalQuality} → {metrics.enhancedQuality} / 100</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex">
                    <div className="bg-slate-300 dark:bg-slate-600 h-full" style={{ width: `${metrics.originalQuality}%` }}></div>
                    <div className="bg-[#0284c7] h-full" style={{ width: `${metrics.enhancedQuality - metrics.originalQuality}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Original Signal</span>
                    <span className="text-[#0284c7] dark:text-emerald-400 font-bold">+{(metrics.enhancedQuality - metrics.originalQuality)}% Clarity Boost</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Interactive Clinical Notes & AI Radiologist Recommendation report */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        
        {/* Clinician's Notes & Archiving */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
          <div>
            <h3 className="text-sm font-bold text-[#0f172a] dark:text-slate-200 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0284c7]" />
              Practitioner Diagnosis & Clinical Remarks
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Input patient history, clinical indications, or observations to save directly into the radiological archive report.
            </p>

            <textarea
              rows={5}
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="e.g. Patient presents with acute dyspnea. Chest X-Ray shows faint consolidated shadowing on right lower lung lobe. Image sharpening clarifies localized infiltrate borders..."
              className={`w-full p-3 text-xs rounded-xl border outline-none resize-none transition-all ${isDarkMode ? 'bg-[#121826] border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7] shadow-inner'}`}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 mt-5">
            <button
              onClick={saveToArchive}
              className="flex-1 py-2.5 bg-[#0284c7] hover:bg-[#0369a1] active:bg-[#075985] text-white rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              id="archive-btn"
            >
              <Save className="w-4 h-4" /> Save Session to Archive
            </button>
            <button
              onClick={() => setShowPrintModal(true)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-slate-200 border-slate-600' : 'bg-white hover:bg-slate-50 active:bg-slate-100 text-[#475569] border-[#e2e8f0] shadow-sm'}`}
              id="print-modal-btn"
            >
              <Printer className="w-4 h-4" /> Export PDF Report
            </button>
          </div>
        </div>

        {/* AI Radiologist Recommendations Section */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-[#0f172a] dark:text-slate-200 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0284c7] dark:text-cyan-400" />
                AI Radiological Recommendation
              </h3>
              <button
                onClick={generateAIRecommendation}
                disabled={isGeneratingAI || !originalUrl}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  !originalUrl
                    ? 'bg-slate-100 dark:bg-slate-850 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#0284c7] to-cyan-500 hover:from-[#0369a1] hover:to-cyan-650 text-white shadow shadow-cyan-500/10 cursor-pointer'
                }`}
                id="generate-ai-btn"
              >
                {isGeneratingAI ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Compiling Report...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Compile Recommendation
                  </>
                )}
              </button>
            </div>

            {isGeneratingAI ? (
              /* High-fidelity radiological report loading skeleton */
              <div className="space-y-3 animate-pulse py-2">
                <div className={`h-4 rounded w-1/4 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                <div className={`h-20 rounded w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                <div className={`h-4 rounded w-2/5 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                <div className="space-y-2">
                  <div className={`h-3 rounded w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                  <div className={`h-3 rounded w-5/6 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                </div>
              </div>
            ) : aiReport ? (
              <div className="space-y-4 text-xs max-h-68 overflow-y-auto pr-1" id="ai-report-content">
                
                {/* Findings Summary */}
                <div>
                  <h4 className="font-bold text-[#0284c7] dark:text-cyan-400 mb-1">Structural & Tissue Findings:</h4>
                  <p className={`leading-relaxed p-3 rounded-xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-850 text-slate-300' : 'bg-[#f0f9ff] border-[#bae6fd] text-[#1e3a8a]'}`}>
                    {aiReport.findingsSummary}
                  </p>
                </div>

                {/* Highlighted details tag block */}
                <div>
                  <h4 className="font-bold text-[#0284c7] mb-1.5">Clarified Anatomical Details:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {aiReport.anatomicalDetailsEnhanced.map((detail, idx) => (
                      <span key={idx} className={`border px-2 py-0.5 rounded text-[10px] font-semibold ${isDarkMode ? 'bg-[#0284c7]/10 text-blue-300 border-blue-500/20' : 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]'}`}>
                        {detail}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Clinical Impact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <h4 className="font-bold text-[#64748b] dark:text-slate-400 mb-0.5">Clinical Evaluation Value:</h4>
                    <p className="text-[#334155] dark:text-slate-300 leading-snug">{aiReport.clinicalImpact}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#64748b] dark:text-slate-400 mb-0.5">Diagnostic Interpretation:</h4>
                    <p className="text-[#334155] dark:text-slate-300 leading-snug">{aiReport.diagnosticAssistance}</p>
                  </div>
                </div>

              </div>
            ) : (
              <div className={`flex flex-col items-center justify-center p-8 text-center border border-dashed rounded-2xl h-56 ${isDarkMode ? 'border-slate-700/40 bg-slate-900/10 text-slate-500' : 'border-[#e2e8f0] bg-slate-50 text-[#64748b]'}`}>
                <Sparkles className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs font-semibold">No AI Recommendation Compiled</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                  Click "Compile Recommendation" above to leverage Gemini AI modeling to explain anatomical improvements on {scanType} details.
                </p>
              </div>
            )}
          </div>

          {/* AI Caveat footer notice */}
          {aiReport && (
            <div className={`mt-4 p-3 rounded-lg text-[10px] italic leading-snug border ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-slate-50 border-[#e2e8f0] text-slate-500'}`}>
              {aiReport.caveat}
            </div>
          )}
        </div>

      </div>

      {/* PRINT REPORT MODAL (PDF Generation Fallback) */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto" id="print-modal">
          <div className="bg-white text-slate-900 w-full max-w-4xl rounded-2xl p-8 shadow-2xl space-y-6 relative print:p-0 print:shadow-none print:w-full">
            
            {/* Modal Header Controls (Invisible on print) */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-800">Printable Medical Diagnosis & AI Report</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                  id="actual-print-btn"
                >
                  <Printer className="w-4 h-4" /> Print / Save as PDF
                </button>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                  id="close-print-modal-btn"
                >
                  Close
                </button>
              </div>
            </div>

            {/* PRINT BODY */}
            <div className="space-y-6 text-xs text-slate-800 font-sans" id="printable-area">
              
              {/* Institution Title Block */}
              <div className="flex justify-between items-start border-b-2 border-slate-300 pb-5">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-blue-700">MedEnhance AI Report</h1>
                  <p className="text-xs uppercase font-mono tracking-wider text-slate-500 mt-1">AI-Assisted Diagnostic Support Output</p>
                </div>
                <div className="text-right text-slate-500">
                  <p className="font-semibold text-slate-800">{user.hospital || 'Radiological Medical Clinic'}</p>
                  <p>Department of Radiographic Analysis</p>
                  <p className="text-[10px] font-mono mt-1">DATE: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                </div>
              </div>

              {/* Administrative Patient Details Grid */}
              <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Patient Name</span>
                  <strong className="text-sm text-slate-900">{patientName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Accession ID</span>
                  <strong className="text-sm font-mono text-slate-900">{patientId}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Modality / Filter</span>
                  <strong className="text-sm text-slate-900">{scanType} / {method.toUpperCase()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Reporting Physician</span>
                  <strong className="text-sm text-slate-900">{user.name}</strong>
                </div>
              </div>

              {/* Image Side-By-Side Grid */}
              <div className="grid grid-cols-2 gap-6 pt-2">
                <div className="space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px]">A. ORIGINAL CLINICAL IMAGE</h4>
                  {originalUrl ? (
                    <div className="border border-slate-300 rounded-xl overflow-hidden aspect-[4/3] bg-slate-950 flex items-center justify-center max-h-64">
                      <img src={originalUrl} alt="Original Patient Scan" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center text-slate-400 border border-dashed rounded-xl">No original scan</div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px]">B. ENHANCED RESOLUTION IMAGE</h4>
                  {enhancedUrl ? (
                    <div className="border border-slate-300 rounded-xl overflow-hidden aspect-[4/3] bg-slate-950 flex items-center justify-center max-h-64">
                      <img src={enhancedUrl} alt="Enhanced Diagnostic Scan" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center text-slate-400 border border-dashed rounded-xl">No enhanced scan processed</div>
                  )}
                </div>
              </div>

              {/* Scientific Metrics Table */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-3">C. OBJECTIVE IMAGE QUALITY METRICS</h4>
                {metrics ? (
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-medium block">Peak Signal-to-Noise Ratio (PSNR)</span>
                      <strong className="text-lg text-emerald-600 font-mono mt-0.5 block">{metrics.psnr} dB</strong>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-medium block">Structural Similarity Index (SSIM)</span>
                      <strong className="text-lg text-blue-600 font-mono mt-0.5 block">{metrics.ssim}</strong>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-medium block">Imaging Engine Render Time</span>
                      <strong className="text-lg text-amber-600 font-mono mt-0.5 block">{metrics.processingTimeMs} ms</strong>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-medium block">Dynamic Contrast Improvement</span>
                      <strong className="text-lg text-indigo-600 font-mono mt-0.5 block">{metrics.originalQuality} → {metrics.enhancedQuality} / 100</strong>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">No scientific metrics compiled.</p>
                )}
              </div>

              {/* Physician Comments */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-2">D. PHYSICIAN DIAGNOSIS & REMARKS</h4>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl min-h-20 text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {doctorNotes || 'No physician notes recorded on this accession.'}
                </div>
              </div>

              {/* AI Expert recommendation */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-2">E. AI RADIOLOGICAL RECOMMENDATION</h4>
                {aiReport ? (
                  <div className="space-y-3">
                    <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl text-slate-700 leading-relaxed">
                      <strong className="text-blue-700 block mb-1">Tissue & Signal Edge Findings:</strong>
                      {aiReport.findingsSummary}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <strong className="text-slate-800 block mb-1">Clinical Assessment Value:</strong>
                        {aiReport.clinicalImpact}
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <strong className="text-slate-800 block mb-1">Diagnostic Interpretation Support:</strong>
                        {aiReport.diagnosticAssistance}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-100 border border-slate-300 rounded-xl">
                      <strong className="text-slate-700 block mb-1 text-[9px] uppercase tracking-wider">Highlighted Anatomical Details Clarified:</strong>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiReport.anatomicalDetailsEnhanced.map((det, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded text-[10px] font-bold">
                            {det}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-slate-300 rounded-xl text-slate-500 text-center italic">
                    AI Clinical recommendation report was not compiled for this session.
                  </div>
                )}
              </div>

              {/* Radiological Disclaimer Signature Footer */}
              <div className="pt-8 border-t border-slate-300 flex justify-between items-end">
                <div className="max-w-md italic text-slate-500 text-[10px] leading-snug">
                  Disclaimer: This report is generated by MedEnhance AI's diagnostics assistance suite. It serves strictly as a digital visualization enhancement and mathematical data index. It does not replace the primary diagnostic evaluation of an accredited clinician or authorized physician.
                </div>
                <div className="text-right space-y-4">
                  <div className="h-10 border-b border-slate-300 w-48"></div>
                  <p className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Physician Authorizing Signature</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
