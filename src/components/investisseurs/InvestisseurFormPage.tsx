import { useState, useEffect } from 'react';
import { X, Save, Loader2, Mail, Phone, MapPin, Globe, Briefcase, Landmark, Calendar, Users, Plus, Trash2, User, Building2, ChevronDown } from 'lucide-react';
import type { Investisseur, InvestisseurFormData, Actionnaire, SecteurActivite } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import { updateInvestisseur, createInvestisseur, getInvestisseurs, getSecteurs } from '../../lib/api';

interface Props {
  investisseur?: Investisseur;
  onSaved: () => void;
  onCancel: () => void;
}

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
  const [availableSecteurs, setAvailableSecteurs] = useState<SecteurActivite[]>([]);
  const [sectorDropdownOpen, setSectorDropdownOpen] = useState(false);

  const [formData, setFormData] = useState<InvestisseurFormData>({
    nom: investisseur?.nom ?? '',
    type: (investisseur?.type ?? '') as InvestisseurFormData['type'],
    formeJuridique: investisseur?.formeJuridique ?? 'SARL',
    nationalite: investisseur?.nationalite ?? 'Algérienne',
    secteursActivite: investisseur?.secteursActivite ?? [],
    adresse: investisseur?.adresse ?? '',
    email: investisseur?.email ?? '',
    telephone: investisseur?.telephone ?? '',
    capitalSocial: investisseur?.capitalSocial ?? undefined,
    dateCreation: investisseur?.dateCreation ?? '',
    formeExistenceAlgerie: investisseur?.formeExistenceAlgerie ?? undefined,
    date_naissance: investisseur?.date_naissance ?? '',
    autre_info: investisseur?.autre_info ?? '',
    actionnaires: investisseur?.actionnaires ?? [],
  });

  // Load available sectors on component mount
  useEffect(() => {
    const loadSecteurs = async () => {
      try {
        const data = await getSecteurs();
        setAvailableSecteurs(data);
      } catch (err) {
        console.error('Error loading sectors:', err);
      }
    };
    loadSecteurs();
  }, []);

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

    if (!formData.nom?.trim()) {
      newErrors.nom = 'Le nom ou la raison sociale est requis';
    }

    if (!formData.type) {
      newErrors.type = 'Le type d’investisseur est requis';
    }

    if (!formData.nationalite?.trim() || formData.nationalite === 'Sélectionner...') {
      newErrors.nationalite = 'La nationalité est requise';
    }

    if (!formData.adresse?.trim()) {
      newErrors.adresse = 'L’adresse est requise';
    }

    if (!formData.telephone?.trim()) {
      newErrors.telephone = 'Le téléphone est requis';
    }

    if (formData.secteursActivite.length === 0) {
      newErrors.secteursActivite = 'Le secteur d’activité est requis';
    }

    if (formData.type === 'Moral') {
      if (!formData.formeJuridique?.trim() || formData.formeJuridique === 'Sélectionner...') {
        newErrors.formeJuridique = 'La forme juridique est requise';
      }
      if (!formData.capitalSocial || Number(formData.capitalSocial) <= 0) {
        newErrors.capitalSocial = 'Le capital social est requis';
      }
      if (!formData.dateCreation?.trim()) {
        newErrors.dateCreation = 'La date de création est requise';
      }
      if (!formData.formeExistenceAlgerie?.trim()) {
        newErrors.formeExistenceAlgerie = 'La forme d’existence en Algérie est requise';
      }
    }

    if (formData.type === 'Physique' && !formData.date_naissance?.trim()) {
      newErrors.date_naissance = 'La date de naissance est requise';
    }

    if (formData.email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showError('Validation', 'Veuillez remplir tous les champs obligatoires avant de continuer.');
      return;
    }

    setSaving(true);
    try {
      const payload: InvestisseurFormData = {
        ...formData,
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
        try {
          const created = await createInvestisseur(payload);
          success('Succès', `Investisseur ${created.nom} a été créé.`);
          onSaved();
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : 'Erreur lors de la création de l\'investisseur';
          showError('Erreur', errMsg);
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
                } ${errors.type ? 'border-red-400' : ''}`}
              >
                {t === 'Moral' ? <Landmark className="w-6 h-6" /> : <Users className="w-6 h-6" />}
                <span className="font-semibold text-sm">{t === 'Moral' ? 'Personne Morale' : 'Personne Physique'}</span>
              </button>
            ))}
          </div>
          {errors.type && <p className="text-[10px] text-red-600 mt-2">{errors.type}</p>}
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
                className={`form-input w-full ${errors.nationalite ? 'border-red-500' : ''}`}
              >
                {NATIONALITES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              {errors.nationalite && <p className="text-[10px] text-red-600 mt-1">{errors.nationalite}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Secteur d'Activité *</label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSectorDropdownOpen(!sectorDropdownOpen)}
                  className={`form-input w-full flex items-center justify-between text-left ${errors.secteursActivite ? 'border-red-500' : ''}`}
                >
                  <span className="text-slate-700">
                    {formData.secteursActivite.length === 0 
                      ? 'Sélectionner les secteurs...' 
                      : `${formData.secteursActivite.length} secteur(s) sélectionné(s)`}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${sectorDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {sectorDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                    {availableSecteurs.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-500">Aucun secteur disponible</div>
                    ) : (
                      availableSecteurs.map(s => (
                        <label key={s.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.secteursActivite.some(sel => sel.id === s.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setField('secteursActivite', [...formData.secteursActivite, s]);
                              } else {
                                setField('secteursActivite', formData.secteursActivite.filter(sel => sel.id !== s.id));
                              }
                            }}
                            className="w-4 h-4 rounded border-slate-300 text-emerald-600"
                          />
                          <span className="text-sm text-slate-700">{s.nom}</span>
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>
              {errors.secteursActivite && <p className="text-[10px] text-red-600 mt-1">{errors.secteursActivite}</p>}
              {/* Display selected sectors as tags */}
              {formData.secteursActivite.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.secteursActivite.map(s => (
                    <div key={s.id} className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                      {s.nom}
                      <button
                        type="button"
                        onClick={() => setField('secteursActivite', formData.secteursActivite.filter(sel => sel.id !== s.id))}
                        className="ml-1 hover:text-emerald-900"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
                  className={`form-input w-full ${errors.formeJuridique ? 'border-red-500' : ''}`}
                >
                  {FORMES_JURIDIQUES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                {errors.formeJuridique && <p className="text-[10px] text-red-600 mt-1">{errors.formeJuridique}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Capital Social (DA) *</label>
                <input
                  type="number"
                  value={formData.capitalSocial ?? ''}
                  onChange={e => setField('capitalSocial', e.target.value === '' ? undefined : Number(e.target.value))}
                  className={`form-input w-full text-right ${errors.capitalSocial ? 'border-red-500' : ''}`}
                />
                {errors.capitalSocial && <p className="text-[10px] text-red-600 mt-1">{errors.capitalSocial}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Date de Création *</label>
                <input
                  type="date"
                  value={formData.dateCreation}
                  onChange={e => setField('dateCreation', e.target.value)}
                  className={`form-input w-full ${errors.dateCreation ? 'border-red-500' : ''}`}
                />
                {errors.dateCreation && <p className="text-[10px] text-red-600 mt-1">{errors.dateCreation}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Forme d'existence en Algérie *</label>
                <select
                  value={formData.formeExistenceAlgerie ?? ''}
                  onChange={e => setField('formeExistenceAlgerie', e.target.value || undefined)}
                  className={`form-input w-full ${errors.formeExistenceAlgerie ? 'border-red-500' : ''}`}
                >
                  <option value="">Sélectionner...</option>
                  {
                       FORMES_EXISTENCE.map(f => <option key={f.value} value={f.value}>{f.label}</option>)
                  }
                </select>
                {errors.formeExistenceAlgerie && <p className="text-[10px] text-red-600 mt-1">{errors.formeExistenceAlgerie}</p>}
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
                <MapPin className="w-3 h-3" /> Adresse *
              </label>
              <input
                value={formData.adresse}
                onChange={e => setField('adresse', e.target.value)}
                placeholder="Ex: 123 Rue de l'Agriculture, Alger"
                className={`form-input w-full ${errors.adresse ? 'border-red-500' : ''}`}
              />
              {errors.adresse && <p className="text-[10px] text-red-600 mt-1">{errors.adresse}</p>}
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
                  <Phone className="w-3 h-3" /> Téléphone *
                </label>
                <input
                  value={formData.telephone}
                  onChange={e => setField('telephone', e.target.value)}
                  placeholder="Ex: +213 21 123 4567"
                  className={`form-input w-full ${errors.telephone ? 'border-red-500' : ''}`}
                />
                {errors.telephone && <p className="text-[10px] text-red-600 mt-1">{errors.telephone}</p>}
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
