import { useState } from 'react';
import { X, Save, Loader2, Mail, Phone, MapPin, Globe, Briefcase, Landmark, Calendar, Users, Plus, Trash2, User, Building2 } from 'lucide-react';
import type { Investisseur, InvestisseurFormData, Actionnaire } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import { updateInvestisseur, createInvestisseur, getInvestisseurs } from '../../lib/api';

interface Props {
  investisseur?: Investisseur;
  onSaved: () => void;
  onCancel: () => void;
}

const SECTEURS = [
  'Agroalimentaire',
  'Agriculture',
  'Élevage',
  'Pêche',
  'Investissement',
  'Industrie',
  'Tourisme',
  'Autre'
];

const FORMES_JURIDIQUES = [
  'SPA', 'SARL', 'EURL', 'SNC', 'SCS', 'SCA',
  'Entreprise Individuelle', 'Coopérative', 'GIE', 'Autre',
];

const NATIONALITES = [
  'Algérienne', 'Française', 'Marocaine', 'Tunisienne', 'Libyenne',
  'Égyptienne', 'Émiratie', 'Saoudienne', 'Étrangère (autre)',
];

const FORMES_EXISTENCE = [
  { label: 'Succursale', value: 'SUCCURSALE' },
  { label: 'Bureau de liaison', value: 'BUREAU_LIAISON' },
  { label: 'Filiale', value: 'FILIALE' },
  { label: 'Autre', value: 'AUTRE' },
];

