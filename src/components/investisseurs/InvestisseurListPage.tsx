import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Eye, Trash2, RefreshCw, Download, Building2, Users, Briefcase, Globe, User } from 'lucide-react';
import type { Investisseur } from '../../types';
import { getInvestisseurs, deleteInvestisseur } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';

interface Props {
  refreshKey?: number;
  onNew: () => void;
  onEdit: (inv: Investisseur) => void;
  onView: (inv: Investisseur) => void;
}

export default function InvestisseurListPage({ refreshKey = 0, onNew, onEdit, onView }: Props) {
  const [investisseurs, setInvestisseurs] = useState<Investisseur[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { success } = useToast();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getInvestisseurs().catch(() => []);
        setInvestisseurs(Array.isArray(data) ? data : []);
      } catch {
        setInvestisseurs([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [refreshKey]);

  const filtered = investisseurs.filter(inv =>
    !search || inv.nom.toLowerCase().includes(search.toLowerCase()) ||
    inv.nom?.toLowerCase().includes(search.toLowerCase()) ||
    inv.type.toLowerCase().includes(search.toLowerCase()) ||
    inv.formeJuridique?.toLowerCase().includes(search.toLowerCase()) ||
    inv.nationalite?.toLowerCase().includes(search.toLowerCase()) ||
    inv.secteursActivite?.some(s => s.nom.toLowerCase().includes(search.toLowerCase())) ||
    inv.email?.toLowerCase().includes(search.toLowerCase()) ||
    inv.telephone?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await deleteInvestisseur(id);
      setInvestisseurs(prev => prev.filter(i => i.id !== id));
      success('Supprimé', 'Investisseur supprimé avec succès');
    } catch (err) {
      console.log(investisseurs);
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{investisseurs.length}</p>
            <p className="text-xs text-slate-500 mt-0.5">Total Investisseurs</p>
          </div>
        </div>

        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">
              {investisseurs.filter(i => i.type === 'Physique').length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Investisseurs Physiques</p>
          </div>
        </div>

        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">
              {investisseurs.filter(i => i.type === 'Moral').length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Investisseurs Moraux</p>
          </div>
        </div>

        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">
              {investisseurs.filter(i => i.nationalite != 'Algérienne').length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Investisseurs Étrangers</p>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-slate-100">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un investisseur…"
              className="form-input pl-9 py-2"
            />
          </div>

          <div className="flex gap-2 ml-auto">
            <button onClick={() => window.location.reload()} className="btn-ghost py-2">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button className="btn-ghost py-2">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={onNew} className="btn-primary py-2">
              <Plus className="w-4 h-4" />
              Nouvel Investisseur
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="pl-5">Nom</th>
                <th>Type</th>
                <th>Forme Juridique</th>
                <th>Nationalité</th>
                <th>Secteur</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Demandes</th>
                <th className="pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">Chargement...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Users className="w-12 h-12 text-slate-200" />
                      <p className="text-sm font-medium text-slate-500">Aucun investisseur trouvé</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(inv => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                    <td className="pl-5">
                      <p className="font-medium text-slate-800">{inv.nom}</p>
                    </td>
                    <td>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        inv.type === 'Moral'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {inv.type}
                      </span>
                    </td>
                    <td className="text-slate-600 text-sm">{inv.formeJuridique}</td>
                    <td className="text-slate-600 text-sm">{inv.nationalite}</td>
                    <td>
                      {inv.secteursActivite && inv.secteursActivite.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {inv.secteursActivite.slice(0, 2).map((s, i) => (
                            <span key={s.id || i} className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              {s.nom}
                            </span>
                          ))}
                          {inv.secteursActivite.length > 2 && (
                            <span className="text-xs text-slate-500 font-medium">+{inv.secteursActivite.length - 2}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="text-slate-600 text-sm">{inv.email ?? '—'}</td>
                    <td className="text-slate-600 text-sm">{inv.telephone ?? '—'}</td>
                    <td className="text-center font-mono font-semibold text-slate-700">
                      {inv.nombreDemandes ?? 0}
                    </td>
                    <td className="pr-5" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onView(inv)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                          title="Voir"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(inv)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
