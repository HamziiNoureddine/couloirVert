// ============================================================
// Types — Couloir Vert | Gestion des Investissements Agricoles
// ============================================================

export type Statut =
  | 'EN_ETUDE'
  | 'SOUMIS'
  | 'EN_COURS'
  | 'APPROUVE'
  | 'REJETE';

  export type FormeExistance =  'SUCCURSALE' | 'BUREAU_LIAISON' | 'FILIALE' | 'AUTRE';

// ---- Géographie ----
export interface Wilaya {
  id: number;
  code: string;
  nom: string;
}

export interface Daira {
  id: number;
  nom: string;
  wilaya?: Wilaya;
}

export interface Commune {
  id: number;
  nom: string;
  daira?: Daira;
}

// ---- Secteur d'Activité ----
export interface SecteurActivite {
  id?: number;
  nom: string;
  code: string;
  description?: string;
}

// ---- Investisseur ----
export interface Actionnaire {
  id?: number;
  nom: string;
  prenom: string;
  nationalite: string;
  pourcentageParticipation?: number;
}

export interface Investisseur {
  id: number;
  nom: string;
  type: 'Physique' | 'Moral';
  formeJuridique: string;
  nationalite: string;
  secteursActivite?: SecteurActivite[];
  adresse?: string;
  email?: string;
  telephone?: string;
  capitalSocial?: number;
  dateCreation?: string;
  formeExistenceAlgerie?: FormeExistance;
  actionnaires?: Actionnaire[];
  date_naissance?: string;
  autre_info?: string;
  nombreDemandes?: number;
}

// ---- Demande Foncière ----
export interface DemandeCommune {
  id?: number;
  commune: Commune;
  superficieDemandee: number;
  superficieAttribuee?: number;
}

export interface DemandeFonciere {
  id?: number;
  numeroDemande: string;
  dateDemande: string;
  statut: Statut;
  investisseur: Investisseur;
  demandeCommunes: DemandeCommune[];
  superficieTotaleDemandee?: number;
  superficieTotaleAttribuee?: number;
  dateTraitement?: string;
  motifRejet?: string;
}

// ---- Projet ----
export interface ProduitStratégique {
  id: number;
  nom: string;
  code: string;
}

export interface FinancementProjet {
  id?: number;
  type: string;
  taux: number;
  montant?: number;
}

export interface DocumentProjet {
  id?: number;
  nom: string;
  type: string;
  url: string;
  dateUpload: string;
}

export interface ProjetCommune {
  id?: number;
  commune: Commune;
  superficieAttribuee: number;
}

export interface Projet {
  id?: number;
  titre: string;
  description?: string;
  numeroDemande: string;
  investisseur: Investisseur;
  montantInvestissement: number;
  devise: 'DZD' | 'USD' | 'EUR';
  superficieTotaleAttribuee: number;
  projetCommunes: ProjetCommune[];
  produitsStratégiques: ProduitStratégique[];
  financements: FinancementProjet[];
  documents: DocumentProjet[];
  dateCreation?: string;
  statut?: 'ACTIF' | 'SUSPENDU' | 'TERMINE';
}

// ---- Form types ----
export interface DemandeFormData {
  numeroDemande: string;
  dateDemande: string;
  investisseurId: number;
  statut: Statut;
  demandeCommunes: Array<{
    communeId: number;
    superficieDemandee: number;
  }>;
}

export interface InvestisseurFormData {
  nom: string;
  type: 'Physique' | 'Moral';
  formeJuridique: string;
  nationalite: string;
  secteursActivite: SecteurActivite[];
  adresse: string;
  email: string;
  telephone: string;
  
  capitalSocial?: number;
  dateCreation?: string;
  formeExistenceAlgerie?: string;
  date_naissance?: string;
  autre_info?: string;
  actionnaires: Actionnaire[];
}

export interface InvestisseurCount {
  physique: number;
  moral: number;
  total: number;
}

export interface ProjetFormData {
  titre: string;
  description: string;
  montantInvestissement: number;
  devise: 'DZD' | 'USD' | 'EUR';
  produitsStratégiques: number[];
  financements: FinancementProjet[];
}

// ---- Row for commune grid ----
export interface CommuneRow {
  _id: string;
  communeId: number | null;
  dairaId?: number | null;
  wilayaId?: number | null;
  superficieDemandee: string;
}

export interface ProjetCommuneRow {
  _id: string;
  communeId: number | null;
  superficieAttribuee: string;
}
