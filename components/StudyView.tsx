
import React, { useState } from 'react';
import { ProficiencyLevel, Stance, StudyResponse, WordEntry } from '../types';
import { generateArguments } from '../services/geminiService';
import { TextSelector } from './TextSelector';

interface StudyViewProps {
  onAddToNotebook: (entry: WordEntry) => void;
}

const ALL_TOPICS: Record<string, string[]> = {
  "Société": [
    "Télétravail", "Congé paternité", "Égalité des sexes", "Vieillissement démographique",
    "Éducation en ligne", "Logement social", "Inclusion des handicapés", "Diversité culturelle",
    "La solitude urbaine", "Le bénévolat", "L'impact des influenceurs", "La mode éthique",
    "L'adoption", "Les familles recomposées", "La discrimination au travail", "Le droit de vote à 16 ans"
  ],
  "Technologie": [
    "Télémédecine", "Intelligence artificielle", "Réseaux sociaux", "Cybersécurité",
    "Exploration spatiale", "La 5G et la santé", "Robotisation du travail", "Addiction aux écrans",
    "Données personnelles", "Réalité virtuelle", "Smartphones à l'école", "Les deepfakes",
    "Les véhicules autonomes", "L'informatique quantique", "La fracture numérique", "L'éthique des algorithmes"
  ],
  "Environnement": [
    "Énergie nucléaire", "Voitures électriques", "Tourisme de masse", "Recyclage",
    "Réchauffement climatique", "Agriculture biologique", "Protection des océans", "Urbanisme vert",
    "Zéro déchet", "La mode rapide (Fast fashion)", "Les énergies renouvelables", "La chasse",
    "La déforestation", "L'eau potable", "Les pesticides", "La condition animale"
  ],
  "Santé": [
    "Médecines douces", "Vaccination obligatoire", "Fast-food", "Stress au travail",
    "Obésité infantile", "Le sommeil", "Sport et santé", "La cigarette électronique",
    "Santé mentale", "Accès aux soins", "Vieillir en bonne santé", "L'automédication",
    "Le don d'organes", "Les antibiotiques", "La chirurgie esthétique", "Le végétarisme"
  ],
  "Économie": [
    "Crypto-monnaies", "Mondialisation", "Uberisation", "Revenu universel",
    "Consommation locale", "Le bitcoin", "Tourisme durable", "Start-ups",
    "Travail des jeunes", "L'inflation", "Économie circulaire", "Le travail le dimanche",
    "Les paradis fiscaux", "Le microcrédit", "L'économie du partage", "Le télétravail transfrontalier"
  ]
};

const getRandomCategories = () => {
  const result: Record<string, string[]> = {};
  Object.keys(ALL_TOPICS).forEach(key => {
    // Simple shuffle and take 4
    const shuffled = [...ALL_TOPICS[key]].sort(() => 0.5 - Math.random());
    result[key] = shuffled.slice(0, 4);
  });
  return result;
};

