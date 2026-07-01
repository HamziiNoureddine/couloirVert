import { useState } from 'react';
import { ArrowLeft, Edit2, CheckCircle2, XCircle, Download, FileText, MapPin, Building2, Calendar } from 'lucide-react';
import type { DemandeFonciere } from '../../types';
import StatutBadge from '../ui/StatutBadge';
import { useToast } from '../../contexts/ToastContext';

interface Props {
  demande?: DemandeFonciere;
  onBack: () => void;
  onEdit: (d: DemandeFonciere) => void;
}

export default function DemandeDetailPage({ demande, onBack, onEdit }: Props) {
  const [loading, setLoading] = useState(false);
  const { success } = useToast();

  if (!demande) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <FileText className="w-12 h-12 text-slate-300 mb-4" />
        <p className="text-slate-500 font-medium">Aucune demande sélectionnée</p>
      </div>
    );
  }

  const handleApprove = async () => {
    setLoading(true);
    try {
      // API call would go here
      setTimeout(() => {
        success('Demande approuvée', `${demande.numeroDemande} a été acceptée.`);
        setLoading(false);
      }, 800);
    } catch {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      // API call would go here
      setTimeout(() => {
        success('Demande rejetée', `${demande.numeroDemande} a été rejetée.`);
        setLoading(false);
      }, 800);
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Retour aux demandes</span>
        </button>
      </div>

      {/* Main cards */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column - Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Information */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Demande Foncière</p>
                <h2 className="text-2xl font-bold text-slate-900 mt-1 font-mono">{demande.numeroDemande}</h2>
              </div>
              <StatutBadge statut={demande.statut} size="lg" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Date */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Date de Demande</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {new Date(demande.dateDemande).toLocaleDateString('fr-DZ', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>

              {/* Investor */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-violet-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Investisseur</p>
                  <p className="text-sm font-semibold text-slate-800">{demande.investisseur.nom}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{demande.investisseur.formeJuridique}</p>
                </div>
              </div>

              {/* Total requested area */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Superficie Demandée</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {(demande.superficieTotaleDemandee ?? 0).toLocaleString('fr-DZ')} ha
                  </p>
                </div>
              </div>

              {/* Total attributed area */}
              {demande.superficieTotaleAttribuee !== undefined && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Superficie Attribuée</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {demande.superficieTotaleAttribuee.toLocaleString('fr-DZ')} ha
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Communes Section */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">Communes Demandées</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {demande.demandeCommunes.map((dc, i) => (
                <div key={i} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-slate-800">{dc.commune.nom}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {dc.commune.daira?.nom} • {dc.commune.daira?.wilaya?.nom}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-slate-800">
                        {dc.superficieDemandee.toLocaleString('fr-DZ')} ha
                      </p>
                      {dc.superficieAttribuee !== undefined && (
                        <p className="text-xs text-slate-500 mt-1">
                          Attribué: {dc.superficieAttribuee.toLocaleString('fr-DZ')} ha
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column - Actions */}
        <div className="space-y-4">
          {/* Rejection reason (if rejected) */}
          {demande.statut === 'REJETE' && demande.motifRejet && (
            <div className="card p-4 bg-red-50 border border-red-200">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-red-800 uppercase">Motif du Rejet</p>
                  <p className="text-sm text-red-700 mt-2">{demande.motifRejet}</p>
                </div>
              </div>
            </div>
          )}

          {/* Processing date */}
          {demande.dateTraitement && (
            <div className="card p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Date de Traitement</p>
              <p className="text-sm font-medium text-slate-800">
                {new Date(demande.dateTraitement).toLocaleDateString('fr-DZ', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => onEdit(demande)}
                className="w-full btn-secondary text-sm"
              >
                <Edit2 className="w-4 h-4" />
                Modifier
              </button>

              {demande.statut === 'EN_ETUDE' && (
                <>
                  <button
                    onClick={handleApprove}
                    disabled={loading}
                    className="w-full btn-success text-sm"
                  >
                    {loading ? '...' : <><CheckCircle2 className="w-4 h-4" /> Accepter</>}
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={loading}
                    className="w-full btn-danger text-sm"
                  >
                    {loading ? '...' : <><XCircle className="w-4 h-4" /> Refuser</>}
                  </button>
                </>
              )}

              <button className="w-full btn-ghost text-sm">
                <Download className="w-4 h-4" />
                Télécharger PDF
              </button>
            </div>
          </div>

          {/* Info box */}
          <div className="card p-4 bg-blue-50 border border-blue-200">
            <p className="text-xs text-blue-700 leading-relaxed">
              Cette demande a été créée le {new Date(demande.dateDemande).toLocaleDateString('fr-DZ')}.
              {demande.statut === 'APPROUVE' && ' Un projet a été généré automatiquement.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
