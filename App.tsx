
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { calculateFiscalCode, fetchSurnames, fetchNames, fetchCities } from './services/fiscalCodeService';
import { City, FormData, CalculationResult, AppView, VatResult } from './types';
import { generatePartitaIva, getProvinceName } from './services/partitaIvaService';
import { descriptiveWords } from './data/businessDescriptiveWords.tsx';
import { businessTypesAcronym } from './data/businessTypesAcronym.tsx';
import { businessTypes } from './data/businessTypes.tsx';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('fiscalCode');

  const [formData, setFormData] = useState<FormData>({
    nome: '',
    cognome: '',
    dataNascita: '',
    sesso: 'M',
    comune: '',
  });

  const [cities, setCities] = useState<City[]>([]);
  const [namesList, setNamesList] = useState<string[]>([]);
  const [surnamesList, setSurnamesList] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // --- PARTITA IVA STATE ---
  const [vatResult, setVatResult] = useState<VatResult | null>(null);

  const switchView = (view: AppView) => {
    const hash = view === 'partitaIva' ? '#vatNumber' : '#fiscalCode';
    window.location.hash = hash;
    setCurrentView(view);
  };

  // Handle Hash Routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#vatNumber') {
        setCurrentView('partitaIva');
      } else {
        setCurrentView('fiscalCode');
        if (!hash || hash !== '#fiscalCode') {
          window.history.replaceState(null, '', '#fiscalCode');
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load external data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [c, n, s] = await Promise.all([
          fetchCities(),
          fetchNames(),
          fetchSurnames()
        ]);
        setCities(c);
        setNamesList(n);
        setSurnamesList(s);
      } catch (err) {
        console.error("Failed to load list data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRandomize = (field: keyof FormData) => {
    if (field === 'nome' && namesList.length > 0) {
      const rand = namesList[Math.floor(Math.random() * namesList.length)];
      handleInputChange('nome', rand);
    } else if (field === 'cognome' && surnamesList.length > 0) {
      const rand = surnamesList[Math.floor(Math.random() * surnamesList.length)];
      handleInputChange('cognome', rand);
    } else if (field === 'dataNascita') {
      const start = new Date(1950, 0, 1);
      const end = new Date(2010, 11, 31);
      const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      handleInputChange('dataNascita', date.toISOString().split('T')[0]);
    } else if (field === 'comune' && cities.length > 0) {
      const rand = cities[Math.floor(Math.random() * cities.length)];
      handleInputChange('comune', rand.nome);
      setSearchTerm(rand.nome);
    }
  };

  const filteredCities = useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) return [];
    return cities.filter(c =>
      c.nome.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 8);
  }, [searchTerm, cities]);

  const handleGenerate = () => {
    const { nome, cognome, dataNascita, sesso, comune } = formData;
    if (!nome || !cognome || !dataNascita || !comune) {
      alert("Per favore, compila tutti i campi obbligatori.");
      return;
    }

    const city = cities.find(c => c.nome.toLowerCase() === comune.toLowerCase());
    if (!city) {
      alert("Comune non trovato nella lista ufficiale.");
      return;
    }

    const cf = calculateFiscalCode(cognome, nome, dataNascita, sesso, city.codice);

    setResult({
      codiceFiscale: cf,
      nome: nome.toUpperCase(),
      cognome: cognome.toUpperCase(),
      dataNascitaFormatted: new Date(dataNascita).toLocaleDateString('it-IT'),
      comuneFormatted: `${city.nome} (${city.provincia})`
    });
  };

  const handleGenerateVat = () => {
    const { pi, province } = generatePartitaIva();

    // Pick random business name components
    const randomDesc = descriptiveWords[Math.floor(Math.random() * descriptiveWords.length)];
    const randomType = businessTypes[Math.floor(Math.random() * businessTypes.length)];
    const randomTypeAcronym = businessTypesAcronym[Math.floor(Math.random() * businessTypesAcronym.length)];
    const businessName = `${randomDesc} ${randomType} ${randomTypeAcronym}`;

    setVatResult({
      partitaIva: pi,
      provincia: getProvinceName(province),
      tipo: parseInt(province) > 110 ? 'Ufficio Speciale / Non Residente' : 'Ufficio Provinciale Standard',
      businessName: businessName
    });
  };

  const handleReset = () => {
    setFormData({
      nome: '',
      cognome: '',
      dataNascita: '',
      sesso: 'M',
      comune: '',
    });
    setSearchTerm('');
    setResult(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#f5f7f8]">
      {/* Header */}
      <header className="w-full bg-white border-b border-slate-200 px-4 md:px-10 py-4 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#003366] p-2 rounded-lg text-white">
              <span className="material-symbols-outlined text-2xl block">account_balance</span>
            </div>
            <div>
              <h1 className="text-[#003366] text-xl font-bold leading-tight tracking-tight">Calcolo Codice Fiscale</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center py-8 px-4 md:py-12">
        <div className="max-w-3xl w-full space-y-8">

          <div className="flex p-1 bg-slate-200 rounded-xl max-w-sm mx-auto shadow-inner">
            <button
              onClick={() => switchView('fiscalCode')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold text-sm transition-all ${currentView === 'fiscalCode' ? 'bg-white text-[#003366] shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-lg">id_card</span>
              Codice Fiscale
            </button>
            <button
              onClick={() => switchView('partitaIva')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold text-sm transition-all ${currentView === 'partitaIva' ? 'bg-white text-[#003366] shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-lg">receipt_long</span>
              Partita IVA
            </button>
          </div>

          {/* Main Card */}
          {currentView === 'fiscalCode' ? (
            <div className="bg-white rounded-xl shadow-xl shadow-slate-200 overflow-hidden border border-slate-100">
              {/* Form Header Section */}
              <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-100">
                <h2 className="text-[#003366] text-lg font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined">edit_note</span>
                  Inserimento Dati Anagrafici
                </h2>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                {/* Name Section */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm font-bold text-[#003366]">
                      <span className="material-symbols-outlined text-lg">person</span>
                      Nome
                    </label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all placeholder:text-slate-400"
                      placeholder="Es. Mario"
                      type="text"
                      value={formData.nome}
                      onChange={(e) => handleInputChange('nome', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <button
                      onClick={() => handleRandomize('nome')}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#003366] font-semibold text-sm transition-colors group disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm group-hover:rotate-180 transition-transform duration-500">shuffle</span>
                      Genera Casuale
                    </button>
                  </div>
                </div>

                {/* Surname Section */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm font-bold text-[#003366]">
                      <span className="material-symbols-outlined text-lg">group</span>
                      Cognome
                    </label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all placeholder:text-slate-400"
                      placeholder="Es. Rossi"
                      type="text"
                      value={formData.cognome}
                      onChange={(e) => handleInputChange('cognome', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <button
                      onClick={() => handleRandomize('cognome')}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#003366] font-semibold text-sm transition-colors group disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm group-hover:rotate-180 transition-transform duration-500">shuffle</span>
                      Genera Casuale
                    </button>
                  </div>
                </div>

                {/* Gender and Birth Date */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-3 flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm font-bold text-[#003366]">
                      <span className="material-symbols-outlined text-lg">wc</span>
                      Sesso
                    </label>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button
                        onClick={() => handleInputChange('sesso', 'M')}
                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${formData.sesso === 'M' ? 'bg-white shadow-sm text-[#003366]' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        M
                      </button>
                      <button
                        onClick={() => handleInputChange('sesso', 'F')}
                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${formData.sesso === 'F' ? 'bg-white shadow-sm text-[#003366]' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        F
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-5 flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm font-bold text-[#003366]">
                      <span className="material-symbols-outlined text-lg">calendar_today</span>
                      Data di Nascita
                    </label>
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all"
                      type="date"
                      value={formData.dataNascita}
                      onChange={(e) => handleInputChange('dataNascita', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-4 self-end">
                    <button
                      onClick={() => handleRandomize('dataNascita')}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#003366] font-semibold text-sm transition-colors group"
                    >
                      <span className="material-symbols-outlined text-sm group-hover:rotate-180 transition-transform duration-500">shuffle</span>
                      Data Casuale
                    </button>
                  </div>
                </div>

                {/* Birth City Section */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-8 flex flex-col gap-2 relative">
                    <label className="flex items-center gap-2 text-sm font-bold text-[#003366]">
                      <span className="material-symbols-outlined text-lg">location_on</span>
                      Comune di Nascita
                    </label>
                    <div className="relative group">
                      <input
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all placeholder:text-slate-400 pr-10"
                        placeholder="Cerca comune o stato estero..."
                        type="text"
                        autoComplete="off"
                        value={searchTerm}
                        onFocus={() => setShowDropdown(true)}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setShowDropdown(true);
                        }}
                      />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    </div>
                    {showDropdown && filteredCities.length > 0 && (
                      <ul className="absolute z-[100] w-full top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                        {filteredCities.map((c, i) => (
                          <li
                            key={i}
                            className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
                            onClick={() => {
                              handleInputChange('comune', c.nome);
                              setSearchTerm(c.nome);
                              setShowDropdown(false);
                            }}
                          >
                            {c.nome} ({c.provincia})
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="md:col-span-4">
                    <button
                      onClick={() => handleRandomize('comune')}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#003366] font-semibold text-sm transition-colors group disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm group-hover:rotate-180 transition-transform duration-500">shuffle</span>
                      Genera Casuale
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-6 flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleGenerate}
                    className="flex-1 bg-[#003366] hover:bg-[#002b55] text-white font-bold py-4 px-6 rounded-lg shadow-lg shadow-[#003366]/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                  >
                    <span className="material-symbols-outlined">calculate</span>
                    Genera Codice Fiscale
                  </button>
                  <button
                    onClick={handleReset}
                    className="sm:w-32 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">restart_alt</span>
                    Reset
                  </button>
                </div>
              </div>

              {/* Result Section */}
              {result && (
                <div className="bg-blue-50/30 p-6 md:p-8 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Codice Fiscale Calcolato</p>
                        <div className="flex items-center gap-3">
                          <h3 className="text-2xl md:text-3xl font-bold monospace-code text-[#003366]">
                            {result.codiceFiscale}
                          </h3>
                          <button
                            onClick={() => copyToClipboard(result.codiceFiscale)}
                            className="p-2 rounded-full bg-white text-[#003366] shadow-sm hover:shadow-md transition-all border border-slate-100 active:scale-90"
                            title="Copia negli appunti"
                          >
                            <span className="material-symbols-outlined block">content_copy</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Summary Box */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-xl p-4 border border-slate-100 shadow-sm">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Nome</p>
                        <p className="text-sm font-semibold text-[#003366] truncate">{result.nome}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Cognome</p>
                        <p className="text-sm font-semibold text-[#003366] truncate">{result.cognome}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Nascita</p>
                        <p className="text-sm font-semibold text-[#003366] truncate">{result.dataNascitaFormatted}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Comune</p>
                        <p className="text-sm font-semibold text-[#003366] truncate">{result.comuneFormatted}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-xl shadow-slate-200 overflow-hidden border border-slate-100 animate-in fade-in duration-300">
              <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-100">
                <h2 className="text-[#003366] text-lg font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined">receipt_long</span>
                  Generatore Partita IVA
                </h2>
                <p className="text-slate-500 text-sm mt-1">Genera un numero di Partita IVA casuale formalmente corretto.</p>
              </div>

              <div className="p-6 md:p-8 space-y-8 flex flex-col items-center">
                <div className="text-center space-y-4 max-w-md">
                  <div className="bg-slate-50 p-8 rounded-full inline-block mb-2">
                    <span className="material-symbols-outlined text-6xl text-[#003366]/20">storefront</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#003366]">Generazione Casuale</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Verrà generato un numero di 11 cifre completo di codice provinciale e cifra di controllo Luhn secondo i parametri dell'Agenzia delle Entrate.
                  </p>
                </div>

                <button
                  onClick={handleGenerateVat}
                  className="w-full max-w-md bg-[#003366] hover:bg-[#002b55] text-white font-bold py-5 px-6 rounded-xl shadow-lg shadow-[#003366]/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined">autorenew</span>
                  Genera Nuova Partita IVA
                </button>
              </div>

              {vatResult && (
                <div className="bg-blue-50/30 p-6 md:p-8 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Ragione Sociale</p>
                        <h3 className="text-xl md:text-2xl font-bold text-[#003366] mb-4">
                          {vatResult.businessName}
                        </h3>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Partita IVA Calcolata</p>
                        <div className="flex items-center gap-3">
                          <h3 className="text-2xl md:text-3xl font-bold monospace-code text-[#003366]">
                            {vatResult.partitaIva}
                          </h3>
                          <button
                            onClick={() => copyToClipboard(vatResult.partitaIva)}
                            className="p-2 rounded-full bg-white text-[#003366] shadow-sm hover:shadow-md transition-all border border-slate-100 active:scale-90"
                          >
                            <span className="material-symbols-outlined block">content_copy</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="material-symbols-outlined text-[#003366]">map</span>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Provincia/Ufficio</p>
                          <p className="text-base font-semibold text-[#003366]">{vatResult.provincia}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="material-symbols-outlined text-[#003366]">info</span>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Tipologia</p>
                          <p className="text-base font-semibold text-[#003366]">{vatResult.tipo}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
