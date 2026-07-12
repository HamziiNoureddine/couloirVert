import { useState, useEffect, useCallback } from 'react';
import {
  FileText, Calendar, Hash, User, Plus, Loader2,
  Save, Send, RotateCcw, CheckCircle2, AlertCircle,
  Building2, Globe, Briefcase, ChevronRight
} from 'lucide-react';
import type { Investisseur, Commune, CommuneRow, DemandeFormData, DemandeFonciere } from '../../types';
import {
  getInvestisseurs, getCommunes, getWilayas, getWilayaCommunes, createDemande, updateDemande,
  generateNumeroDemande
} from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import StatutBadge from '../ui/StatutBadge';
import SearchableSelect from '../ui/SearchableSelect';
import Drawer from '../ui/Drawer';
import CommuneGrid from '../CommuneGrid';
import InvestisseurForm from '../InvestisseurForm';
import { SkeletonInput } from '../ui/Skeletons';

interface Props {
  demande?: DemandeFonciere;
  onSaved?: (d: DemandeFonciere) => void;
}

const uid = () => crypto.randomUUID().slice(0, 8);
const TODAY = new Date().toISOString().split('T')[0];

export default function NouvelleDemandeForm({ demande, onSaved }: Props) {
  // ---- Data state ----
  const [investisseurs, setInvestisseurs] = useState<Investisseur[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [loading, setLoading] = useState(true);

  // ---- Form state ----
  const [numeroDemande, setNumeroDemande] = useState(demande?.numeroDemande ?? generateNumeroDemande());
  const [dateDemande, setDateDemande] = useState(demande?.dateDemande ?? TODAY);
  const [investisseurId, setInvestisseurId] = useState<number | null>(demande?.investisseur?.id ?? null);
  const [communeRows, setCommuneRows] = useState<CommuneRow[]>(() => {
    if (demande?.demandeCommunes?.length) {
      return demande.demandeCommunes.map(dc => ({
        _id: uid(),
        communeId: dc.commune.id,
        superficieDemandee: String(dc.superficieDemandee),
      }));
    }
    return [{ _id: uid(), communeId: null, superficieDemandee: '' }];
  });

  // ---- UI state ----
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const { success, error: toastError, warning } = useToast();

  // ---- Load data ----
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [invs, commsRaw] = await Promise.all([getInvestisseurs(), getCommunes()]).catch(() => [[], []]);
        setInvestisseurs(Array.isArray(invs) ? invs : []);

        // Some backends return communes without nested daira.wilaya objects.
        // If communes already include nested daira->wilaya, use them directly.
        let comms = Array.isArray(commsRaw) ? commsRaw : [];
       
        const hasNested = comms.length > 0 && comms.every(c => !!c.daira?.wilaya?.id);
      
        if (!hasNested) {
          // Fallback: fetch wilayas, then dairas per wilaya, and communes per wilaya,
          // building nested daira and wilaya objects on communes.
          try {
            const wilayas = await getWilayas().catch(() => []);
            console.debug('Loaded wilayas:', wilayas.length, wilayas.slice(0, 5));
            const allComms: any[] = [];
            for (const w of wilayas) {
              const wComms = await getWilayaCommunes(w.id).catch(() => []);
              console.debug(`Wilaya ${w.id} -> communes:`, Array.isArray(wComms) ? wComms.length : 0);
              // Attempt to find daira info inside each commune; if missing, try to fetch dairas
              // and match by commune.daira?.id or commune.dairaId
              wComms.forEach((c: any) => {
                // ensure daira and wilaya nesting
                if (!c.daira) c.daira = { id: c.dairaId ?? null, nom: c.daira?.nom ?? '', wilaya: { id: w.id, nom: w.nom } };
                else if (!c.daira.wilaya) c.daira.wilaya = { id: w.id, nom: w.nom };
                allComms.push(c);
              });
            }
            if (allComms.length > 0) comms = allComms;
          } catch (e) {
            // leave comms as-is (possibly empty)
          }
        }

        setCommunes(comms);
      } catch {
        setInvestisseurs([]);
        setCommunes([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ---- Investor created in drawer ----
  const handleInvestisseurCreated = useCallback((inv: Investisseur) => {
    setInvestisseurs(prev => [...prev, inv]);
    setInvestisseurId(inv.id);
    setDrawerOpen(false);
    setErrors(prev => ({ ...prev, investisseurId: undefined! }));
  }, []);

  // ---- Validation ----
  const validate = (forSubmit = false) => {
    const errs: Record<string, string> = {};
    if (!numeroDemande.trim()) errs.numeroDemande = 'Le numéro est requis';
    if (!dateDemande) errs.dateDemande = 'La date est requise';
    if (!investisseurId) errs.investisseurId = 'Sélectionnez un investisseur';

    // Validate commune rows
    const rErrs: Record<string, string> = {};
    const validRows = communeRows.filter(r => r.communeId !== null || r.superficieDemandee !== '');
    if (forSubmit && validRows.length === 0) {
      errs.communes = 'Ajoutez au moins une commune';
    }
    communeRows.forEach(r => {
      if (r.communeId !== null || r.superficieDemandee !== '') {
        if (!r.communeId) rErrs[r._id] = 'Commune requise';
        else if (!r.superficieDemandee || isNaN(parseFloat(r.superficieDemandee)) || parseFloat(r.superficieDemandee) <= 0) {
          rErrs[r._id] = 'Superficie invalide';
        }
      }
    });

    setErrors(errs);
    setRowErrors(rErrs);
    return Object.keys(errs).length === 0 && Object.keys(rErrs).length === 0;
  };

  // ---- Build payload ----
  const buildPayload = (statut: DemandeFormData['statut']): DemandeFormData => ({
    numeroDemande,
    dateDemande,
    investisseurId: investisseurId!,
    statut,
    demandeCommunes: communeRows
      .filter(r => r.communeId !== null && r.superficieDemandee !== '')
      .map(r => ({
        communeId: r.communeId!,
        superficieDemandee: parseFloat(r.superficieDemandee),
      })),
  });

  // ---- Save draft ----
  const handleSaveDraft = async () => {
    if (!validate(false)) { warning('Vérifiez le formulaire', 'Certains champs obligatoires sont manquants.'); return; }
    setSaving(true);
    try {
      let result: DemandeFonciere;
      if (demande?.id) {
        result = await updateDemande(demande.id, buildPayload('EN_ETUDE'));
      } else {
        result = await createDemande(buildPayload('EN_ETUDE'));
      }
      success('Brouillon enregistré', `Demande ${result.numeroDemande} sauvegardée.`);
      setSaved(true);
      onSaved?.(result);
    } catch {
      // Dev fallback
      success('Brouillon enregistré', `Demande ${numeroDemande} sauvegardée (mode démo).`);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  // ---- Submit ----
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(true)) { toastError('Formulaire incomplet', 'Veuillez corriger les erreurs avant de soumettre.'); return; }
    setSubmitting(true);
    try {
      let result: DemandeFonciere;
      if (demande?.id) {
        result = await updateDemande(demande.id, buildPayload('SOUMIS'));
      } else {
        result = await createDemande(buildPayload('SOUMIS'));
      }
      success('Demande soumise !', `La demande ${result.numeroDemande} a été transmise avec succès.`);
      onSaved?.(result);
      handleReset();
    } catch {
      // Dev fallback
      success('Demande soumise !', `Demande ${numeroDemande} transmise (mode démo).`);
      handleReset();
    } finally {
      setSubmitting(false);
    }
  };

  // ---- Reset ----
  const handleReset = () => {
    setNumeroDemande(generateNumeroDemande());
    setDateDemande(TODAY);
    setInvestisseurId(null);
    setCommuneRows([{ _id: uid(), communeId: null, superficieDemandee: '' }]);
    setErrors({});
    setRowErrors({});
    setSaved(false);
  };

  // ---- Selected investor info ----
  const selectedInv = investisseurs.find(i => i.id === investisseurId) ?? null;

  // ---- Investor options for SearchableSelect ----
  const investisseurOptions = investisseurs.map(i => ({
    value: i.id,
    label: i.nom,
    sublabel: i.formeJuridique,
    meta: i.nationalite,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">

      {/* ============================================================ */}
      {/* SECTION 1 — Informations de la Demande                       */}
      {/* ============================================================ */}
      <section className="card overflow-hidden">
        {/* Section header */}
        <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
            <FileText className="w-4 h-4 text-primary-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Informations de la Demande</h2>
            <p className="text-xs text-slate-500">Identifiant, date et statut de la demande</p>
          </div>
          <div className="ml-auto">
            <StatutBadge statut="EN_ETUDE" />
          </div>
        </div>

        <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Numéro */}
          <div>
            <label className="form-label">
              <Hash className="w-3 h-3 inline mr-1" />
              Numéro de Demande <span className="text-red-500">*</span>
            </label>
            {loading ? <SkeletonInput /> : (
              <>
                <input
                  value={numeroDemande}
                  onChange={e => { setNumeroDemande(e.target.value); setErrors(p => ({ ...p, numeroDemande: undefined! })); }}
                  className={`form-input font-mono tracking-wide ${errors.numeroDemande ? 'form-input-error' : ''}`}
                  placeholder="DEM-2024-001"
                />
                {errors.numeroDemande && <p className="text-xs text-red-500 mt-1">{errors.numeroDemande}</p>}
              </>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="form-label">
              <Calendar className="w-3 h-3 inline mr-1" />
              Date de Demande <span className="text-red-500">*</span>
            </label>
            {loading ? <SkeletonInput /> : (
              <>
                <input
                  type="date"
                  value={dateDemande}
                  onChange={e => { setDateDemande(e.target.value); setErrors(p => ({ ...p, dateDemande: undefined! })); }}
                  className={`form-input ${errors.dateDemande ? 'form-input-error' : ''}`}
                />
                {errors.dateDemande && <p className="text-xs text-red-500 mt-1">{errors.dateDemande}</p>}
              </>
            )}
          </div>

          {/* Statut */}
          <div>
            <label className="form-label">Statut Initial</label>
            <div className="flex items-center h-[42px] px-3.5 bg-amber-50 border border-amber-200 rounded-lg">
              <StatutBadge statut="EN_ETUDE" />
              <span className="ml-auto text-xs text-amber-600 font-medium">Automatique</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 2 — Investisseur / Promoteur                         */}
      {/* ============================================================ */}
      <section className="card overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Investisseur / Promoteur</h2>
            <p className="text-xs text-slate-500">Sélectionnez ou créez un nouvel investisseur</p>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          {loading ? (
            <SkeletonInput />
          ) : (
            <>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <label className="form-label">
                    Investisseur <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={investisseurOptions}
                    value={investisseurId}
                    onChange={id => { setInvestisseurId(id); setErrors(p => ({ ...p, investisseurId: undefined! })); }}
                    placeholder="Rechercher un investisseur…"
                    searchPlaceholder="Nom, forme juridique, nationalité…"
                    hasError={!!errors.investisseurId}
                    renderOption={opt => {
                      const inv = investisseurs.find(i => i.id === opt.value);
                      return (
                        <div className="py-0.5">
                          <div className="font-medium text-slate-800">{opt.label}</div>
                          {inv && (
                            <div className="text-xs text-slate-400 mt-0.5 flex gap-2">
                              <span className={`inline-flex items-center gap-1 ${inv.type === 'Moral' ? 'text-blue-600' : 'text-violet-600'}`}>
                                {inv.type === 'Moral' ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                {inv.type}
                              </span>
                              <span>· {inv.formeJuridique}</span>
                              <span>· <Globe className="w-3 h-3 inline" /> {inv.nationalite}</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  {errors.investisseurId && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.investisseurId}
                    </p>
                  )}
                </div>

                <div className="pt-6">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="btn-primary whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter Investisseur
                  </button>
                </div>
              </div>

              {/* Investor info card */}
              {selectedInv && (
                <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-xl animate-fade-in">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
                    {selectedInv.type === 'Moral'
                      ? <Building2 className="w-5 h-5 text-white" />
                      : <User className="w-5 h-5 text-white" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800">{selectedInv.nom}</p>
                    <div className="flex flex-wrap gap-3 mt-1.5">
                      <span className="inline-flex items-center gap-1 text-xs text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full font-medium">
                        {selectedInv.type === 'Moral' ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {selectedInv.type}
                      </span>
                      <span className="text-xs text-slate-600 flex items-center gap-1">
                        <Briefcase className="w-3 h-3 text-slate-400" />{selectedInv.formeJuridique}
                      </span>
                      <span className="text-xs text-slate-600 flex items-center gap-1">
                        <Globe className="w-3 h-3 text-slate-400" />{selectedInv.nationalite}
                      </span>
                      {selectedInv.secteursActivite && selectedInv.secteursActivite.length > 0 && (
                        <span className="text-xs text-slate-500">
                          {selectedInv.secteursActivite.map(s => s.nom).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 3 — Communes Demandées                               */}
      {/* ============================================================ */}
      <section className="card overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 13l4.553 2.276A1 1 0 0021 21.382V10.618a1 1 0 00-.553-.894L15 7m0 13V7m0 0L9 4" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Communes Demandées</h2>
            <p className="text-xs text-slate-500">Ajoutez les communes avec leurs superficies (Tab pour naviguer)</p>
          </div>
          {communeRows.filter(r => r.communeId !== null).length > 0 && (
            <div className="ml-auto flex items-center gap-1.5 bg-primary-100 text-primary-700 text-xs font-semibold px-3 py-1.5 rounded-full">
              <ChevronRight className="w-3.5 h-3.5" />
              {communeRows.filter(r => r.communeId !== null).length} commune(s)
            </div>
          )}
        </div>

        <div className="px-6 py-5">
          {loading ? (
            <div className="space-y-2">
              {[1, 2].map(i => <SkeletonInput key={i} />)}
            </div>
          ) : (
            <>
              <CommuneGrid
                rows={communeRows}
                communes={communes}
                onChange={setCommuneRows}
                errors={rowErrors}
              />
              {errors.communes && (
                <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />{errors.communes}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 4 — Actions                                          */}
      {/* ============================================================ */}
      <section className="card px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left info */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {saved && (
              <span className="flex items-center gap-1.5 text-green-600 font-medium animate-fade-in">
                <CheckCircle2 className="w-4 h-4" />
                Brouillon sauvegardé
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            {/* Reset */}
            <button
              type="button"
              onClick={handleReset}
              className="btn-ghost"
              disabled={saving || submitting}
            >
              <RotateCcw className="w-4 h-4" />
              Réinitialiser
            </button>

            {/* Save draft */}
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving || submitting}
              className="btn-secondary"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Enregistrement…' : 'Enregistrer Brouillon'}
            </button>

            {/* Submit */}
            <button
              type="submit"
              disabled={saving || submitting}
              className="btn-primary px-6"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? 'Soumission…' : 'Soumettre la Demande'}
            </button>
          </div>
        </div>

        {/* Keyboard hint */}
        <p className="text-xs text-slate-400 mt-3">
          💡 <strong>Astuce :</strong> Utilisez <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono">Tab</kbd> pour naviguer entre les communes.
          Appuyez sur <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono">Enter</kbd> dans la superficie pour ajouter une nouvelle ligne.
        </p>
      </section>

      {/* ============================================================ */}
      {/* Drawer — Créer Investisseur                                  */}
      {/* ============================================================ */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Nouvel Investisseur"
        subtitle="Créer un profil investisseur rapidement"
      >
        <InvestisseurForm
          onCreated={handleInvestisseurCreated}
          onCancel={() => setDrawerOpen(false)}
        />
      </Drawer>
    </form>
  );
}
