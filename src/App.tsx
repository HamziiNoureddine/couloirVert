import { useState, useEffect } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './components/pages/DashboardPage';
import NouvelleDemandeForm from './components/demande/NouvelleDemandeForm';
import DemandesListPage from './components/demande/DemandesListPage';
import DemandeDetailPage from './components/demande/DemandeDetailPage';
import InvestisseurListPage from './components/investisseurs/InvestisseurListPage';
import InvestisseurFormPage from './components/investisseurs/InvestisseurFormPage';
import InvestisseurDetailPage from './components/investisseurs/InvestisseurDetailPage';
import ProjetListPage from './components/projets/ProjetListPage';
import ProjetDetailPage from './components/projets/ProjetDetailPage';
import GeographyPage from './components/geographie/GeographyPage';
import DocumentsPage from './components/documents/DocumentsPage';
import CartePage from './components/carte/CartePage';
import AdministrationPage from './components/administration/AdministrationPage';
import ParametresPage from './components/parametres/ParametresPage';
import type { DemandeFonciere, Investisseur, Projet } from './types';

type PageId = 'dashboard' | 'demandes' | 'demande-detail' | 'nouvelle-demande' | 
             'investisseurs' | 'investisseur-form' | 'investisseur-detail' |
             'projets' | 'projet-detail' |
             'geographie' | 'documents' | 'carte' |
             'administration' | 'parametres';

const PAGE_META: Record<PageId, { title: string; subtitle?: string }> = {
  'dashboard': { title: 'Tableau de Bord', subtitle: 'Vue d\'ensemble de la gestion foncière' },
  'demandes': { title: 'Demandes Foncières', subtitle: 'Consulter et gérer toutes les demandes' },
  'demande-detail': { title: 'Détail de Demande', subtitle: 'Informations et gestion de la demande' },
  'nouvelle-demande': { title: 'Nouvelle Demande Foncière', subtitle: 'Créer une nouvelle demande d\'investissement agricole' },
  'investisseurs': { title: 'Investisseurs', subtitle: 'Gestion des profils investisseurs' },
  'investisseur-form': { title: 'Formulaire Investisseur', subtitle: 'Créer ou modifier un profil investisseur' },
  'investisseur-detail': { title: 'Détail Investisseur', subtitle: 'Profil complet et historique' },
  'projets': { title: 'Projets', subtitle: 'Liste et gestion des projets agricoles' },
  'projet-detail': { title: 'Détail Projet', subtitle: 'Informations détaillées du projet' },
  'geographie': { title: 'Géographie', subtitle: 'Gestion des wilayas, dairas et communes' },
  'documents': { title: 'Documents', subtitle: 'Gestion des fichiers et documents' },
  'carte': { title: 'Carte Interactive', subtitle: 'Localisation géographique des projets' },
  'administration': { title: 'Administration', subtitle: 'Gestion du système' },
  'parametres': { title: 'Paramètres', subtitle: 'Configuration du système' },
};

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <span className="text-2xl">🚧</span>
      </div>
      <h2 className="text-lg font-semibold text-slate-700">{title}</h2>
      <p className="text-sm text-slate-400 mt-2">Cette section est en cours de développement.</p>
    </div>
  );
}

