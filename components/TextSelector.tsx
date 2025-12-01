import React, { useState, useEffect, useRef } from 'react';
import { lookupWord } from '../services/geminiService';
import { WordEntry } from '../types';

interface TextSelectorProps {
  children: React.ReactNode;
  onAddToNotebook: (entry: WordEntry) => void;
}

export const TextSelector: React.FC<TextSelectorProps> = ({ children, onAddToNotebook }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{ text: string; rect: DOMRect; context: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Omit<WordEntry, 'id' | 'dateAdded'> | null>(null);

  useEffect(() => {
    const handleSelection = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        // Only clear if we aren't currently showing a result to prevent accidental dismissal
        if (!result && !loading) {
           setSelection(null);
        }
        return;
      }

      const range = sel.getRangeAt(0);
      const text = range.toString().trim();
      
      // Ensure selection is inside our container
      if (containerRef.current && containerRef.current.contains(range.commonAncestorContainer) && text.length > 0) {
        const rect = range.getBoundingClientRect();
        // Get full sentence for context if possible (simplified approximation)
        const context = range.commonAncestorContainer.textContent || "";
        
        // Don't auto-clear previous result if user is just adjusting selection, 
        // but for this UI, let's treat new selection as new intent.
        setResult(null); 
        setSelection({ text, rect, context });
      } else {
        setSelection(null);
      }
    };

    // Listen to mouseup and touchend for selection completion
    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection); // Mobile handling might need more tweak depending on browser behavior
    document.addEventListener('selectionchange', () => {
        // Optional: debounce this if needed, but mouseup is usually safer for "final" selection
    });

    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
    };
  }, [result, loading]);

  const handleLookup = async () => {
    if (!selection) return;
    setLoading(true);
    try {
      const data = await lookupWord(selection.text, selection.context);
      setResult({ ...data, original: selection.text });
    } catch (e) {
      console.error(e);
      alert("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (result) {
      onAddToNotebook({
        id: Date.now().toString(),
        dateAdded: Date.now(),
        ...result,
      });
      // Clear selection and result after saving
      setSelection(null);
      setResult(null);
      window.getSelection()?.removeAllRanges();
    }
  };

  const closePopup = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelection(null);
    setResult(null);
    window.getSelection()?.removeAllRanges();
  }

  return (
    <div ref={containerRef} className="relative">
      {children}
      
      {selection && (
        <div 
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-indigo-100 flex flex-col items-start transition-all"
            style={{ 
                top: `${selection.rect.bottom + window.scrollY + 10}px`, 
                left: `${Math.min(window.innerWidth - 300, Math.max(10, selection.rect.left))}px`,
                maxWidth: '300px',
                width: '90vw'
            }}
        >
            {/* Action Button (Initial) */}
            {!result && !loading && (
                 <button 
                 onClick={handleLookup}
                 className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 w-full justify-center text-sm font-medium animate-in fade-in zoom-in duration-200"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                 </svg>
                 Définir: "{selection.text.length > 15 ? selection.text.substring(0, 12) + '...' : selection.text}"
               </button>
            )}

            {/* Loading State */}
            {loading && (
                <div className="p-4 flex items-center justify-center w-full">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                </div>
            )}

            {/* Result State */}
            {result && (
                <div className="p-4 w-full animate-in slide-in-from-top-2 duration-200">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">{result.lemma} <span className="text-xs font-normal text-slate-500">({result.pos})</span></h3>
                            {result.lemma !== result.original && <p className="text-xs text-slate-400">Origine: {result.original}</p>}
                        </div>
                        <button onClick={closePopup} className="text-slate-400 hover:text-slate-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    
                    <p className="text-slate-700 text-sm mb-3 font-medium">{result.definition_cn}</p>
                    
                    <div className="space-y-2 mb-3 max-h-40 overflow-y-auto no-scrollbar">
                        {result.examples.map((ex, i) => (
                            <div key={i} className="text-xs border-l-2 border-indigo-200 pl-2">
                                <p className="text-indigo-900 italic">{ex.fr}</p>
                                <p className="text-slate-500">{ex.cn}</p>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                        {result.synonyms.map((syn, i) => (
                             <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] rounded-full">{syn}</span>
                        ))}
                    </div>

                    <button 
                        onClick={handleSave}
                        className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded text-sm font-semibold flex items-center justify-center gap-2"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Ajouter au vocabulaire
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
