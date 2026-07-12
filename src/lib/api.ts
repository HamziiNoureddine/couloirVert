// ============================================================
// API Service — connects to Spring Boot backend at /api
// ============================================================
import type {
  DemandeFonciere, DemandeFormData,
  Investisseur, InvestisseurFormData, InvestisseurCount,
  Commune, Wilaya, Daira, Projet,
  ProduitStratégique, SecteurActivite
} from '../types';

const BASE = 'http://localhost:8080/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(msg || `HTTP ${res.status}`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as T;
  // Try to parse JSON, but tolerate empty or non-JSON bodies (some endpoints return 201 with no content)
  try {
    return await res.json();
  } catch (err) {
    return undefined as T;
  }
}

function unwrapList<T>(payload: any): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && Array.isArray(payload.value)) return payload.value as T[];
  return [];
}

// ---- DemandeFoncière ----
export const getDemandes = async () => unwrapList<DemandeFonciere>(await request<any>('/demandes'));
export const getDemandeById = (id: number) => request<DemandeFonciere>(`/demandes/${id}`);
export const createDemande = (data: DemandeFormData) => {
  const payload = { ...data, InvestisseurId: data.investisseurId, communes: data.demandeCommunes };
  return request<DemandeFonciere>('/demandes', { method: 'POST', body: JSON.stringify(payload) });
};
export const updateDemande = (id: number, data: DemandeFormData) => {
  const payload = { ...data, InvestisseurId: data.investisseurId, communes: data.demandeCommunes };
  return request<DemandeFonciere>(`/demandes/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
};
export const deleteDemande = (id: number) =>
  request<void>(`/demandes/${id}`, { method: 'DELETE' });

// ---- Investisseur ----
export const getInvestisseurs = async () => unwrapList<Investisseur>(await request<any>('/investisseurs'));
export const getInvestisseurById = (id: number) => request<Investisseur>(`/investisseurs/${id}`);
export const createInvestisseur = (data: InvestisseurFormData) => {
  // Convertir les chaînes vides en null
  const payload = {
    ...data,
    secteursActivite: data.secteursActivite || [],
    adresse: data.adresse?.trim() || null,
    email: data.email?.trim() || null,
    telephone: data.telephone?.trim() || null,
  };
  return request<Investisseur>('/investisseurs', { method: 'POST', body: JSON.stringify(payload) });
};
export const updateInvestisseur = (id: number, data: InvestisseurFormData) => {
 
  const payload = {
    id, // Crucial pour que JPA/Hibernate reconnaisse qu'il s'agit d'une mise à jour
    ...data,
    secteursActivite: data.secteursActivite || [],
    adresse: data.adresse?.trim() || null,
    email: data.email?.trim() || null,
    telephone: data.telephone?.trim() || null,
  };
  return request<Investisseur>(`/investisseurs/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
};
export const deleteInvestisseur = (id: number) =>
  request<void>(`/investisseurs/${id}`, { method: 'DELETE' });
export const getInvestisseurCountByType = () =>
  request<InvestisseurCount>('/investisseurs/count/by-type');

// ---- Secteur d'Activité ----
export const getSecteurs = async () => unwrapList<SecteurActivite>(await request<any>('/secteurs-activite'));
export const getSecteurById = (id: number) => request<SecteurActivite>(`/secteurs-activite/${id}`);
export const createSecteur = (data: SecteurActivite) =>
  request<SecteurActivite>('/secteurs-activite', { method: 'POST', body: JSON.stringify(data) });
export const updateSecteur = (id: number, data: SecteurActivite) =>
  request<SecteurActivite>(`/secteurs-activite/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteSecteur = (id: number) =>
  request<void>(`/secteurs-activite/${id}`, { method: 'DELETE' });

// ---- Commune ----
export const getCommunes = async () => unwrapList<Commune>(await request<any>('/communes'));
export const getWilayaCommunes = async (wilayaId: number) => unwrapList<Commune>(await request<any>(`/wilayas/${wilayaId}/communes`));

// ---- Wilaya ----
export const getWilayas = async () => unwrapList<Wilaya>(await request<any>('/wilayas'));

// ---- Daira ----
export const getDairas = async (wilayaId: number) => unwrapList<Daira>(await request<any>(`/wilayas/${wilayaId}/dairas`));

// ---- Projet ----
export const getProjets = async () => unwrapList<Projet>(await request<any>('/projets'));
export const getProjetById = (id: number) => request<Projet>(`/projets/${id}`);
export const createProjet = (data: any) =>
  request<Projet>('/projets', { method: 'POST', body: JSON.stringify(data) });

// ---- Produits Stratégiques ----
export const getProduitsStratégiques = async () => unwrapList<ProduitStratégique>(await request<any>('/produits-strategiques'));

// ---- Geography Management (Admin) ----
export const updateWilaya = (id: number, data: any) =>
  request<Wilaya>(`/wilayas/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const updateDaira = (id: number, data: any) =>
  request<Daira>(`/dairas/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const updateCommune = (id: number, data: any) =>
  request<Commune>(`/communes/${id}`, { method: 'PUT', body: JSON.stringify(data) });

// Mock data removed — frontend now relies on the backend API only.

// ---- Generate demand number ----
export function generateNumeroDemande(): string {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(Math.random() * 900) + 100);
  return `DEM-${year}-${seq}`;
}
