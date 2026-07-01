import { useState, useEffect } from 'react';
import { FolderOpen, Eye, TrendingUp, MapPin, DollarSign, RefreshCw, Download } from 'lucide-react';
import type { Projet } from '../../types';
import { getProjets } from '../../lib/api';

interface Props {
  onView: (proj: Projet) => void;
}

export default function ProjetListPage({ onView }: Props) {
  const [projets, setProjets] = useState<Projet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getProjets().catch(() => []);
        setProjets(Array.isArray(data) ? data : []);
      } catch {
        setProjets([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = projets.filter(p =>
    !search || p.titre.toLowerCase().includes(search.toLowerCase()) ||
    p.investisseur.nom.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    {
      label: 'Projets Actifs',
      value: projets.filter(p => p.statut === 'ACTIF').length,
      icon: FolderOpen,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Montant Total (DZD)',
      value: projets.reduce((s, p) => s + p.montantInvestissement, 0).toLocaleString('fr-DZ', { maximumFractionDigits: 0 }),
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Superficie Attribuée (ha)',
      value: projets.reduce((s, p) => s + p.superficieTotaleAttribuee, 0).toLocaleString('fr-DZ'),
      icon: MapPin,
      color: 'bg-violet-50 text-violet-600'
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="card p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl ${stat.color} flex items-center justify-center shrink-0`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-slate-100">
          <div className="relative flex-1 min-w-[200px]">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un projet…"
              className="form-input py-2"
            />
          </div>

          <div className="flex gap-2 ml-auto">
            <button className="btn-ghost py-2">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button className="btn-ghost py-2">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="pl-5">Titre</th>
                <th>Investisseur</th>
                <th className="text-right">Montant Inv. (DZD)</th>
                <th className="text-right">Superficie (ha)</th>
                <th>Produits</th>
                <th>Statut</th>
                <th className="pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-8 text-center">Chargement...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    Aucun projet trouvé
                  </td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="pl-5">
                      <p className="font-medium text-slate-800 max-w-xs truncate">{p.titre}</p>
                    </td>
                    <td className="text-slate-600 text-sm">{p.investisseur.nom}</td>
                    <td className="text-right font-mono text-slate-700 text-sm">
                      {p.montantInvestissement.toLocaleString('fr-DZ', { maximumFractionDigits: 0 })}
                    </td>
                    <td className="text-right font-mono text-slate-700 font-semibold">
                      {p.superficieTotaleAttribuee.toLocaleString('fr-DZ')}
                    </td>
                    <td>
                      <div className="flex gap-1 flex-wrap max-w-xs">
                        {p.produitsStratégiques.slice(0, 2).map(prod => (
                          <span key={prod.id} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                            {prod.nom}
                          </span>
                        ))}
                        {p.produitsStratégiques.length > 2 && (
                          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                            +{p.produitsStratégiques.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        p.statut === 'ACTIF'
                          ? 'bg-green-100 text-green-700'
                          : p.statut === 'SUSPENDU'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {p.statut}
                      </span>
                    </td>
                    <td className="pr-5">
                      <button
                        onClick={() => onView(p)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
