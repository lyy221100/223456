
import React, { useState, useEffect } from 'react';
import { StudyView } from './components/StudyView';
import { NotebookView } from './components/NotebookView';
import { SearchView } from './components/SearchView';
import { BottomNav } from './components/BottomNav';
import { WordEntry, ExpressionEntry } from './types';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('study');
  const [notebook, setNotebook] = useState<WordEntry[]>([]);
  const [expressions, setExpressions] = useState<ExpressionEntry[]>([]);

  // Load data from local storage on mount
  useEffect(() => {
    const savedNotebook = localStorage.getItem('francophile_notebook');
    if (savedNotebook) {
      try {
        setNotebook(JSON.parse(savedNotebook));
      } catch (e) {
        console.error("Failed to load notebook", e);
      }
    }

    const savedExpressions = localStorage.getItem('francophile_expressions');
    if (savedExpressions) {
      try {
        setExpressions(JSON.parse(savedExpressions));
      } catch (e) {
        console.error("Failed to load expressions", e);
      }
    }
  }, []);

  // Save data to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('francophile_notebook', JSON.stringify(notebook));
  }, [notebook]);

  useEffect(() => {
    localStorage.setItem('francophile_expressions', JSON.stringify(expressions));
  }, [expressions]);

  const addToNotebook = (entry: WordEntry) => {
    // Prevent duplicates based on lemma
    if (notebook.some(w => w.lemma === entry.lemma)) {
      alert(`"${entry.lemma}" est déjà dans votre carnet.`);
      return;
    }
    setNotebook(prev => [entry, ...prev]);
    alert("Ajouté avec succès !");
  };

  const removeFromNotebook = (id: string) => {
    setNotebook(prev => prev.filter(w => w.id !== id));
  };

  const addExpression = (entry: ExpressionEntry) => {
    setExpressions(prev => [entry, ...prev]);
  };

  const removeExpression = (id: string) => {
    setExpressions(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800">
      <main className="pb-20">
        <div style={{ display: currentTab === 'study' ? 'block' : 'none' }}>
            <StudyView onAddToNotebook={addToNotebook} />
        </div>
        <div style={{ display: currentTab === 'notebook' ? 'block' : 'none' }}>
            <NotebookView 
              words={notebook} 
              onDeleteWord={removeFromNotebook}
              expressions={expressions}
              onAddExpression={addExpression}
              onDeleteExpression={removeExpression}
            />
        </div>
        <div style={{ display: currentTab === 'search' ? 'block' : 'none' }}>
            <SearchView onAddToNotebook={addToNotebook} />
        </div>
      </main>
      <BottomNav currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  );
};

export default App;
