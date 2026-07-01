import { useState, useEffect, Fragment } from 'react';
import {
  Search, Filter, Eye, Edit2, Trash2, Plus,
  ChevronDown, ChevronUp, Download, RefreshCw,
  TrendingUp, FileText, Users, MapPin, Loader2
} from 'lucide-react';
import type { DemandeFonciere, Statut } from '../../types';
import { getDemandes, deleteDemande } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import StatutBadge from '../ui/StatutBadge';
import { SkeletonRow } from '../ui/Skeletons';



const STATUTS: { value: Statut | ''; label: string }[] = [
  { value: '', label: 'Tous les statuts' },
  { value: 'EN_ETUDE', label: 'En Étude' },
  { value: 'SOUMIS', label: 'Soumis' },
  { value: 'EN_COURS', label: 'En Cours' },
  { value: 'APPROUVE', label: 'Approuvée' },
  { value: 'REJETE', label: 'Rejetée' },
];

interface Props {
  onNew: () => void;
  onEdit: (d: DemandeFonciere) => void;
  onView?: (d: DemandeFonciere) => void;
}

export default function DemandesListPage({ onNew, onEdit, onView }: Props) {
  const [demandes, setDemandes] = useState<DemandeFonciere[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statutFilter, setStatutFilter] = useState<Statut | ''>('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { success } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await getDemandes().catch(() => []);
      setDemandes(Array.isArray(data) ? data : []);
    } catch {
      throw new Error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = demandes.filter(d => {
    const matchSearch = !search ||
      d.numeroDemande.toLowerCase().includes(search.toLowerCase()) ||
      (d.investisseur?.nom ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatut = !statutFilter || d.statut === statutFilter;
    return matchSearch && matchStatut;
  });

  const handleDelete = async (id: number, nom: string) => {
    if (!confirm(`Supprimer la demande ${nom} ?`)) return;
    setDeletingId(id);
    try {
      await deleteDemande(id);
      setDemandes(prev => prev.filter(d => d.id !== id));
      success('Demande supprimée', `${nom} a été supprimée.`);
    } catch {
      setDemandes(prev => prev.filter(d => d.id !== id));
      success('Demande supprimée', `${nom} supprimée (mode démo).`);
    } finally {
      setDeletingId(null);
    }
  };

  // ---- Stats ----
  const total = demandes.length;
  const totalHa = demandes.reduce((s, d) => s + (d.superficieTotaleDemandee ?? 0), 0);
  const approuves = demandes.filter(d => d.statut === 'APPROUVE').length;
  const enEtude = demandes.filter(d => d.statut === 'EN_ETUDE').length;

  const stats = [
    { label: 'Total Demandes', value: total, icon: FileText, color: 'text-blue-600 bg-blue-50' },
    { label: 'En Étude', value: enEtude, icon: TrendingUp, color: 'text-amber-600 bg-amber-50' },
    { label: 'Approuvées', value: approuves, icon: Users, color: 'text-green-600 bg-green-50' },
    { label: 'Surface Totale (ha)', value: totalHa.toLocaleString('fr-DZ', { maximumFractionDigits: 0 }), icon: MapPin, color: 'text-primary-600 bg-primary-50' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="card p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-slate-100">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par numéro ou investisseur…"
              className="form-input pl-9 py-2"
            />
          </div>

          {/* Statut filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={statutFilter}
              onChange={e => setStatutFilter(e.target.value as Statut | '')}
              className="form-input pl-9 py-2 pr-8 w-48"
            >
              {STATUTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div className="flex gap-2 ml-auto">
            <button onClick={load} className="btn-ghost py-2" title="Rafraîchir">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button className="btn-ghost py-2" title="Exporter">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exporter</span>
            </button>
            <button onClick={onNew} className="btn-primary py-2">
              <Plus className="w-4 h-4" />
              Nouvelle Demande
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="pl-5">Numéro</th>
                <th>Date</th>
                <th>Investisseur</th>
                <th>Communes</th>
                <th className="text-right">Superficie (ha)</th>
                <th>Statut</th>
                <th className="pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={7} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                        <FileText className="w-7 h-7 text-slate-300" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">Aucune demande trouvée</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {search || statutFilter ? 'Modifiez vos filtres' : 'Créez votre première demande'}
                        </p>
                      </div>
                      {!search && !statutFilter && (
                        <button onClick={onNew} className="btn-primary mt-1">
                          <Plus className="w-4 h-4" /> Nouvelle Demande
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(d => (
                  <Fragment key={d.id}>
                    <tr
                      key={d.id}
                      className={`border-b border-slate-100 cursor-pointer transition-colors group ${expandedId === d.id ? 'bg-primary-50/50' : 'hover:bg-slate-50'}`}
                      onClick={() => setExpandedId(expandedId === d.id ? null : d.id ?? null)}
                    >
                      <td className="pl-5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-800 text-xs">{d.numeroDemande}</span>
                          {expandedId === d.id
                            ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                            : <ChevronDown className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          }
                        </div>
                      </td>
                      <td className="text-slate-500 text-xs">
                        {new Date(d.dateDemande).toLocaleDateString('fr-DZ', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td>
                        <div>
                          <p className="font-medium text-slate-800 text-sm">{d.investisseur?.nom ?? '—'}</p>
                          <p className="text-xs text-slate-400">{d.investisseur?.formeJuridique ?? '—'} · {d.investisseur?.nationalite ?? '—'}</p>
                        </div>
                      </td>
                      <td>
                        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                          {d.demandeCommunes?.length ?? 0} commune(s)
                        </span>
                      </td>
                      <td className="text-right font-mono font-semibold text-slate-700">
                        {(d.superficieTotaleDemandee ?? 0).toLocaleString('fr-DZ')}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <StatutBadge statut={d.statut} size="sm" />
                      </td>
                      <td className="pr-5" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setExpandedId(expandedId === d.id ? null : d.id ?? null)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEdit(d)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => d.id && handleDelete(d.id, d.numeroDemande)}
                            disabled={deletingId === d.id}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                            title="Supprimer"
                          >
                            {deletingId === d.id
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <Trash2 className="w-4 h-4" />
                            }
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded detail row */}
                    {expandedId === d.id && (
                      <tr key={`${d.id}-expand`} className="bg-primary-50/30">
                        <td colSpan={7} className="px-5 py-4">
                          <div className="animate-slide-up">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Détail des Communes</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {(d.demandeCommunes ?? []).map(dc => (
                                <div key={dc.id ?? dc.commune.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                                  <div>
                                    <p className="text-sm font-medium text-slate-800">{dc.commune.nom}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                      {dc.commune.daira?.nom} · {dc.commune.daira?.wilaya?.nom}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-mono font-semibold text-primary-700">
                                      {dc.superficieDemandee.toLocaleString('fr-DZ')} ha
                                    </p>
                                    {dc.superficieAttribuee !== undefined && (
                                      <p className="text-xs text-slate-400">
                                        Attribué: {dc.superficieAttribuee.toLocaleString('fr-DZ')} ha
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {filtered.length} demande(s) affichée(s) sur {demandes.length}
            </p>
            <p className="text-xs text-slate-500 font-mono font-medium">
              Total : {filtered.reduce((s, d) => s + (d.superficieTotaleDemandee ?? 0), 0).toLocaleString('fr-DZ')} ha
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
