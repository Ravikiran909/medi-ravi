import React, { useState, useEffect } from 'react';
import { User, HistoryItem, AIRecommendationResponse } from './types';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import HistoryPage from './components/HistoryPage';
import { 
  ShieldAlert, Activity, FileText, LayoutDashboard, LogOut, Sun, Moon, 
  HelpCircle, Printer, FileDown, CheckCircle2, AlertCircle, HeartHandshake
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // Printable report active item
  const [activePrintItem, setActivePrintItem] = useState<HistoryItem | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Load user session & history from localStorage on startup
  useEffect(() => {
    const savedUser = localStorage.getItem('medenhance_active_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('medenhance_active_user');
      }
    }

    const savedHistory = localStorage.getItem('medenhance_scans_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        setHistory([]);
      }
    }
  }, []);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('medenhance_active_user', JSON.stringify(newUser));
    triggerToast(`Welcome back, ${newUser.name}. Safe clinical session opened.`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('medenhance_active_user');
    triggerToast('Secure clinical session terminated.', 'success');
  };

  // Add item to history
  const handleSaveHistory = (item: HistoryItem) => {
    const updated = [item, ...history];
    setHistory(updated);
    localStorage.setItem('medenhance_scans_history', JSON.stringify(updated));
  };

  // Delete single item from history
  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    localStorage.setItem('medenhance_scans_history', JSON.stringify(updated));
    triggerToast('Accession log permanently deleted from database archive.', 'success');
  };

  // Clear all history
  const handleClearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('medenhance_scans_history');
    triggerToast('Radiological directory archive cleared.', 'success');
  };

  // Print single item
  const handlePrintItem = (item: HistoryItem) => {
    setActivePrintItem(item);
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-[#0f172a] text-slate-100' 
        : 'bg-[#f0f4f8] text-[#1e293b]'
    }`}>
      
      {/* Toast Notification */}
      {toast && (
        <div 
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-sm flex items-center gap-2 animate-bounce transition-all ${
            toast.type === 'success' 
              ? 'bg-[#f0f9ff] border-[#bae6fd] text-[#0369a1] dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400' 
              : 'bg-red-50 border-red-200 text-red-600 dark:bg-red-500/15 dark:border-red-500/30 dark:text-red-400'
          }`}
          id="global-toast"
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-[#0284c7] dark:text-emerald-400" /> : <AlertCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Auth Gate */}
      {!user ? (
        <AuthPage onLogin={handleLogin} isDarkMode={isDarkMode} />
      ) : (
        <>
          {/* Main Workspace Navigation Header */}
          <header className={`sticky top-0 z-40 border-b backdrop-blur-md px-6 py-3.5 flex items-center justify-between ${
            isDarkMode 
              ? 'bg-[#0f172a]/95 border-slate-800' 
              : 'bg-white border-[#e2e8f0] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          }`} id="main-header">
            
            {/* Left side brand */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#0284c7] rounded-lg text-white shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#0369a1] dark:text-[#38bdf8] flex items-center gap-1.5">
                  MedEnhance AI
                </h1>
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Radiographic Imaging Enhancement Hub
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] dark:bg-[#0284c7]/20 dark:border-[#0284c7]/50 dark:text-[#38bdf8]'
                    : isDarkMode 
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    : 'text-[#64748b] hover:text-[#0f172a] hover:bg-slate-100'
                }`}
                id="tab-dashboard"
              >
                <LayoutDashboard className="w-4 h-4" /> Radiography Workstation
              </button>

              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer relative ${
                  activeTab === 'history'
                    ? 'bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] dark:bg-[#0284c7]/20 dark:border-[#0284c7]/50 dark:text-[#38bdf8]'
                    : isDarkMode 
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    : 'text-[#64748b] hover:text-[#0f172a] hover:bg-slate-100'
                }`}
                id="tab-history"
              >
                <FileText className="w-4 h-4" /> Patient Directory Archive
                {history.length > 0 && (
                  <span className="absolute -top-1.5 -right-1 bg-[#0284c7] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-white dark:border-slate-950">
                    {history.length}
                  </span>
                )}
              </button>
            </div>

            {/* Right side controls */}
            <div className="flex items-center gap-3">
              
              {/* Theme Toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                  isDarkMode 
                    ? 'bg-slate-800 border-slate-700 hover:bg-slate-750 text-amber-400' 
                    : 'bg-white border-[#e2e8f0] hover:bg-slate-50 text-slate-600 shadow-sm'
                }`}
                id="theme-toggle"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* User Avatar dropdown */}
              <div className="flex items-center gap-2.5 border-l pl-3 border-slate-200 dark:border-slate-850">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-semibold block text-[#0f172a] dark:text-slate-200">{user.name}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate max-w-32">{user.role || 'Radiology Staff'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className={`p-2 rounded-lg border text-red-500 transition-colors cursor-pointer ${
                    isDarkMode ? 'bg-slate-800/60 border-slate-700/80 hover:bg-red-500/10' : 'bg-white border-[#e2e8f0] hover:bg-red-50 text-slate-600 shadow-sm'
                  }`}
                  id="logout-btn"
                  title="Logout Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

          </header>

          {/* Mobile Navigation Tabs */}
          <div className={`md:hidden flex border-b p-2 gap-2 ${
            isDarkMode ? 'bg-[#12182b]/60 border-slate-800/80' : 'bg-white border-slate-200'
          }`} id="mobile-navigation">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-[#0284c7] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Workstation
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer relative ${
                activeTab === 'history'
                  ? 'bg-[#0284c7] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" /> Directory ({history.length})
            </button>
          </div>

          {/* Main workspace container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6" id="workspace-main">
            {activeTab === 'dashboard' ? (
              <Dashboard 
                user={user} 
                onSaveHistory={handleSaveHistory} 
                isDarkMode={isDarkMode} 
              />
            ) : (
              <HistoryPage 
                history={history} 
                onDeleteHistory={handleDeleteHistory} 
                onClearAllHistory={handleClearAllHistory}
                onPrintItem={handlePrintItem}
                isDarkMode={isDarkMode} 
              />
            )}
          </main>

          {/* Regulatory & Safety Footer */}
          <footer className={`border-t py-4 text-center text-[11px] ${
            isDarkMode ? 'bg-[#0b0e1a]/80 border-slate-800 text-slate-500' : 'bg-white border-slate-200 text-slate-600'
          }`} id="footer-regulatory">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-3">
              <p>© 2026 MedEnhance AI Corp. • ISO 13485:2016 Compliant Assistive Software Suite.</p>
              <div className="flex gap-4">
                <a href="#privacy" className="hover:underline">Security Protocols</a>
                <a href="#disclaimer" className="hover:underline">Radiological Disclaimers</a>
                <a href="#support" className="hover:underline">Practitioner Helpdesk</a>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* PRINT REPORT MODAL FROM HISTORY OR GLOBALLY */}
      {activePrintItem && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 overflow-y-auto" id="print-modal-global">
          <div className="bg-white text-slate-900 w-full max-w-4xl rounded-2xl p-8 shadow-2xl space-y-6 relative print:p-0 print:shadow-none print:w-full">
            
            {/* Modal Header Controls (Invisible on print) */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-800">Printable Clinical Diagnostic PDF Report</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print / Save as PDF
                </button>
                <button
                  onClick={() => setActivePrintItem(null)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* PRINT BODY */}
            <div className="space-y-6 text-xs text-slate-800 font-sans">
              
              {/* Institution Title Block */}
              <div className="flex justify-between items-start border-b-2 border-slate-300 pb-5">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-blue-700">MedEnhance AI Report</h1>
                  <p className="text-xs uppercase font-mono tracking-wider text-slate-500 mt-1">Archived Diagnostic Support Summary</p>
                </div>
                <div className="text-right text-slate-500">
                  <p className="font-semibold text-slate-800">{user?.hospital || 'Radiological Medical Clinic'}</p>
                  <p>Department of Radiographic Analysis</p>
                  <p className="text-[10px] font-mono mt-1">ARCHIVE DATE: {new Date(activePrintItem.timestamp).toLocaleDateString()} {new Date(activePrintItem.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>

              {/* Administrative Patient Details Grid */}
              <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Patient Name</span>
                  <strong className="text-sm text-slate-900">{activePrintItem.patientName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Accession ID</span>
                  <strong className="text-sm font-mono text-slate-900">{activePrintItem.patientId}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Modality / Filter</span>
                  <strong className="text-sm text-slate-900">{activePrintItem.scanType} / {activePrintItem.method}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Reporting Physician</span>
                  <strong className="text-sm text-slate-900">{user?.name}</strong>
                </div>
              </div>

              {/* Image Side-By-Side Grid */}
              <div className="grid grid-cols-2 gap-6 pt-2">
                <div className="space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px]">A. ORIGINAL CLINICAL IMAGE</h4>
                  <div className="border border-slate-300 rounded-xl overflow-hidden aspect-[4/3] bg-slate-950 flex items-center justify-center max-h-64">
                    <img src={activePrintItem.originalUrl} alt="Original Patient Scan" className="max-h-full max-w-full object-contain" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px]">B. ENHANCED RESOLUTION IMAGE</h4>
                  <div className="border border-slate-300 rounded-xl overflow-hidden aspect-[4/3] bg-slate-950 flex items-center justify-center max-h-64">
                    <img src={activePrintItem.enhancedUrl} alt="Enhanced Diagnostic Scan" className="max-h-full max-w-full object-contain" />
                  </div>
                </div>
              </div>

              {/* Scientific Metrics Table */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-3">C. OBJECTIVE IMAGE QUALITY METRICS</h4>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-500 font-medium block">Peak Signal-to-Noise Ratio (PSNR)</span>
                    <strong className="text-lg text-emerald-600 font-mono mt-0.5 block">{activePrintItem.metrics.psnr} dB</strong>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-500 font-medium block">Structural Similarity Index (SSIM)</span>
                    <strong className="text-lg text-blue-600 font-mono mt-0.5 block">{activePrintItem.metrics.ssim}</strong>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-500 font-medium block">Imaging Engine Render Time</span>
                    <strong className="text-lg text-amber-600 font-mono mt-0.5 block">{activePrintItem.metrics.processingTimeMs} ms</strong>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-500 font-medium block">Dynamic Contrast Improvement</span>
                    <strong className="text-lg text-indigo-600 font-mono mt-0.5 block">{activePrintItem.metrics.originalQuality} → {activePrintItem.metrics.enhancedQuality} / 100</strong>
                  </div>
                </div>
              </div>

              {/* Physician Comments */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-2">D. PHYSICIAN DIAGNOSIS & REMARKS</h4>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl min-h-20 text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activePrintItem.notes}
                </div>
              </div>

              {/* AI Expert recommendation */}
              <div className="pt-2">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 border-b pb-1 text-[10px] mb-2">E. AI RADIOLOGICAL RECOMMENDATION</h4>
                {activePrintItem.aiRecommendation ? (
                  (() => {
                    try {
                      const aiReport: AIRecommendationResponse = JSON.parse(activePrintItem.aiRecommendation!);
                      return (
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
                      );
                    } catch (e) {
                      return <p className="text-xs text-slate-400 italic">Error parsing recommendation report data.</p>;
                    }
                  })()
                ) : (
                  <div className="p-4 border border-dashed border-slate-300 rounded-xl text-slate-500 text-center italic">
                    AI Clinical recommendation report was not compiled for this archived session.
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
