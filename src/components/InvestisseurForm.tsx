import { useState, useEffect } from 'react';
import { User, Building2, Globe, Briefcase, Plus, Loader2, MapPin, Mail, Phone, Calendar, Landmark, Users, Trash2, ChevronDown } from 'lucide-react';
import type { InvestisseurFormData, Investisseur, Actionnaire, SecteurActivite } from '../types';
import { useToast } from '../contexts/ToastContext';
import { createInvestisseur, getInvestisseurs, getSecteurs } from '../lib/api';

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

interface Props {
  onCreated: (inv: Investisseur) => void;
  onCancel: () => void;
}

const DEFAULT: InvestisseurFormData = {
  "nom": "",
  "type": "Moral",
  "formeJuridique": "SARL",
  "nationalite": "Algérienne",
  "secteursActivite": [],
  "adresse": "",
  "email": "",
  "telephone": "",
  "capitalSocial": 0,
  "dateCreation": "",
  "formeExistenceAlgerie": "",
  "actionnaires": [],
};

export default function InvestisseurForm({ onCreated, onCancel }: Props) {
  const [form, setForm] = useState<InvestisseurFormData>(DEFAULT);
  const [errors, setErrors] = useState<Partial<Record<keyof InvestisseurFormData, string>>>({});
  const [serverError, setServerError] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [availableSecteurs, setAvailableSecteurs] = useState<SecteurActivite[]>([]);
  const [sectorDropdownOpen, setSectorDropdownOpen] = useState(false);
  const { success, error: showError } = useToast();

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

  const set = (field: keyof InvestisseurFormData, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const addActionnaire = () => {
    const newAcc: Actionnaire = { nom: '', prenom: '', nationalite: 'Algérien', pourcentageParticipation: 0 };
    set('actionnaires', [...form.actionnaires, newAcc]);
  };

  const removeActionnaire = (index: number) => {
    set('actionnaires', form.actionnaires.filter((_, i) => i !== index));
  };

  const updateActionnaire = (index: number, field: keyof Actionnaire, value: any) => {
    const updated = [...form.actionnaires];
    updated[index] = { ...updated[index], [field]: value };
    set('actionnaires', updated);
  };

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.nom.trim()) errs.nom = 'Le nom est requis';
    
    if (form.type === 'Moral') {
      if (!form.formeJuridique) errs.formeJuridique = 'Requis';
    }
    
    if (!form.nationalite) errs.nationalite = 'Requis';
    
    // Valider email si fourni
    if (form.email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(form.email)) {
      errs.email = 'Email invalide';
    }
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setServerError('');
    
    // Prepare data (clean up if Physique)
    const data: InvestisseurFormData = { ...form };
    if (data.type === 'Physique') {
      data.capitalSocial = undefined;
      data.dateCreation = undefined;
      data.formeExistenceAlgerie = undefined;
      data.actionnaires = [];
    }

    try {
        const createdInv = await createInvestisseur(data);
        let finalInv: Investisseur | undefined = createdInv;

        if (!finalInv) {
          const list = await getInvestisseurs().catch(() => []);
          finalInv = Array.isArray(list) ? list.find(i => i.nom === form.nom) ?? list[list.length - 1] : undefined;
        }

        if (finalInv) {
          success('Investisseur créé', `${finalInv.nom} a été ajouté avec succès.`);
          onCreated(finalInv);
        } else {
          success('Investisseur créé', `Investisseur créé (vérifiez la liste).`);
          onCancel();
        }
    } catch (err_) {
      const errMsg = err_ instanceof Error ? err_.message : 'Erreur lors de la création';
      setServerError(errMsg);
      showError('Erreur', errMsg);
      console.error(err_);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {serverError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-700">{serverError}</p>
        </div>
      )}
      
      {/* Type toggle */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <label className="form-label text-slate-600 mb-3 block">Type d'investisseur</label>
        <div className="flex gap-2">
          {(['Physique', 'Moral'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => set('type', t)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-semibold transition-all duration-200 ${
                form.type === t
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'border-white bg-white text-slate-500 hover:border-slate-200 shadow-sm'
              }`}
            >
              {t === 'Physique' ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nom */}
        <div className="md:col-span-2">
          <label className="form-label">
            {form.type === 'Physique' ? 'Nom & Prénom' : 'Raison Sociale'}
            <span className="text-red-500 ml-1">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={form.nom}
              onChange={e => set('nom', e.target.value)}
              placeholder={form.type === 'Physique' ? 'Ex : Ahmed Benali' : 'Ex : SARL AgriSud'}
              className={`form-input pl-9 ${errors.nom ? 'form-input-error' : ''}`}
            />
          </div>
          {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
        </div>

        {/* Nationalité */}
        <div>
          <label className="form-label">Nationalité <span className="text-red-500">*</span></label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={form.nationalite}
              onChange={e => set('nationalite', e.target.value)}
              className={`form-input pl-9 ${errors.nationalite ? 'form-input-error' : ''}`}
            >
              {NATIONALITES.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
        </div>

        {/* Secteur */}
        <div>
          <label className="form-label">Secteur d'Activité</label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setSectorDropdownOpen(!sectorDropdownOpen)}
              className="form-input w-full flex items-center justify-between text-left pl-9"
            >
              <span className="text-slate-700">
                {form.secteursActivite.length === 0 
                  ? 'Sélectionner les secteurs...' 
                  : `${form.secteursActivite.length} secteur(s) sélectionné(s)`}
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${sectorDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            {sectorDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                {availableSecteurs.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-slate-500">Aucun secteur disponible</div>
                ) : (
                  availableSecteurs.map(s => (
                    <label key={s.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.secteursActivite.some(sel => sel.id === s.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            set('secteursActivite', [...form.secteursActivite, s]);
                          } else {
                            set('secteursActivite', form.secteursActivite.filter(sel => sel.id !== s.id));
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
          {/* Display selected sectors as tags */}
          {form.secteursActivite.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {form.secteursActivite.map(s => (
                <div key={s.id} className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                  {s.nom}
                  <button
                    type="button"
                    onClick={() => set('secteursActivite', form.secteursActivite.filter(sel => sel.id !== s.id))}
                    className="ml-1 hover:text-emerald-900"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Conditional Fields for Personne Morale */}
        {form.type === 'Moral' && (
          <>
            <div>
              <label className="form-label">Forme Juridique <span className="text-red-500">*</span></label>
              <select
                value={form.formeJuridique}
                onChange={e => set('formeJuridique', e.target.value)}
                className={`form-input ${errors.formeJuridique ? 'form-input-error' : ''}`}
              >
                {FORMES_JURIDIQUES.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>

            <div>
              <label className="form-label">Capital Social (DA)</label>
              <div className="relative">
                <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  value={form.capitalSocial}
                  onChange={e => set('capitalSocial', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="form-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Date de Création</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={form.dateCreation}
                  onChange={e => set('dateCreation', e.target.value)}
                  className="form-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Forme d'Existence en Algérie</label>
              <select
                value={form.formeExistenceAlgerie}
                onChange={e => set('formeExistenceAlgerie', e.target.value)}
                className="form-input"
              >
                <option value="">Sélectionner...</option>
                {FORMES_EXISTENCE.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Adresse */}
        <div className="md:col-span-2">
          <label className="form-label">Adresse</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={form.adresse ?? ''}
              onChange={e => set('adresse', e.target.value)}
              placeholder="Ex : 123 Rue de l'Agriculture, Alger"
              className="form-input pl-9"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="form-label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="email"
              value={form.email ?? ''}
              onChange={e => set('email', e.target.value)}
              placeholder="Ex : contact@investisseur.com"
              className="form-input pl-9"
            />
          </div>
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
        </div>

        {/* Téléphone */}
        <div>
          <label className="form-label">Téléphone</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={form.telephone ?? ''}
              onChange={e => set('telephone', e.target.value)}
              placeholder="Ex : +213 21 123 4567"
              className="form-input pl-9"
            />
          </div>
          {errors.telephone && <p className="text-xs text-red-500 mt-1">{errors.telephone}</p>}
        </div>
      </div>

      {/* Actionnaires section for Moral */}
      {form.type === 'Moral' && (
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h3 className="font-semibold text-slate-800">Actionnaires</h3>
            </div>
            <button
              type="button"
              onClick={addActionnaire}
              className="text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Ajouter
            </button>
          </div>

          {form.actionnaires.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Aucun actionnaire ajouté</p>
            </div>
          ) : (
            <div className="space-y-3">
              {form.actionnaires.map((acc, idx) => (
                <div key={idx} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase">Actionnaire #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeActionnaire(idx)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      placeholder="Nom"
                      value={acc.nom}
                      onChange={e => updateActionnaire(idx, 'nom', e.target.value)}
                      className="form-input text-sm"
                    />
                    <input
                      placeholder="Prénom"
                      value={acc.prenom}
                      onChange={e => updateActionnaire(idx, 'prenom', e.target.value)}
                      className="form-input text-sm"
                    />
                    <select
                      value={acc.nationalite}
                      onChange={e => updateActionnaire(idx, 'nationalite', e.target.value)}
                      className="form-input text-sm"
                    >
                      {NATIONALITES.map(n => <option key={n}>{n}</option>)}
                    </select>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="Participation %"
                        value={acc.pourcentageParticipation}
                        onChange={e => updateActionnaire(idx, 'pourcentageParticipation', parseFloat(e.target.value) || 0)}
                        className="form-input text-sm pr-8"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Preview card */}
      {form.nom.trim() && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 animate-fade-in">
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-3">Vérification des informations</p>
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold text-slate-900 text-lg">{form.nom}</p>
              <p className="text-sm text-slate-600">
                {form.type} {form.type === 'Moral' ? `(${form.formeJuridique})` : ''} · {form.nationalite}
              </p>
            </div>
            {form.type === 'Moral' && form.capitalSocial ? (
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Capital</p>
                <p className="font-bold text-emerald-700">{form.capitalSocial.toLocaleString()} DA</p>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1 py-3">
          Annuler
        </button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 shadow-lg shadow-emerald-200">
          {saving ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
          {saving ? 'Enregistrement…' : 'Créer l\'Investisseur'}
        </button>
      </div>
    </form>
  );
}