export const StudyView: React.FC<StudyViewProps> = ({ onAddToNotebook }) => {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<ProficiencyLevel>(ProficiencyLevel.B2);
  const [stance, setStance] = useState<Stance>(Stance.POUR);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StudyResponse | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  
  // State for topics displayed to user
  const [displayedCategories, setDisplayedCategories] = useState<Record<string, string[]>>(getRandomCategories);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setExpanded(false);
    setResult(null);
    try {
      const data = await generateArguments(topic, level, stance);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la génération. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const handleTopicSelect = (t: string) => {
    setTopic(t);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRefreshTopics = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDisplayedCategories(getRandomCategories());
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-2xl mx-auto min-h-screen">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-indigo-900 mb-2">Argumentation</h1>
        <p className="text-slate-500">Préparez vos arguments pour l'oral et l'écrit.</p>
      </header>

      {/* Input Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Sujet de discussion</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ex: Le télétravail..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        {/* Categories Accordion */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setActiveCategory(activeCategory ? null : 'open')}
              className="text-sm font-medium text-indigo-600 flex items-center gap-1 hover:text-indigo-700"
            >
              <span>Idées de sujets</span>
              <svg className={`w-4 h-4 transform transition-transform ${activeCategory ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>

            {activeCategory && (
              <button 
                onClick={handleRefreshTopics} 
                className="flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition-colors text-xs font-semibold"
                title="Actualiser les sujets"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Actualiser
              </button>
            )}
          </div>
          
          {activeCategory && (
            <div className="mt-4 grid gap-2 animate-in slide-in-from-top-2">
              {Object.entries(displayedCategories).map(([cat, topics]: [string, string[]]) => (
                <div key={cat} className="mb-2">
                  <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-2">{cat}</h4>
                  <div className="flex flex-wrap gap-2">
                    {topics.map(t => (
                      <button
                        key={t}
                        onClick={() => handleTopicSelect(t)}
                        className="px-3 py-1 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs rounded-full border border-slate-200 transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">Niveau</label>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {Object.values(ProficiencyLevel).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${level === l ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
             <label className="block text-xs font-semibold text-slate-500 mb-2">Point de vue</label>
             <div className="flex bg-slate-100 p-1 rounded-lg">
                <button onClick={() => setStance(Stance.POUR)} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${stance === Stance.POUR ? 'bg-green-100 text-green-700 shadow-sm' : 'text-slate-400'}`}>Pour</button>
                <button onClick={() => setStance(Stance.CONTRE)} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${stance === Stance.CONTRE ? 'bg-red-100 text-red-700 shadow-sm' : 'text-slate-400'}`}>Contre</button>
             </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 transition-all transform active:scale-[0.98] ${loading || !topic ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-indigo-600 hover:bg-indigo-700'}`}
        >
          {loading ? (
             <span className="flex items-center justify-center gap-2">
               <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
               Réflexion en cours...
             </span>
          ) : 'Générer les arguments'}
        </button>
      </div>

      {/* Results Section */}
      {result && (
        <TextSelector onAddToNotebook={onAddToNotebook}>
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Sections */}
            <div className="space-y-8">
              {result.sections.map((section, idx) => (
                <div key={idx} className="relative">
                  {/* Main Thesis Card */}
                  <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden z-10">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>
                    </div>
                    
                    {/* Badge for Title */}
                    <div className="mb-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${section.title.toLowerCase().includes('pour') ? 'bg-green-500/20 text-green-200' : section.title.toLowerCase().includes('contre') ? 'bg-red-500/20 text-red-200' : 'bg-indigo-800 text-indigo-200'}`}>
                        {section.title}
                      </span>
                    </div>

                    <h3 className="text-indigo-200 text-xs font-bold uppercase mb-2">Thèse Générale</h3>
                    <p className="text-lg md:text-xl font-serif leading-relaxed mb-4">{section.thesis.fr}</p>
                    <p className="text-indigo-200 text-sm border-t border-indigo-700 pt-3">{section.thesis.cn}</p>
                  </div>
                  
                  {/* Points (Only visible when expanded) */}
                  {expanded && (
                    <div className="mt-4 space-y-4 pl-2 md:pl-4 border-l-2 border-indigo-100 animate-in slide-in-from-top-4">
                       {section.points.map((point, pIdx) => (
                        <div key={pIdx} className="bg-white p-5 rounded-xl border-l-4 border-indigo-500 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-3 mb-2">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">{pIdx + 1}</span>
                              <h4 className="text-indigo-900 font-bold text-sm">Argument</h4>
                          </div>
                          <p className="text-slate-800 text-base mb-3 leading-relaxed">{point.fr}</p>
                          <p className="text-slate-500 text-sm">{point.cn}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Global Expander Button */}
            <button 
              onClick={() => setExpanded(!expanded)}
              className={`w-full py-3 border-2 border-dashed rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${expanded ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-white border-indigo-200 text-indigo-500 hover:bg-indigo-50'}`}
            >
              <span>{expanded ? 'Masquer les arguments' : 'Développer les arguments'}</span>
              <svg className={`w-5 h-5 transform transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            
            <div className="text-center text-xs text-slate-400 pt-4">
              <p>Astuce: Sélectionnez n'importe quel mot pour voir sa définition.</p>
            </div>
          </div>
        </TextSelector>
      )}
    </div>
  );
};
