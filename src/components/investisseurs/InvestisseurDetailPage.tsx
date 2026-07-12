import { ArrowLeft, Edit2, BarChart3, FileText, Mail, Phone, MapPin, Trash2, Landmark, Calendar, Users, Globe, Briefcase, Building2, User } from 'lucide-react';
import type { Investisseur, Actionnaire } from '../../types';
import { deleteInvestisseur, getDemandes } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { useState, useEffect } from 'react';

const FORME_EXISTENCE_LABELS: Record<string, string> = {
  'SUCCURSALE': 'Succursale',
  'BUREAU_LIAISON': 'Bureau de liaison',
  'FILIALE': 'Filiale',
  'AUTRE': 'Autre',
};

interface Props {
  investisseur?: Investisseur;
  onBack: () => void;
  onEdit: (inv: Investisseur) => void;
  onDeleted?: () => void;
}

export default function InvestisseurDetailPage({ investisseur, onBack, onEdit, onDeleted }: Props) {
  const { success, error: showError } = useToast();
  const [deleting, setDeleting] = useState(false);
  const [demandesInvestisseur, setDemandesInvestisseur] = useState<any[]>([]);
  
  if (!investisseur) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <p className="text-slate-500 font-medium">Aucun investisseur sélectionné</p>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${investisseur.nom} ?`)) return;
    
    setDeleting(true);
    try {
      await deleteInvestisseur(investisseur.id);
      success('Suppression', `${investisseur.nom} a été supprimé.`);
      onDeleted?.();
      onBack();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Erreur lors de la suppression';
      showError('Erreur', errMsg);
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getDemandes().catch(() => []);
        if (!mounted) return;
        const arr = Array.isArray(data) ? data : [];
        setDemandesInvestisseur(arr.filter(d => d.investisseur?.id === investisseur.id));
      } catch {
        if (mounted) setDemandesInvestisseur([]);
      }
    };
    if (investisseur) load();
    return () => { mounted = false; };
  }, [investisseur]);

  const superficieTotal = demandesInvestisseur.reduce((s, d) => s + (d.superficieTotaleDemandee ?? 0), 0);

  const isMoral = investisseur.type === 'Moral';

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors py-2 px-3 hover:bg-slate-50 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-semibold">Retour à la liste</span>
        </button>
        <div className="flex gap-3">
           <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 text-red-500 hover:text-red-700 font-semibold text-sm px-4 py-2"
          >
            <Trash2 className="w-4 h-4" />
            Supprimer
          </button>
          <button
            onClick={() => onEdit(investisseur)}
            className="btn-primary py-2 shadow-lg shadow-emerald-100"
          >
            <Edit2 className="w-4 h-4" />
            Modifier le profil
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Identity Card */}
          <div className="card overflow-hidden">
            <div className={`h-2 ${isMoral ? 'bg-blue-600' : 'bg-emerald-600'}`} />
            <div className="p-8">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isMoral ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {investisseur.type === 'Moral' ? 'Personne Morale' : 'Personne Physique'}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" /> {investisseur.nationalite}
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">{investisseur.nom}</h2>
                  {isMoral && (
                    <p className="text-lg font-bold text-blue-600 mt-1">{investisseur.formeJuridique}</p>
                  )}
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isMoral ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {isMoral ? <Building2 className="w-8 h-8" /> : <User className="w-8 h-8" />}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-y-6 gap-x-8 border-t border-slate-100 pt-8">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3 h-3 text-slate-300" /> Secteur(s) d'activité
                  </p>
                  {investisseur.secteursActivite && investisseur.secteursActivite.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {investisseur.secteursActivite.map(s => (
                        <span key={s.id} className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                          {s.nom}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-bold text-slate-800">Non spécifié</p>
                  )}
                </div>
                
                {isMoral && investisseur.capitalSocial != null && (
                   <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Landmark className="w-3 h-3 text-slate-300" /> Capital Social
                    </p>
                    <p className="font-bold text-blue-700">{investisseur.capitalSocial?.toLocaleString()} DA</p>
                  </div>
                )}

                {isMoral && investisseur.dateCreation && (
                   <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-300" /> Date de création
                    </p>
                    <p className="font-bold text-slate-800">{new Date(investisseur.dateCreation).toLocaleDateString()}</p>
                  </div>
                )}

                {isMoral && investisseur.formeExistenceAlgerie && (
                   <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Building2 className="w-3 h-3 text-slate-300" /> Forme d'existence
                    </p>
                    <p className="font-bold text-slate-800">{FORME_EXISTENCE_LABELS[investisseur.formeExistenceAlgerie] || investisseur.formeExistenceAlgerie}</p>
                  </div>
                )}

                {!isMoral && investisseur.date_naissance && (
                   <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-300" /> Date de Naissance
                    </p>
                    <p className="font-bold text-slate-800">{new Date(investisseur.date_naissance).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Information Card */}
          {investisseur.autre_info && (
            <div className="card p-6">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-slate-600" /> Informations supplémentaires
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{investisseur.autre_info}</p>
            </div>
          )}

          {/* Actionnaires (If Moral) */}
          {isMoral && investisseur.actionnaires && investisseur.actionnaires.length > 0 && (
            <div className="card overflow-hidden">
               <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-sm italic">Actionnariat</h3>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="px-6 py-3 border-b border-slate-100">Nom & Prénom</th>
                      <th className="px-6 py-3 border-b border-slate-100">Nationalité</th>
                      <th className="px-6 py-3 border-b border-slate-100 text-right">Participation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {investisseur.actionnaires.map((acc: Actionnaire) => (
                      <tr key={acc.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-800">{acc.nom} {acc.prenom}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{acc.nationalite}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-block py-1 px-2.5 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs border border-blue-100">
                            {acc.pourcentageParticipation}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Contact Info Card */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-emerald-600" /> Coordonnées de contact
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="sm:col-span-2 lg:col-span-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3" /> Adresse physique
                </p>
                <p className="font-semibold text-slate-800 text-sm leading-relaxed">{investisseur.adresse || '—'}</p>
              </div>
              
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <Mail className="w-3 h-3" /> Email
                </p>
                {investisseur.email ? (
                  <a href={`mailto:${investisseur.email}`} className="font-bold text-emerald-600 hover:underline">{investisseur.email}</a>
                ) : <p className="text-slate-400">—</p>}
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <Phone className="w-3 h-3" /> Téléphone
                </p>
                {investisseur.telephone ? (
                  <a href={`tel:${investisseur.telephone}`} className="font-bold text-emerald-600 hover:underline">{investisseur.telephone}</a>
                ) : <p className="text-slate-400">—</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          <div className="card p-6 flex items-center gap-4 border-l-4 border-blue-500">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900 leading-none">{demandesInvestisseur.length}</p>
              <p className="text-xs font-bold text-slate-400 uppercase mt-1">Dossiers déposés</p>
            </div>
          </div>

          <div className="card p-6 flex items-center gap-4 border-l-4 border-emerald-500">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
              <BarChart3 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 leading-none">
                {superficieTotal.toLocaleString('fr-DZ')} <span className="text-sm font-bold text-slate-400">ha</span>
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase mt-1">Superficie totale</p>
            </div>
          </div>

          {/* Activity status (simple visualization) */}
          <div className="card p-6">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Statut d'Activité</h4>
            <div className="flex items-center gap-3 mb-2">
               <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-sm font-bold text-slate-700">Actif dans le système</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dernière mise à jour effectuée le {new Date().toLocaleDateString()}.
            </p>
          </div>
        </div>
      </div>

      {/* Demandes history */}
      {demandesInvestisseur.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 tracking-tight">Historique des Demandes Foncières</h3>
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-bold">
              {demandesInvestisseur.length} opérations
            </span>
          </div>
          <div className="p-0">
            <table className="w-full text-left border-collapse">
               <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="px-6 py-3">Numéro</th>
                  <th className="px-6 py-3">Date de dépôt</th>
                  <th className="px-6 py-3">Communes</th>
                  <th className="px-6 py-3 text-right">Superficie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {demandesInvestisseur.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors group cursor-pointer">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{d.numeroDemande}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                      {new Date(d.dateDemande).toLocaleDateString('fr-DZ')}
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-md font-bold">
                         {d.demandeCommunes.length} locales
                       </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-bold text-slate-900">
                        {(d.superficieTotaleDemandee ?? 0).toLocaleString('fr-DZ')} ha
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}