export default function InvestisseurFormPage({ investisseur, onSaved, onCancel }: Props) {
  const { success, error: showError } = useToast();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<InvestisseurFormData>({
    nom: investisseur?.nom ?? '',
    type: investisseur?.type ?? 'Moral',
    formeJuridique: investisseur?.formeJuridique ?? 'SARL',
    nationalite: investisseur?.nationalite ?? 'Algérienne',
    secteur: investisseur?.secteur ?? '',
    adresse: investisseur?.adresse ?? '',
    email: investisseur?.email ?? '',
    telephone: investisseur?.telephone ?? '',
    capitalSocial: investisseur?.capitalSocial ?? 0,
    dateCreation: investisseur?.dateCreation ?? '',
    formeExistenceAlgerie: investisseur?.formeExistenceAlgerie ?? undefined,
    date_naissance: investisseur?.date_naissance ?? '',
    autre_info: investisseur?.autre_info ?? '',
    actionnaires: investisseur?.actionnaires ?? [],
    
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField = (field: keyof InvestisseurFormData, value: any) => {
    setFormData((prev: InvestisseurFormData) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const addActionnaire = () => {
    const newAcc: Actionnaire = { nom: '', prenom: '', nationalite: 'Algérienne', pourcentageParticipation: 0 };
    setField('actionnaires', [...formData.actionnaires, newAcc]);
  };

  const removeActionnaire = (index: number) => {
    setField('actionnaires', formData.actionnaires.filter((_: Actionnaire, i: number) => i !== index));

  };

  const updateActionnaire = (index: number, field: keyof Actionnaire, value: any) => {

    const updated = [...formData.actionnaires];
    updated[index] = { ...updated[index], [field]: value };
    setField('actionnaires', updated);

  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (formData.type === 'Moral' && !formData.formeJuridique) newErrors.formeJuridique = 'La forme juridique est requise';
    if (!formData.nationalite) newErrors.nationalite = 'La nationalité est requise';
    if (formData.email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload: InvestisseurFormData = {
        ...formData,
        secteur: formData.secteur?.trim() || '',
        adresse: formData.adresse?.trim() || '',
        email: formData.email?.trim() || '',
        telephone: formData.telephone?.trim() || '',
      };

      if (payload.type === 'Physique') {
        payload.capitalSocial = undefined;
        payload.dateCreation = undefined;
        payload.formeExistenceAlgerie = undefined;
        payload.actionnaires = [];
      }

      if (investisseur) {
        const inv =await updateInvestisseur(investisseur.id, payload);
        
        success('Succès', `Investisseur ${formData.nom} a été modifié.`);
        onSaved();
      } else {
        let created = await createInvestisseur(payload).catch(() => undefined as Investisseur | undefined);
        if (!created) {
          const list = await getInvestisseurs().catch(() => []);
          created = Array.isArray(list) ? list.find(i => i.nom === formData.nom) ?? list[list.length - 1] : undefined;
        }
        if (created) {
          success('Succès', `Investisseur ${created.nom} a été créé.`);
          onSaved();
        } else {
          showError('Erreur', 'Investisseur créé mais le serveur n\'a pas retourné de donnée.');
          onSaved();
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde';
      showError('Erreur', errMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl animate-fade-in pb-12">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Type selection */}

        <div className="card p-6 border-l-4 border-emerald-500">
          <label className="block text-sm font-bold text-slate-800 mb-4">Type d'Investisseur *</label>
          <div className="flex gap-4">
            {(['Moral', 'Physique'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setField('type', t)}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  formData.type === t 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                    : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'
                }`}
              >
                {t === 'Moral' ? <Landmark className="w-6 h-6" /> : <Users className="w-6 h-6" />}
                <span className="font-semibold text-sm">{t === 'Moral' ? 'Personne Morale' : 'Personne Physique'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2 text-slate-800">
            <User className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold">Informations de base</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

         
               <div className={formData.type === 'Moral' ? 'md:col-span-2' : ''}>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    {formData.type === 'Moral' ? 'Raison Sociale' : 'Nom & Prénom'} *
                </label>
                      <input
                        value={formData.nom}
                        onChange={e => setField('nom', e.target.value)}
                        placeholder={formData.type === 'Moral' ? "Ex: EURL AgriPro" : "Ex: Ahmed Benali"}
                        className={`form-input w-full ${errors.nom ? 'border-red-500' : ''} `}
                      />
                      {errors.nom && <p className="text-[10px] text-red-600 mt-1">{errors.nom}</p>}
           
               </div> 
              {
                formData.type === 'Physique' && (
                   <div >
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                                date de naissance *
                            </label>
                                    <input
                                      type="date"
                                      value={formData.date_naissance}
                                      onChange={e => setField('date_naissance', e.target.value)}
                                      className={`form-input w-full ${errors.date_naissance ? 'border-red-500' : ''}`}
                                    />
                                    {errors.date_naissance && <p className="text-[10px] text-red-600 mt-1">{errors.date_naissance}</p>}
                        
                        </div> 
                              )

                            }
                          

            
           


          
    
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Nationalité *</label>
              <select
                value={formData.nationalite}
                onChange={e => setField('nationalite', e.target.value)}
                className="form-input w-full"
              >
                {NATIONALITES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Secteur d'Activité</label>
              <select
                value={formData.secteur}
                onChange={e => setField('secteur', e.target.value)}
                className="form-input w-full"
              >
                <option value="">Non spécifié</option>
                {
                       SECTEURS.map(s => <option key={s} value={s}>{s}</option>)
                }
              </select>
            </div>

              <div className="md:col-span-2">
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Autre Informations *
                </label>
                      <textarea
                        rows={5}
                        value={formData.autre_info}
                        onChange={e => setField('autre_info', e.target.value)}
                        placeholder={formData.type === 'Moral' ? "Ex: EURL AgriPro" : "Ex: Ahmed Benali"}
                        className={`form-input w-full ${errors.autre_info ? 'border-red-500' : ''} `}
                      />
                      {errors.autre_info && <p className="text-[10px] text-red-600 mt-1">{errors.autre_info}</p>}
          
             </div>  
          </div>
           
        

        </div>

        {/* Specific for Moral */}
        {
        
        formData.type === 'Moral' && (
          <div className="card p-6 space-y-4 border-l-4 border-blue-500">
            <div className="flex items-center gap-2 mb-2 text-slate-800">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold">Informations Personne Morale</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Forme Juridique *</label>
                <select
                  value={formData.formeJuridique}
                  onChange={e => setField('formeJuridique', e.target.value)}
                  className="form-input w-full"
                >
                  {FORMES_JURIDIQUES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Capital Social (DA)</label>
                <input
                  type="number"
                  value={formData.capitalSocial}
                  onChange={e => setField('capitalSocial', parseFloat(e.target.value) || 0)}
                  className="form-input w-full text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Date de Création</label>
                <input
                  type="date"
                  value={formData.dateCreation}
                  onChange={e => setField('dateCreation', e.target.value)}
                  className="form-input w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Forme d'existence en Algérie</label>
                <select
                  value={formData.formeExistenceAlgerie}
                  onChange={e => setField('formeExistenceAlgerie', e.target.value)}
                  className="form-input w-full"
                >
                  <option value="">Sélectionner...</option>
                  {
                       FORMES_EXISTENCE.map(f => <option key={f.value} value={f.value}>{f.label}</option>)
                  }
                </select>
              </div>
            </div>

            {/* Actionnaires */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-500 uppercase">Liste des Actionnaires</label>
                <button 
                  type="button" 
                  onClick={addActionnaire}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Ajouter un actionnaire
                </button>
              </div>

              {
              
              formData.actionnaires.length === 0 ? (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center">
                  <p className="text-xs text-slate-400">Aucun actionnaire ajouté.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {
                  
                   formData.actionnaires.map((acc: Actionnaire, idx: number) => (
                    <div key={idx} className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Actionnaire #{idx + 1}</span>
                        <button type="button" onClick={() => removeActionnaire(idx)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <input 
                          placeholder="Nom"
                          value={acc.nom}
                          onChange={e => updateActionnaire(idx, 'nom', e.target.value)}
                          className="form-input text-xs"
                        />
                        <input 
                          placeholder="Prénom"
                          value={acc.prenom}
                          onChange={e => updateActionnaire(idx, 'prenom', e.target.value)}
                          className="form-input text-xs"
                        />
                         <select
                          value={acc.nationalite}
                          onChange={e => updateActionnaire(idx, 'nationalite', e.target.value)}
                          className="form-input text-xs"
                        >
                          {NATIONALITES.map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                        <input 
                          type="number"
                          placeholder="% Part"
                          value={acc.pourcentageParticipation}
                          onChange={e => updateActionnaire(idx, 'pourcentageParticipation', parseFloat(e.target.value) || 0)}
                          className="form-input text-xs text-right"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )
              
              }
            </div>
          </div>
        )
        
        }

        {/* Contact info */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2 text-slate-800">
            <Mail className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold">Contact & Localisation</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3 h-3" /> Adresse
              </label>
              <input
                value={formData.adresse}
                onChange={e => setField('adresse', e.target.value)}
                placeholder="Ex: 123 Rue de l'Agriculture, Alger"
                className="form-input w-full"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3 h-3" /> Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setField('email', e.target.value)}
                  placeholder="Ex: contact@investisseur.com"
                  className={`form-input w-full ${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && <p className="text-[10px] text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3 h-3" /> Téléphone
                </label>
                <input
                  value={formData.telephone}
                  onChange={e => setField('telephone', e.target.value)}
                  placeholder="Ex: +213 21 123 4567"
                  className="form-input w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Actions buttons */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <X className="w-4 h-4" /> Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Enregistrement...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> {investisseur ? 'Enregistrer les modifications' : 'Créer l\'Investisseur'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
