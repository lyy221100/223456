
import React, { useState } from 'react';
import { SearchResult, WordEntry } from '../types';
import { searchDictionary } from '../services/geminiService';

interface SearchViewProps {
  onAddToNotebook: (entry: WordEntry) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onAddToNotebook }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    setHasSearched(true);
    try {
      const data = await searchDictionary(query);
      setResult(data);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la recherche.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    onAddToNotebook({
      id: Date.now().toString(),
      dateAdded: Date.now(),
      lemma: query, // Assuming user query is close to lemma
      original: query,
      pos: result.pos,
      definition_cn: result.explanation,
      examples: result.examples,
      synonyms: result.synonyms || []
    });
    alert("Ajouté au carnet !");
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto min-h-screen flex flex-col">
       <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-indigo-900">Dictionnaire AI</h1>
        <p className="text-slate-500 text-sm">Définitions, synonymes et expressions.</p>
      </header>

      <form onSubmit={handleSearch} className="mb-8 relative z-10">
        <div className="relative">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mot, expression ou phrase..."
                className="w-full pl-5 pr-12 py-4 rounded-full border border-slate-200 shadow-sm focus:shadow-md focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-lg"
            />
            <button 
                type="submit"
                disabled={loading}
                className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full w-10 h-10 flex items-center justify-center transition-colors disabled:bg-slate-300"
            >
                {loading ? (
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                )}
            </button>
        </div>
      </form>

      <div className="flex-1">
        {result ? (
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-bottom-8 duration-500">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-6 text-white">
                    <h2 className="text-2xl font-bold mb-1">{query}</h2>
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">{result.pos}</span>
                </div>

                <div className="p-6 space-y-6">
                    {/* Definition */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Définition</h3>
                        <p className="text-lg text-slate-800 font-medium leading-relaxed">{result.explanation}</p>
                    </div>

                    {/* Synonyms & Collocations */}
                    <div className="grid grid-cols-1 gap-6">
                        {/* Synonyms */}
                        {result.synonyms && result.synonyms.length > 0 && (
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                                    Synonymes
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {result.synonyms.map((syn, i) => (
                                        <span key={i} className="px-2.5 py-1 bg-white text-indigo-600 text-sm font-medium rounded-lg border border-indigo-100 shadow-sm">
                                            {syn}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Collocations */}
                        {result.collocations && result.collocations.length > 0 && (
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                    Expressions & Collocations
                                </h3>
                                <ul className="space-y-3">
                                    {result.collocations.map((col, i) => (
                                        <li key={i} className="flex flex-col text-sm">
                                            <span className="text-indigo-900 font-semibold">{col.fr}</span>
                                            <span className="text-slate-500 text-xs">{col.cn}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Examples */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Exemples</h3>
                        <div className="space-y-4">
                            {result.examples.map((ex, i) => (
                                <div key={i} className="pl-4 border-l-4 border-indigo-100">
                                    <p className="text-indigo-900 font-medium">{ex.fr}</p>
                                    <p className="text-slate-500 text-sm">{ex.cn}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        className="w-full py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                        Sauvegarder dans mon carnet
                    </button>
                </div>
            </div>
        ) : !loading && hasSearched && (
            <div className="text-center text-slate-400 mt-10">
                Aucun résultat trouvé.
            </div>
        )}
      </div>
    </div>
  );
};
