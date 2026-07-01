import { Settings, Users, BarChart3, Lock } from 'lucide-react';

export default function AdministrationPage() {
  const sections = [
    {
      title: 'Utilisateurs',
      description: 'Gérer les utilisateurs et leurs permissions',
      icon: Users,
      items: ['Créer utilisateur', 'Modifier permissions', 'Activer/Désactiver']
    },
    {
      title: 'Rapport d\'Activité',
      description: 'Consulter les statistiques et rapports',
      icon: BarChart3,
      items: ['Demandes traitées', 'Projets actifs', 'Investisseurs']
    },
    {
      title: 'Sécurité',
      description: 'Gérer les paramètres de sécurité',
      icon: Lock,
      items: ['Sauvegarde', 'Logs d\'accès', 'Authentification']
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid lg:grid-cols-2 gap-6">
        {sections.map((section, i) => (
          <div key={i} className="card p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                <section.icon className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">{section.title}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{section.description}</p>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200">
              {section.items.map((item, j) => (
                <button
                  key={j}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
