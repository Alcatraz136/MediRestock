
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { INITIAL_INVENTORY } from './constants';
import { Mission, InventoryItem, UsedItem, AIAnalysis, AppView, Category } from './types';
import SupplyItem from './components/SupplyItem';
import { analyzeMissionSupplies } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [history, setHistory] = useState<Mission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Alle');
  const [showSummary, setShowSummary] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysis | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State for Admin
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load data from local storage
  useEffect(() => {
    const savedInventory = localStorage.getItem('medi_restock_inventory');
    if (savedInventory) {
      setInventory(JSON.parse(savedInventory));
    } else {
      setInventory(INITIAL_INVENTORY);
      localStorage.setItem('medi_restock_inventory', JSON.stringify(INITIAL_INVENTORY));
    }

    const savedHistory = localStorage.getItem('medi_restock_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedTheme = localStorage.getItem('medi_restock_theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('medi_restock_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const saveInventory = (newInventory: InventoryItem[]) => {
    setInventory(newInventory);
    localStorage.setItem('medi_restock_inventory', JSON.stringify(newInventory));
  };

  const startMission = () => {
    const newMission: Mission = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      type: 'Standard Einsatz',
      usedItems: [],
      completed: false
    };
    setActiveMission(newMission);
    setView('tracking');
    setShowSummary(false);
    setAiResult(null);
    setSelectedCategory('Alle');
  };

  const updateItemQuantity = (itemId: string, delta: number) => {
    if (!activeMission) return;
    setActiveMission(prev => {
      if (!prev) return null;
      const existingIndex = prev.usedItems.findIndex(i => i.itemId === itemId);
      let newUsedItems = [...prev.usedItems];
      if (existingIndex > -1) {
        const newQty = newUsedItems[existingIndex].quantity + delta;
        if (newQty <= 0) {
          newUsedItems.splice(existingIndex, 1);
        } else {
          newUsedItems[existingIndex] = { ...newUsedItems[existingIndex], quantity: newQty };
        }
      } else if (delta > 0) {
        newUsedItems.push({ itemId, quantity: 1 });
      }
      return { ...prev, usedItems: newUsedItems };
    });
  };

  const finishMission = async () => {
    if (!activeMission) return;
    setIsAnalyzing(true);
    const analysis = await analyzeMissionSupplies(activeMission, inventory);
    setAiResult(analysis);
    setIsAnalyzing(false);
    const completedMission = { ...activeMission, completed: true };
    const newHistory = [completedMission, ...history];
    setHistory(newHistory);
    localStorage.setItem('medi_restock_history', JSON.stringify(newHistory));
    setShowSummary(true);
  };

  const resetToHome = () => {
    setActiveMission(null);
    setShowSummary(false);
    setAiResult(null);
    setView('home');
    setSelectedCategory('Alle');
  };

  // Admin Actions
  const handleSaveItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const itemData: InventoryItem = {
      id: editingItem?.id || Date.now().toString(),
      name: formData.get('name') as string,
      category: formData.get('category') as Category,
      unit: formData.get('unit') as string,
    };

    let newInventory;
    if (editingItem) {
      newInventory = inventory.map(i => i.id === editingItem.id ? itemData : i);
    } else {
      newInventory = [...inventory, itemData];
    }
    saveInventory(newInventory);
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const deleteItem = (id: string) => {
    if (confirm('Möchten Sie diesen Artikel wirklich löschen?')) {
      const newInventory = inventory.filter(i => i.id !== id);
      saveInventory(newInventory);
    }
  };

  // Data Management Actions
  const exportInventory = () => {
    const dataStr = JSON.stringify(inventory, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `medirestock_inventory_${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importInventory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedData)) {
          if (confirm('Möchten Sie die aktuelle Artikelliste durch die importierte Liste ersetzen?')) {
            saveInventory(importedData);
            alert('Import erfolgreich!');
          }
        }
      } catch (err) {
        alert('Fehler beim Importieren: Ungültiges Dateiformat.');
      }
    };
    reader.readAsText(file);
  };

  const resetInventoryToDefault = () => {
    if (confirm('Möchten Sie die Artikelliste wirklich auf den Werkszustand zurücksetzen? Alle eigenen Änderungen gehen verloren.')) {
      saveInventory(INITIAL_INVENTORY);
    }
  };

  const filteredItems = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Alle' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [inventory, searchTerm, selectedCategory]);

  const categories = ['Alle', 'Atmung', 'Kreislauf', 'Trauma', 'Hygiene', 'Medikamente', 'Sonstiges'];

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'dark bg-zinc-950' : 'bg-slate-50'} pb-24`}>
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white dark:bg-zinc-900 border-b dark:border-zinc-800 px-4 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={resetToHome}>
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
            +
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-zinc-50 leading-tight">MediRestock</h1>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-bold">Lager- & Einsatz-Tracker</p>
          </div>
        </div>
        
        <div className="flex gap-2 items-center">
          <button 
            onClick={toggleTheme}
            className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-amber-400 transition-colors"
            title="Theme wechseln"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
          </button>

          {view === 'home' && (
            <button 
              onClick={() => { setView('admin'); setSelectedCategory('Alle'); }}
              className="p-2 text-slate-400 hover:text-blue-600 dark:text-zinc-500 dark:hover:text-blue-400 transition-colors"
              title="Lagerverwaltung"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}
          {view === 'admin' && (
            <button onClick={resetToHome} className="text-sm font-semibold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-4 py-2 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors">Zurück</button>
          )}
          {activeMission && !showSummary && (
            <button 
              onClick={finishMission}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-bold shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all active:scale-95"
            >
              Abschließen
            </button>
          )}
        </div>
      </header>

      <main className="max-w-md mx-auto p-4">
        {view === 'home' && !showSummary && (
          <section className="space-y-6 animate-fadeIn">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-zinc-800 text-center">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-zinc-50 mb-2">Bereit für den Einsatz?</h2>
              <p className="text-slate-500 dark:text-zinc-400 mb-8 px-4">Beginnen Sie mit der Erfassung des Materialverbrauchs direkt während des Einsatzes.</p>
              <button
                onClick={startMission}
                className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-red-200 dark:shadow-red-900/20 transition-all active:scale-95"
              >
                Einsatz starten
              </button>
            </div>

            {history.length > 0 && (
              <div className="pt-4">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Letzte Einsätze</h3>
                  <button onClick={() => setHistory([])} className="text-[10px] text-slate-300 dark:text-zinc-600 font-bold hover:text-red-400 dark:hover:text-red-500 transition-colors uppercase">Löschen</button>
                </div>
                <div className="space-y-3">
                  {history.slice(0, 3).map(m => (
                    <div key={m.id} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 flex justify-between items-center group hover:border-blue-100 dark:hover:border-zinc-700 transition-all">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-zinc-100">{m.type}</p>
                        <p className="text-[10px] font-medium text-slate-400 dark:text-zinc-500">{new Date(m.timestamp).toLocaleString('de-DE')}</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-zinc-800 px-3 py-1 rounded-lg">
                        <p className="text-xs font-black text-blue-600 dark:text-blue-400">{m.usedItems.length} Pos.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {view === 'admin' && (
          <section className="animate-fadeIn space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-slate-800 dark:text-zinc-50">Lagerverwaltung</h2>
              <button 
                onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
                className="bg-slate-900 dark:bg-zinc-50 dark:text-zinc-900 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg active:scale-95 transition-all flex items-center gap-2"
              >
                <span>+</span> Neu hinzufügen
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm space-y-3">
              <input 
                type="text"
                placeholder="Bestand durchsuchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-zinc-800 dark:text-zinc-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              />
              
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-tighter ${
                      selectedCategory === cat 
                      ? 'bg-blue-600 text-white dark:bg-blue-500' 
                      : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {filteredItems.map(item => (
                <div key={item.id} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm flex items-center justify-between group">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 dark:text-zinc-100">{item.name}</h3>
                    <div className="flex gap-2 items-center">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 font-bold uppercase">{item.category}</span>
                      <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium">{item.unit}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600 dark:text-zinc-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button 
                      onClick={() => deleteItem(item.id)}
                      className="p-2 text-slate-400 hover:text-red-600 dark:text-zinc-500 dark:hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div className="text-center py-10 opacity-50 dark:text-zinc-500 font-medium italic">
                  Keine Artikel in dieser Kategorie gefunden.
                </div>
              )}
            </div>

            {/* Data Management Section */}
            <div className="pt-6 border-t dark:border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest px-2">Daten-Management</h3>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={exportInventory}
                  className="flex items-center justify-center gap-2 p-4 bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Exportieren
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 p-4 bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  Importieren
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".json" 
                  onChange={importInventory} 
                />
              </div>
              <button 
                onClick={resetInventoryToDefault}
                className="w-full p-4 text-xs font-bold text-red-500/60 dark:text-red-400/50 hover:text-red-600 dark:hover:text-red-400 transition-all uppercase tracking-tighter"
              >
                Werkszustand wiederherstellen
              </button>
            </div>
          </section>
        )}

        {view === 'tracking' && !showSummary && (
          <section className="animate-fadeIn">
            <div className="mb-6 space-y-4">
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Material erfassen..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 bg-white dark:bg-zinc-900 dark:text-zinc-50 border border-slate-100 dark:border-zinc-800 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all shadow-xl shadow-slate-200/40 dark:shadow-none text-lg font-medium"
                />
                <svg className="w-6 h-6 absolute left-3 top-4 text-slate-300 dark:text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all uppercase tracking-tighter ${
                      selectedCategory === cat 
                      ? 'bg-slate-900 dark:bg-zinc-50 text-white dark:text-zinc-900 shadow-lg' 
                      : 'bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border border-slate-100 dark:border-zinc-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredItems.map(item => (
                <SupplyItem
                  key={item.id}
                  item={item}
                  quantity={activeMission?.usedItems.find(ui => ui.itemId === item.id)?.quantity || 0}
                  onAdd={() => updateItemQuantity(item.id, 1)}
                  onRemove={() => updateItemQuantity(item.id, -1)}
                />
              ))}
            </div>
          </section>
        )}

        {showSummary && (
          <section className="animate-fadeIn space-y-4">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-2xl dark:shadow-none border border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-3 mb-6 text-green-600 dark:text-green-400">
                <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black">Nachfüll-Liste</h2>
              </div>
              
              <div className="space-y-3">
                {activeMission?.usedItems.length === 0 ? (
                  <p className="text-center py-10 text-slate-400 dark:text-zinc-600 italic font-medium">Kein Material verbraucht.</p>
                ) : (
                  activeMission?.usedItems.map(ui => {
                    const item = inventory.find(i => i.id === ui.itemId);
                    return (
                      <div key={ui.itemId} className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl border border-slate-100 dark:border-zinc-700 group">
                        <div className="flex-1">
                          <p className="font-bold text-slate-800 dark:text-zinc-100">{item?.name}</p>
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase">{item?.category}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-blue-600 dark:text-blue-400 font-black text-xl">{ui.quantity}</span>
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 ml-1 font-bold uppercase">{item?.unit}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {aiResult && (
                <div className="mt-8 p-6 bg-amber-50 dark:bg-amber-900/10 rounded-3xl border border-amber-100 dark:border-amber-900/30">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xl">💡</span>
                    <h4 className="font-black text-amber-900 dark:text-amber-400 text-sm uppercase tracking-wider">KI-Analyse</h4>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] text-amber-600 dark:text-amber-500 font-black uppercase mb-1">Empfehlung zum Prüfen:</p>
                      <ul className="text-sm text-amber-800 dark:text-amber-200/80 space-y-2">
                        {aiResult.suggestions.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-400">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <button 
                onClick={resetToHome}
                className="w-full mt-8 bg-slate-900 dark:bg-zinc-50 dark:text-zinc-900 text-white py-4 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all"
              >
                Einsatz beenden
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Floating Status Bar for Active Mission */}
      {activeMission && !showSummary && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border-t dark:border-zinc-800 shadow-2xl z-30">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-[10px] font-black animate-pulse uppercase tracking-tighter">
                Einsatz läuft
              </div>
              <p className="text-xs font-bold text-slate-400 dark:text-zinc-500">{new Date(activeMission.timestamp).toLocaleTimeString('de-DE')}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-slate-900 dark:text-zinc-100 leading-none">
                {activeMission.usedItems.reduce((acc, curr) => acc + curr.quantity, 0)} <span className="text-[10px] text-slate-400 dark:text-zinc-500 uppercase">Artikel</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 animate-fadeIn">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md p-8 rounded-t-3xl sm:rounded-3xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-800 dark:text-zinc-50">{editingItem ? 'Artikel bearbeiten' : 'Neuer Artikel'}</h2>
              <button onClick={() => { setIsModalOpen(false); setEditingItem(null); }} className="text-slate-300 dark:text-zinc-600 hover:text-slate-500 dark:hover:text-zinc-400 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase mb-1 ml-1">Name des Artikels</label>
                <input required name="name" defaultValue={editingItem?.name} className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 dark:text-zinc-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase mb-1 ml-1">Kategorie</label>
                  <select name="category" defaultValue={editingItem?.category || 'Sonstiges'} className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 dark:text-zinc-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500">
                    {categories.filter(c => c !== 'Alle').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase mb-1 ml-1">Einheit</label>
                  <input required name="unit" defaultValue={editingItem?.unit || 'Stück'} className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 dark:text-zinc-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <button type="submit" className="w-full mt-6 py-4 bg-blue-600 dark:bg-blue-500 text-white rounded-2xl font-black shadow-xl shadow-blue-200 dark:shadow-none active:scale-95 transition-all">
                {editingItem ? 'Änderungen speichern' : 'Artikel anlegen'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 text-center">
          <div className="bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] shadow-2xl max-w-xs w-full">
            <div className="mb-6 flex justify-center">
              <div className="w-14 h-14 border-[5px] border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-zinc-50 mb-2">KI Analyse</h3>
            <p className="text-sm text-slate-400 dark:text-zinc-500 font-medium leading-relaxed">
              Gemini KI erstellt deine intelligente Nachfüll-Checkliste...
            </p>
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* Dark mode transitions */
        .dark {
          color-scheme: dark;
        }
      `}</style>
    </div>
  );
};

export default App;
