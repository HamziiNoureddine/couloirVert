import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Loader2, Globe, MapPin, Navigation } from 'lucide-react';
import type { Wilaya, Daira, Commune } from '../../types';
import { getWilayas, getDairas, getCommunes } from '../../lib/api';

type Tab = 'wilayas' | 'dairas' | 'communes';

export default function GeographyPage() {
  const [tab, setTab] = useState<Tab>('wilayas');
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [dairas, setDairas] = useState<Daira[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [w, d, c] = await Promise.all([
          getWilayas().catch(() => []),
          getDairas(0).catch(() => []),
          getCommunes().catch(() => []),
        ]);
        setWilayas(Array.isArray(w) ? w : []);
        setDairas(Array.isArray(d) ? d : []);
        setCommunes(Array.isArray(c) ? c : []);
      } catch {
        setWilayas([]);
        setDairas([]);
        setCommunes([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-slate-200">
          {[
            { id: 'wilayas' as Tab, label: 'Wilayas', icon: Globe, count: wilayas.length },
            { id: 'dairas' as Tab, label: 'Dairas', icon: Navigation, count: dairas.length },
            { id: 'communes' as Tab, label: 'Communes', icon: MapPin, count: communes.length },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 px-5 py-4 font-medium text-sm flex items-center gap-2 justify-center border-b-2 transition-all ${
                tab === t.id
                  ? 'text-primary-600 border-primary-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              <t.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.label}</span>
              <span className="ml-1 text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'wilayas' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">Gestion des Wilayas</h3>
                <button className="btn-primary text-sm">
                  <Plus className="w-4 h-4" />
                  Ajouter Wilaya
                </button>
              </div>
              <div className="grid gap-2">
                {wilayas.map(w => (
                  <div key={w.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div>
                      <p className="font-mono font-semibold text-slate-800">{w.code}</p>
                      <p className="text-sm text-slate-600 mt-1">{w.nom}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'dairas' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">Gestion des Dairas</h3>
                <button className="btn-primary text-sm">
                  <Plus className="w-4 h-4" />
                  Ajouter Daira
                </button>
              </div>
              <div className="grid gap-2">
                {dairas.map(d => (
                  <div key={d.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div>
                      <p className="font-semibold text-slate-800">{d.nom}</p>
                      <p className="text-xs text-slate-500 mt-1">{d.wilaya?.nom}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'communes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">Gestion des Communes</h3>
                <button className="btn-primary text-sm">
                  <Plus className="w-4 h-4" />
                  Ajouter Commune
                </button>
              </div>
              <div className="grid gap-2">
                {communes.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div>
                      <p className="font-semibold text-slate-800">{c.nom}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {c.daira?.nom} • {c.daira?.wilaya?.nom}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
