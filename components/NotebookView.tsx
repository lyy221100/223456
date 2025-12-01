
import React, { useState, useMemo } from 'react';
import { WordEntry, ExpressionEntry, StoryResult } from '../types';
import { generateStory } from '../services/geminiService';

interface NotebookViewProps {
  words: WordEntry[];
  expressions: ExpressionEntry[];
  onDeleteWord: (id: string) => void;
  onDeleteExpression: (id: string) => void;
  onAddExpression: (entry: ExpressionEntry) => void;
}

type SortMethod = 'date' | 'alpha' | 'pos';
type ViewMode = 'words' | 'expressions';

export const NotebookView: React.FC<NotebookViewProps> = ({ 
  words, 
  expressions,
  onDeleteWord,
  onDeleteExpression,
  onAddExpression
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('words');
  const [sortMethod, setSortMethod] = useState<SortMethod>('date');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [story, setStory] = useState<StoryResult | null>(null);
  const [loadingStory, setLoadingStory] = useState(false);

  // Expression Modal State
  const [isExpressionModalOpen, setIsExpressionModalOpen] = useState(false);
  const [newExprFr, setNewExprFr] = useState('');
  const [newExprCn, setNewExprCn] = useState('');

  const sortedWords = useMemo(() => {
    const w = [...words];
    if (sortMethod === 'date') return w.sort((a, b) => b.dateAdded - a.dateAdded);
    if (sortMethod === 'alpha') return w.sort((a, b) => a.lemma.localeCompare(b.lemma));
    if (sortMethod === 'pos') return w.sort((a, b) => a.pos.localeCompare(b.pos));
    return w;
  }, [words, sortMethod]);

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === words.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(words.map(w => w.id)));
  };

  const handleGenerateStory = async () => {
    if (selectedIds.size === 0) return;
    setLoadingStory(true);
    const selectedWords = words.filter(w => selectedIds.has(w.id)).map(w => w.lemma);
    try {
      const result = await generateStory(selectedWords);
      setStory(result);
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la génération de l'histoire.");
    } finally {
      setLoadingStory(false);
    }
  };

  const handleAddExpression = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExprFr.trim() || !newExprCn.trim()) return;
    
    onAddExpression({
      id: Date.now().toString(),
      fr: newExprFr.trim(),
      cn: newExprCn.trim(),
      dateAdded: Date.now()
    });
    
    setNewExprFr('');
    setNewExprCn('');
    setIsExpressionModalOpen(false);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const renderHighlight = (text: string, highlights: string[]) => {
    let html = text;
    highlights.forEach(word => {
        const regex = new RegExp(`(${word})`, 'gi');
        html = html.replace(regex, '<span class="bg-yellow-200 text-yellow-900 font-bold px-1 rounded">$1</span>');
    });
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto min-h-screen">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-indigo-900 mb-4">Mon Carnet</h1>
        
        {/* View Toggles */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-4">
          <button 
            onClick={() => { setViewMode('words'); setIsSelectionMode(false); }}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${viewMode === 'words' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
          >
            Mots ({words.length})
          </button>
          <button 
             onClick={() => { setViewMode('expressions'); setIsSelectionMode(false); }}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${viewMode === 'expressions' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
          >
            Expressions ({expressions.length})
          </button>
        </div>

        {viewMode === 'words' ? (
           <div className="flex justify-between items-end">
             <p className="text-slate-500 text-sm">Vocabulaire enregistré</p>
             <button 
                 onClick={() => {
                     setIsSelectionMode(!isSelectionMode);
                     setSelectedIds(new Set());
                     setStory(null);
                 }}
                 className="text-indigo-600 text-sm font-semibold"
             >
                 {isSelectionMode ? 'Annuler' : 'Sélectionner'}
             </button>
           </div>
        ) : (
            <div className="flex justify-between items-end">
             <p className="text-slate-500 text-sm">Phrases et expressions favorites</p>
             <button 
                 onClick={() => setIsExpressionModalOpen(true)}
                 className="text-indigo-600 text-sm font-semibold flex items-center gap-1"
             >
                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                 Ajouter
             </button>
           </div>
        )}
      </header>

      {/* --- WORDS VIEW CONTENT --- */}
      {viewMode === 'words' && (
        <>
          {/* Controls */}
          {!isSelectionMode ? (
            <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
                {[
                    { id: 'date', label: 'Récents' },
                    { id: 'alpha', label: 'A-Z' },
                    { id: 'pos', label: 'Grammaire' }
                ].map((m) => (
                    <button
                        key={m.id}
                        onClick={() => setSortMethod(m.id as SortMethod)}
                        className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${sortMethod === m.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                    >
                        {m.label}
                    </button>
                ))}
            </div>
          ) : (
            <div className="flex items-center gap-3 mb-6 bg-indigo-50 p-3 rounded-xl animate-in fade-in slide-in-from-top-2">
                <button onClick={handleSelectAll} className="text-xs font-bold text-indigo-700 underline">
                    {selectedIds.size === words.length ? 'Tout désélectionner' : 'Tout sélectionner'}
                </button>
                <div className="flex-1 text-center text-xs text-indigo-900 font-medium">
                    {selectedIds.size} mots
                </div>
                <button 
                    onClick={handleGenerateStory}
                    disabled={selectedIds.size === 0}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-colors ${selectedIds.size > 0 ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-300'}`}
                >
                    Créer une histoire
                </button>
            </div>
          )}

          {/* Word List */}
          <div className="space-y-3">
            {sortedWords.length === 0 ? (
                <div className="text-center py-20 opacity-50">
                    <p className="text-4xl mb-4">📚</p>
                    <p>Votre carnet est vide.</p>
                </div>
            ) : (
                sortedWords.map(word => (
                    <div 
                        key={word.id} 
                        onClick={() => isSelectionMode && toggleSelection(word.id)}
                        className={`bg-white p-4 rounded-xl shadow-sm border transition-all relative ${isSelectionMode ? 'cursor-pointer' : ''} ${selectedIds.has(word.id) ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50' : 'border-slate-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <h3 className="text-lg font-bold text-slate-800">{word.lemma}</h3>
                                    <span className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-500 font-medium">{word.pos}</span>
                                </div>
                                <p className="text-slate-600 text-sm">{word.definition_cn}</p>
                            </div>
                            {isSelectionMode ? (
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedIds.has(word.id) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                                    {selectedIds.has(word.id) && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                            ) : (
                                <div className="text-[10px] text-slate-300 font-mono">{formatDate(word.dateAdded)}</div>
                            )}
                        </div>
                        
                        {!isSelectionMode && (
                            <div className="mt-3 pt-3 border-t border-slate-50">
                                <p className="text-xs text-indigo-900 italic mb-1">"{word.examples[0].fr}"</p>
                                <div className="flex justify-end mt-2">
                                    <button onClick={() => onDeleteWord(word.id)} className="text-xs text-red-300 hover:text-red-500">Supprimer</button>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
          </div>
        </>
      )}

      {/* --- EXPRESSIONS VIEW CONTENT --- */}
      {viewMode === 'expressions' && (
        <div className="space-y-4">
             {expressions.length === 0 ? (
                <div className="text-center py-20 opacity-50">
                    <p className="text-4xl mb-4">💬</p>
                    <p>Aucune expression enregistrée.</p>
                    <button 
                        onClick={() => setIsExpressionModalOpen(true)}
                        className="mt-4 text-indigo-600 font-bold text-sm"
                    >
                        Ajouter ma première expression
                    </button>
                </div>
            ) : (
                expressions.map(expr => (
                    <div key={expr.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                        <div className="mb-3">
                            <p className="text-lg font-medium text-slate-800 mb-2 leading-relaxed">{expr.fr}</p>
                            <p className="text-sm text-slate-500 border-t border-slate-50 pt-2">{expr.cn}</p>
                        </div>
                        <div className="flex justify-between items-center mt-4">
                             <span className="text-[10px] text-slate-300 font-mono">{formatDate(expr.dateAdded)}</span>
                             <button 
                                onClick={() => onDeleteExpression(expr.id)}
                                className="text-xs text-red-300 hover:text-red-500 px-2 py-1 rounded hover:bg-red-50"
                             >
                                 Supprimer
                             </button>
                        </div>
                    </div>
                ))
            )}
        </div>
      )}

      {/* --- STORY MODAL --- */}
      {(story || loadingStory) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-bold text-indigo-900">
                        {loadingStory ? 'Écriture en cours...' : story?.title_fr}
                    </h2>
                    <button onClick={() => { setStory(null); setLoadingStory(false); }} className="p-1 bg-slate-100 rounded-full hover:bg-slate-200">
                        <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {loadingStory ? (
                    <div className="space-y-4 py-8">
                        <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse"></div>
                        <div className="h-4 bg-slate-100 rounded w-full animate-pulse"></div>
                        <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse"></div>
                    </div>
                ) : (
                   story && (
                       <div className="space-y-6">
                           <div className="prose prose-indigo prose-p:text-slate-700 leading-relaxed">
                               <p className="whitespace-pre-wrap">{renderHighlight(story.content_fr, story.highlighted_words)}</p>
                           </div>
                           <div className="border-t pt-4">
                                <h3 className="text-sm font-bold text-slate-400 mb-1">{story.title_cn}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{story.content_cn}</p>
                           </div>
                       </div>
                   )
                )}
            </div>
        </div>
      )}

      {/* --- ADD EXPRESSION MODAL --- */}
      {isExpressionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-indigo-900">Nouvelle expression</h2>
                    <button onClick={() => setIsExpressionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <form onSubmit={handleAddExpression} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1">Français</label>
                        <textarea 
                            value={newExprFr}
                            onChange={(e) => setNewExprFr(e.target.value)}
                            placeholder="Entrez la phrase ou l'expression..."
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all h-24 resize-none"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Chinois</label>
                        <textarea 
                            value={newExprCn}
                            onChange={(e) => setNewExprCn(e.target.value)}
                            placeholder="Entrez la traduction..."
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all h-20 resize-none"
                        />
                    </div>
                    <button 
                        type="submit"
                        disabled={!newExprFr.trim() || !newExprCn.trim()}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold rounded-xl transition-colors"
                    >
                        Ajouter
                    </button>
                </form>
             </div>
        </div>
      )}
    </div>
  );
};
