import React, { useState } from 'react';
import { HistoryItem, AIRecommendationResponse } from '../types';
import { 
  FileText, Search, Calendar, User, Eye, Trash2, ShieldAlert,
  ArrowLeftRight, Download, CheckCircle, ChevronRight, Printer, AlertTriangle
} from 'lucide-react';

interface HistoryPageProps {
  history: HistoryItem[];
  onDeleteHistory: (id: string) => void;
  onClearAllHistory: () => void;
  onPrintItem: (item: HistoryItem) => void;
  isDarkMode: boolean;
}

export default function HistoryPage({ 
  history, 
  onDeleteHistory, 
  onClearAllHistory,
  onPrintItem,
  isDarkMode 
}: HistoryPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModality, setFilterModality] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Filter and search history list
  const filteredHistory = history.filter((item) => {
    const matchesSearch = 
      item.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.patientId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesModality = filterModality === 'All' || item.scanType === filterModality;

    return matchesSearch && matchesModality;
  });

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteHistory(id);
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: List of saved clinical records */}
      <div className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col justify-between ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`}>
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-[#0f172a] dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-[#0284c7]" />
              Patient Archive Directory
            </h3>
            {history.length > 0 && (
              <button
                onClick={() => setShowConfirmClear(true)}
                className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1 cursor-pointer font-bold"
                id="clear-archive-btn"
              >
                <Trash2 className="w-3.5 h-3.5" /> Purge Directory
              </button>
            )}
          </div>

          {/* Search and Modality Filter */}
          <div className="space-y-2.5 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#64748b] dark:text-slate-550" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by patient, accession ID..."
                className={`w-full pl-9 pr-4 py-2 text-xs rounded-lg border outline-none transition-colors ${isDarkMode ? 'bg-slate-900/80 border-slate-700 text-white focus:border-[#0284c7]' : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7] shadow-inner'}`}
              />
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1 text-[11px]">
              {['All', 'X-Ray', 'MRI', 'CT Scan', 'Ultrasound'].map((mod) => (
                <button
                  key={mod}
                  onClick={() => setFilterModality(mod)}
                  className={`px-3 py-1 rounded-full border transition-all cursor-pointer font-semibold ${
                    filterModality === mod
                      ? 'bg-[#0284c7] border-[#0284c7] text-white font-bold shadow-sm'
                      : isDarkMode 
                      ? 'bg-slate-800 border-slate-700/60 text-slate-400 hover:text-white'
                      : 'bg-slate-50 border-[#e2e8f0] text-[#64748b] hover:bg-slate-100'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          {/* Records List */}
          <div className="space-y-2 max-h-120 overflow-y-auto pr-1" id="history-items-list">
            {filteredHistory.length > 0 ? (
              filteredHistory.map((item) => {
                const formattedDate = new Date(item.timestamp).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                      selectedItem?.id === item.id
                        ? 'bg-[#f0f9ff] border-[#0284c7] shadow-sm dark:bg-[#0284c7]/10 dark:border-blue-500'
                        : isDarkMode
                        ? 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700'
                        : 'bg-slate-50 border-[#e2e8f0] hover:bg-slate-100/50 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          item.scanType === 'X-Ray' ? 'bg-amber-500' :
                          item.scanType === 'MRI' ? 'bg-[#0284c7]' :
                          item.scanType === 'CT Scan' ? 'bg-purple-500' : 'bg-pink-500'
                        }`}></span>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">{item.scanType}</span>
                        <span className="text-[9px] text-slate-500">• {formattedDate}</span>
                      </div>
                      <h4 className={`text-xs font-bold leading-snug truncate max-w-44 ${selectedItem?.id === item.id ? 'text-[#0369a1] dark:text-white' : 'text-[#1e293b] dark:text-slate-200'}`}>
                        {item.patientName || 'Anonymous'}
                      </h4>
                      <p className="text-[10px] font-mono text-slate-500">Accession: {item.patientId}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded ${selectedItem?.id === item.id ? 'bg-[#0284c7]/10 text-[#0284c7] border-[#0284c7]/20 dark:bg-blue-500/10 dark:text-blue-400' : 'bg-[#f8fafc] text-[#64748b] border-[#e2e8f0] dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'}`}>
                        {item.metrics.psnr} dB
                      </span>
                      <button
                        onClick={(e) => handleDeleteItem(item.id, e)}
                        className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={`text-center py-12 border border-dashed rounded-xl ${isDarkMode ? 'border-slate-800 bg-slate-900/5 text-slate-500' : 'border-[#e2e8f0] bg-slate-50 text-slate-500'}`}>
                <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold">No Patient Records found</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Generate and save a session in the workspace first.</p>
              </div>
            )}
          </div>
        </div>

        {/* Clear confirmation pop-up */}
        {showConfirmClear && (
          <div className="mt-4 p-4 border border-red-500/30 rounded-xl bg-red-500/5 space-y-3" id="confirm-purge-box">
            <div className="flex items-start gap-2 text-xs text-red-500 dark:text-red-400">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Purge Directory Archive?</strong>
                This will permanently delete all {history.length} saved diagnostic patient logs. This action is irreversible.
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onClearAllHistory();
                  setSelectedItem(null);
                  setShowConfirmClear(false);
                }}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold cursor-pointer"
                id="confirm-purge-btn"
              >
                Yes, Purge Archive
              </button>
              <button
                onClick={() => setShowConfirmClear(false)}
                className={`px-3 py-1.5 rounded text-[10px] font-semibold cursor-pointer ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-[#475569]'}`}
                id="cancel-purge-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Complete radiological record audit */}
      <div className="lg:col-span-7">
        {selectedItem ? (
          <div className={`p-6 rounded-2xl border space-y-5 ${isDarkMode ? 'bg-[#1e293b] border-slate-700/60' : 'bg-white border-[#e2e8f0] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'}`} id="history-detail-panel">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700/40 pb-4">
              <div>
                <span className="text-[10px] font-mono bg-[#f0f9ff] text-[#0284c7] border border-[#bae6fd] dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20 px-2 py-0.5 rounded font-semibold uppercase">
                  {selectedItem.id} ARCHIVE
                </span>
                <h3 className="text-base font-bold text-[#0f172a] dark:text-slate-100 mt-2 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#64748b] dark:text-slate-450" />
                  {selectedItem.patientName}
                </h3>
                <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                  Accession ID: {selectedItem.patientId} • Recorded: {new Date(selectedItem.timestamp).toLocaleString()}
                </p>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => onPrintItem(selectedItem)}
                  className={`p-1.5 border rounded flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${isDarkMode ? 'hover:bg-slate-700/40 border-slate-700 text-slate-300 hover:text-white' : 'bg-white hover:bg-slate-50 border-[#e2e8f0] text-[#475569] hover:text-[#0f172a]'}`}
                  title="Print Report"
                  id="history-print-btn"
                >
                  <Printer className="w-3.5 h-3.5" /> Report PDF
                </button>
              </div>
            </div>

            {/* Images side-by-side */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] text-[#64748b] dark:text-slate-400 uppercase font-semibold">A. Original Scan</span>
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center">
                  <img src={selectedItem.originalUrl} alt="Original Scan" className="max-h-full max-w-full object-contain" />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] text-[#64748b] dark:text-slate-400 uppercase font-semibold">B. Enhanced ({selectedItem.method})</span>
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center">
                  <img src={selectedItem.enhancedUrl} alt="Enhanced Scan" className="max-h-full max-w-full object-contain" />
                </div>
              </div>
            </div>

            {/* Quantitative Metrics bar */}
            <div className="grid grid-cols-4 gap-2.5 p-3 rounded-xl bg-[#f8fafc] dark:bg-slate-900/50 border border-[#e2e8f0] dark:border-slate-800 text-center">
              <div>
                <span className="text-[9px] text-[#64748b] dark:text-slate-500 uppercase font-bold block">PSNR</span>
                <strong className="text-xs text-emerald-600 dark:text-emerald-400 font-mono">{selectedItem.metrics.psnr} dB</strong>
              </div>
              <div>
                <span className="text-[9px] text-[#64748b] dark:text-slate-500 uppercase font-bold block">SSIM</span>
                <strong className="text-xs text-[#0284c7] dark:text-blue-400 font-mono">{selectedItem.metrics.ssim}</strong>
              </div>
              <div>
                <span className="text-[9px] text-[#64748b] dark:text-slate-500 uppercase font-bold block">Engine Time</span>
                <strong className="text-xs text-amber-600 dark:text-amber-400 font-mono">{selectedItem.metrics.processingTimeMs} ms</strong>
              </div>
              <div>
                <span className="text-[9px] text-[#64748b] dark:text-slate-500 uppercase font-bold block">Contrast Lift</span>
                <strong className="text-xs text-indigo-600 dark:text-indigo-450 font-mono">+{selectedItem.metrics.enhancedQuality - selectedItem.metrics.originalQuality}%</strong>
              </div>
            </div>

            {/* Clinician Notes */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-[#64748b] dark:text-slate-400 uppercase font-semibold">Physician Remarks</span>
              <p className={`text-xs leading-relaxed border p-3.5 rounded-xl whitespace-pre-wrap ${isDarkMode ? 'bg-slate-900/20 border-slate-800 text-slate-300' : 'bg-[#fafafa] border-[#e2e8f0] text-[#1e293b]'}`}>
                {selectedItem.notes || 'No remarks recorded.'}
              </p>
            </div>

            {/* Saved AI Recommendation */}
            {selectedItem.aiRecommendation ? (
              <div className="space-y-2 pt-3.5 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-[#0284c7] dark:text-cyan-400 uppercase font-bold block">Saved AI Expert recommendation Report</span>
                {(() => {
                  try {
                    const aiReport: AIRecommendationResponse = JSON.parse(selectedItem.aiRecommendation!);
                    return (
                      <div className={`space-y-3 text-xs border p-4 rounded-xl ${isDarkMode ? 'bg-cyan-950/25 border-cyan-500/25' : 'bg-[#f0f9ff] border-[#bae6fd]'}`}>
                        <div>
                          <strong className="text-[#0284c7] dark:text-cyan-400 block mb-0.5">Structural Tissue Findings:</strong>
                          <p className={`leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-[#1e3a8a]'}`}>{aiReport.findingsSummary}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {aiReport.anatomicalDetailsEnhanced.map((det, idx) => (
                            <span key={idx} className={`border px-2 py-0.5 rounded text-[9px] font-semibold ${isDarkMode ? 'bg-blue-600/10 text-blue-300 border-blue-500/20' : 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]'}`}>
                              {det}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <span className="text-[10px] text-[#64748b] dark:text-slate-400 font-bold block">Clinical Value:</span>
                            <p className={`leading-snug ${isDarkMode ? 'text-slate-300' : 'text-[#334155]'}`}>{aiReport.clinicalImpact}</p>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#64748b] dark:text-slate-400 font-bold block">Diagnostic Assist:</span>
                            <p className={`leading-snug ${isDarkMode ? 'text-slate-300' : 'text-[#334155]'}`}>{aiReport.diagnosticAssistance}</p>
                          </div>
                        </div>
                      </div>
                    );
                  } catch (e) {
                    return <p className="text-xs text-slate-400 italic">Error parsing recommendation report data.</p>;
                  }
                })()}
              </div>
            ) : (
              <div className={`p-3.5 rounded-xl border border-dashed text-xs italic text-center ${isDarkMode ? 'border-slate-800 text-slate-500 bg-slate-900/10' : 'border-[#e2e8f0] text-[#64748b] bg-[#fafafa]'}`}>
                AI Recommendation Report was not compiled during this session.
              </div>
            )}

          </div>
        ) : (
          <div className={`flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-2xl h-120 ${isDarkMode ? 'border-slate-800 bg-slate-900/5 text-slate-500' : 'border-[#e2e8f0] bg-[#fafafa] text-slate-500'}`}>
            <Eye className="w-12 h-12 text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-[#0f172a] dark:text-white">Select a Patient Record</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm">
              Click any patient file entry on the left to review comparative images, precision calculations, and archived AI reports.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