export default function App() {
  // Initialize state from localStorage
  const getInitialPage = (): PageId => {
    const saved = localStorage.getItem('app-current-page');
    return (saved as PageId) || 'dashboard';
  };

  const getInitialDemande = (): DemandeFonciere | undefined => {
    const saved = localStorage.getItem('app-selected-demande');
    return saved ? JSON.parse(saved) : undefined;
  };

  const getInitialInvestisseur = (): Investisseur | undefined => {
    const saved = localStorage.getItem('app-selected-investisseur');
    return saved ? JSON.parse(saved) : undefined;
  };

  const getInitialProjet = (): Projet | undefined => {
    const saved = localStorage.getItem('app-selected-projet');
    return saved ? JSON.parse(saved) : undefined;
  };

  const [page, setPageState] = useState<PageId>(getInitialPage());
  const [editingDemande, setEditingDemande] = useState<DemandeFonciere | undefined>(undefined);
  const [selectedDemande, setSelectedDemandeState] = useState<DemandeFonciere | undefined>(getInitialDemande());
  const [editingInvestisseur, setEditingInvestisseur] = useState<Investisseur | undefined>(undefined);
  const [selectedInvestisseur, setSelectedInvestisseurState] = useState<Investisseur | undefined>(getInitialInvestisseur());
  const [selectedProjet, setSelectedProjetState] = useState<Projet | undefined>(getInitialProjet());
  const [investisseursRefreshKey, setInvestisseursRefreshKey] = useState(0);

  // Persist state to localStorage when it changes
  const setPage = (newPage: PageId) => {
    setPageState(newPage);
    localStorage.setItem('app-current-page', newPage);
  };

  const setSelectedDemande = (demande: DemandeFonciere | undefined) => {
    setSelectedDemandeState(demande);
    if (demande) {
      localStorage.setItem('app-selected-demande', JSON.stringify(demande));
    } else {
      localStorage.removeItem('app-selected-demande');
    }
  };

  const setSelectedInvestisseur = (investisseur: Investisseur | undefined) => {
    setSelectedInvestisseurState(investisseur);
    if (investisseur) {
      localStorage.setItem('app-selected-investisseur', JSON.stringify(investisseur));
    } else {
      localStorage.removeItem('app-selected-investisseur');
    }
  };

  const setSelectedProjet = (projet: Projet | undefined) => {
    setSelectedProjetState(projet);
    if (projet) {
      localStorage.setItem('app-selected-projet', JSON.stringify(projet));
    } else {
      localStorage.removeItem('app-selected-projet');
    }
  };

  const handleNavigate = (id: string) => {
    setPage(id as PageId);
    setEditingDemande(undefined);
    setEditingInvestisseur(undefined);
  };

  // Demandes handlers
  const handleEditDemande = (d: DemandeFonciere) => {
    setEditingDemande(d);
    setPage('nouvelle-demande');
  };

  const handleViewDemande = (d: DemandeFonciere) => {
    setSelectedDemande(d);
    setPage('demande-detail');
  };

  const handleSavedDemande = (_d: DemandeFonciere) => {
    setTimeout(() => setPage('demandes'), 500);
  };

  // Investisseurs handlers
  const handleEditInvestisseur = (inv: Investisseur) => {
    setEditingInvestisseur(inv);
    setPage('investisseur-form');
  };

  const handleViewInvestisseur = (inv: Investisseur) => {
    setSelectedInvestisseur(inv);
    setPage('investisseur-detail');
  };

  const handleSavedInvestisseur = () => {
    setInvestisseursRefreshKey(prev => prev + 1);
    setTimeout(() => setPage('investisseurs'), 500);
  };

  // Projets handlers
  const handleViewProjet = (proj: Projet) => {
    setSelectedProjet(proj);
    setPage('projet-detail');
  };

  const meta = PAGE_META[page];

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;

      case 'nouvelle-demande':
        return (
          <NouvelleDemandeForm
            demande={editingDemande}
            onSaved={handleSavedDemande}
          />
        );

      case 'demandes':
        return (
          <DemandesListPage
            onNew={() => { setEditingDemande(undefined); setPage('nouvelle-demande'); }}
            onEdit={handleEditDemande}
            onView={handleViewDemande}
          />
        );

      case 'demande-detail':
        return (
          <DemandeDetailPage
            demande={selectedDemande}
            onBack={() => setPage('demandes')}
            onEdit={handleEditDemande}
          />
        );

      case 'investisseurs':
        return (
          <InvestisseurListPage
            refreshKey={investisseursRefreshKey}
            onNew={() => { setEditingInvestisseur(undefined); setPage('investisseur-form'); }}
            onEdit={handleEditInvestisseur}
            onView={handleViewInvestisseur}
          />
        );

      case 'investisseur-form':
        return (
          <InvestisseurFormPage
            investisseur={editingInvestisseur}
            onSaved={handleSavedInvestisseur}
            onCancel={() => setPage('investisseurs')}
          />
        );

      case 'investisseur-detail':
        return (
          <InvestisseurDetailPage
            investisseur={selectedInvestisseur}
            onBack={() => setPage('investisseurs')}
            onEdit={handleEditInvestisseur}
          />
        );

      case 'projets':
        return (
          <ProjetListPage
            onView={handleViewProjet}
          />
        );

      case 'projet-detail':
        return (
          <ProjetDetailPage
            projet={selectedProjet}
            onBack={() => setPage('projets')}
          />
        );

      case 'geographie':
        return <GeographyPage />;

      case 'documents':
        return <DocumentsPage />;

      case 'carte':
        return <CartePage />;

      case 'administration':
        return <AdministrationPage />;

      case 'parametres':
        return <ParametresPage />;

      default:
        return null;
    }
  };

  return (
    <ToastProvider>
      <AppLayout
        activeId={page}
        onNavigate={handleNavigate}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
      >
        {renderPage()}
      </AppLayout>
    </ToastProvider>
  );
}
