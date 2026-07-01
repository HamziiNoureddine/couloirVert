import {
  TrendingUp, FileText, Users, MapPin, BarChart3,
  ArrowUpRight, Calendar, Activity, ChevronRight, Leaf
} from 'lucide-react';
import { getDemandes } from '../../lib/api';
import { useEffect, useState } from 'react';
import StatutBadge from '../ui/StatutBadge';

export default function DashboardPage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [demandes, setDemandes] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getDemandes().catch(() => []);
        if (mounted) setDemandes(Array.isArray(data) ? data : []);
      } catch {
        if (mounted) setDemandes([]);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const total = demandes.length;
  const approuves = demandes.filter(d => d.statut === 'APPROUVE').length;
  const enEtude = demandes.filter(d => d.statut === 'EN_ETUDE').length;
  const totalHa = demandes.reduce((s, d) => s + (d.superficieTotaleDemandee ?? 0), 0);

  const kpis = [
    {
      label: 'Demandes Totales',
      value: total,
      change: '+12%',
      positive: true,
      icon: FileText,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
    },
    {
      label: 'En Étude',
      value: enEtude,
      change: '+2 ce mois',
      positive: true,
      icon: Activity,
      color: 'from-amber-500 to-amber-600',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
    {
      label: 'Approuvées',
      value: approuves,
      change: `${Math.round((approuves / total) * 100)}% taux`,
      positive: true,
      icon: TrendingUp,
      color: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
    {
      label: 'Surface Totale (ha)',
      value: totalHa.toLocaleString('fr-DZ'),
      change: 'Demandée',
      positive: true,
      icon: MapPin,
      color: 'from-primary-500 to-forest-600',
      bg: 'bg-primary-50',
      text: 'text-primary-600',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-700 via-primary-600 to-forest-600 rounded-2xl p-6 text-white">
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-primary-200 text-sm font-medium">Bienvenue,</p>
              <h2 className="text-2xl font-bold mt-0.5">Agent Foncier</h2>
              <p className="text-primary-100 text-sm mt-1">
                {new Date().toLocaleDateString('fr-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button
                onClick={() => onNavigate('nouvelle-demande')}
                className="flex items-center gap-2 bg-white text-primary-700 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary-50 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4" />
                Nouvelle Demande
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
        {/* Decorative */}
        <div className="absolute right-0 top-0 h-full w-48 opacity-10">
          <Leaf className="w-full h-full" />
        </div>
        <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-white/5" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="card p-5 group hover:shadow-card-hover transition-all duration-200">
            <div className="flex items-start justify-between">
              <div className={`w-11 h-11 rounded-xl ${kpi.bg} flex items-center justify-center shrink-0`}>
                <kpi.icon className={`w-5 h-5 ${kpi.text}`} />
              </div>
              <span className={`text-xs font-medium ${kpi.positive ? 'text-emerald-600' : 'text-red-500'} bg-${kpi.positive ? 'emerald' : 'red'}-50 px-2 py-0.5 rounded-full`}>
                {kpi.change}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent demandes + Quick actions */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent demandes */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800 text-sm">Demandes Récentes</h3>
            </div>
            <button
              onClick={() => onNavigate('demandes')}
              className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1 transition-colors"
            >
              Voir tout <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {demandes.map(d => (
              <div key={d.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-slate-400" />
                </div>
                  <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono font-semibold text-slate-800">{d.numeroDemande}</p>
                  <p className="text-xs text-slate-500 truncate">{d.investisseur?.nom ?? '—'} — {d.demandeCommunes?.length ?? 0} commune(s)</p>
                </div>
                <div className="text-right shrink-0">
                  <StatutBadge statut={d.statut} size="sm" />
                  <p className="text-xs text-slate-400 mt-1">{(d.superficieTotaleDemandee ?? 0).toLocaleString('fr-DZ')} ha</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          {/* Actions card */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 text-sm mb-4">Actions Rapides</h3>
            <div className="space-y-2">
              {[
                { label: 'Nouvelle Demande', icon: FileText, id: 'nouvelle-demande', color: 'text-primary-600 bg-primary-50' },
                { label: 'Liste des Demandes', icon: BarChart3, id: 'demandes', color: 'text-blue-600 bg-blue-50' },
                { label: 'Investisseurs', icon: Users, id: 'investisseurs', color: 'text-violet-600 bg-violet-50' },
                { label: 'Communes', icon: MapPin, id: 'communes', color: 'text-emerald-600 bg-emerald-50' },
              ].map(a => (
                <button
                  key={a.id}
                  onClick={() => onNavigate(a.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${a.color}`}>
                    <a.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{a.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 ml-auto group-hover:text-slate-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* Calendar hint */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800 text-sm">Aujourd'hui</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Aucune échéance prévue. Tous les dossiers sont à jour.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-xs text-green-600 font-medium">Système opérationnel</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
