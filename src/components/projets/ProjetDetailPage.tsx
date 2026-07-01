import { ArrowLeft, Download, FileText, MapPin, DollarSign } from 'lucide-react';
import type { Projet } from '../../types';

interface Props {
  projet?: Projet;
  onBack: () => void;
}

export default function ProjetDetailPage({ projet, onBack }: Props) {
  if (!projet) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <p className="text-slate-500 font-medium">Aucun projet sélectionné</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Retour aux projets</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project header */}
          <div className="card p-6">
            <div className="mb-4">
              <span className="text-xs font-semibold text-primary-600 uppercase">Projet</span>
              <h1 className="text-3xl font-bold text-slate-900 mt-1">{projet.titre}</h1>
            </div>
            {projet.description && (
              <p className="text-slate-600 text-sm leading-relaxed">{projet.description}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-4 pt-4 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500 uppercase mb-1">Investisseur</p>
                <p className="font-medium text-slate-800">{projet.investisseur.nom}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase mb-1">Numéro Demande</p>
                <p className="font-mono font-semibold text-slate-800">{projet.numeroDemande}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase mb-1">Statut</p>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  projet.statut === 'ACTIF'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {projet.statut}
                </span>
              </div>
            </div>
          </div>

          {/* Financial info */}
          <div className="card p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Informations Financières</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Montant d'Investissement</p>
                  <p className="text-lg font-semibold text-slate-800 font-mono">
                    {projet.montantInvestissement.toLocaleString('fr-DZ')} {projet.devise}
                  </p>
                </div>
              </div>
            </div>

            {projet.financements.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-3">Sources de Financement</p>
                <div className="space-y-2">
                  {projet.financements.map((fin, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium text-slate-700">{fin.type}</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-800">{fin.taux}%</p>
                        {fin.montant && (
                          <p className="text-xs text-slate-500 font-mono">
                            {fin.montant.toLocaleString('fr-DZ')} DZD
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Communes */}
          <div className="card p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Communes Attribuées</h3>
            <div className="space-y-3">
              {projet.projetCommunes.map((pc, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{pc.commune.nom}</p>
                    <p className="text-xs text-slate-500">
                      {pc.commune.daira?.nom} • {pc.commune.daira?.wilaya?.nom}
                    </p>
                  </div>
                  <p className="font-mono font-semibold text-slate-800">
                    {pc.superficieAttribuee.toLocaleString('fr-DZ')} ha
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Produits stratégiques */}
          <div className="card p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Produits Stratégiques</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {projet.produitsStratégiques.map(prod => (
                <div key={prod.id} className="flex items-center gap-2 p-3 bg-primary-50 rounded-lg border border-primary-200">
                  <div className="w-2 h-2 rounded-full bg-primary-600" />
                  <span className="font-medium text-primary-900 text-sm">{prod.nom}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents */}
          {projet.documents.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-slate-800 mb-4">Documents</h3>
              <div className="space-y-2">
                {projet.documents.map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{doc.nom}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(doc.dateUpload).toLocaleDateString('fr-DZ')}
                        </p>
                      </div>
                    </div>
                    <button className="p-2 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Summary */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-4 text-sm">Résumé</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500 mb-1">Superficie Totale</p>
                <p className="text-2xl font-bold text-slate-800 font-mono">
                  {projet.superficieTotaleAttribuee.toLocaleString('fr-DZ')}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">hectares</p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs text-slate-500 mb-1">Communes Impliquées</p>
                <p className="text-2xl font-bold text-slate-800">
                  {projet.projetCommunes.length}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs text-slate-500 mb-1">Produits Stratégiques</p>
                <p className="text-2xl font-bold text-slate-800">
                  {projet.produitsStratégiques.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
