import { Settings, Mail, Bell, Eye, Lock } from 'lucide-react';

export default function ParametresPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="max-w-2xl space-y-6">
        {/* Paramètres Généraux */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-800">Paramètres Généraux</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Fuseau horaire</label>
              <select className="form-input w-full">
                <option>Africa/Algiers (UTC+1)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Langue</label>
              <select className="form-input w-full">
                <option>Français</option>
                <option>Arabe</option>
                <option>Anglais</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Devise par défaut</label>
              <select className="form-input w-full">
                <option>DZD - Dinar Algérien</option>
                <option>USD - Dollar US</option>
                <option>EUR - Euro</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-800">Notifications</h2>
          </div>

          <div className="space-y-3">
            {[
              'Demandes soumises',
              'Demandes approuvées',
              'Demandes rejetées',
              'Projets créés',
              'Mises à jour système'
            ].map((notif, i) => (
              <label key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                <span className="text-sm text-slate-700">{notif}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Confidentialité */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-800">Sécurité et Confidentialité</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <span className="text-sm font-medium text-slate-700">Authentification à deux facteurs</span>
              <button className="px-4 py-2 rounded-lg text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors">
                Activer
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <span className="text-sm font-medium text-slate-700">Changer le mot de passe</span>
              <button className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Modifier
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <span className="text-sm font-medium text-slate-700">Historique des connexions</span>
              <button className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Voir
              </button>
            </div>
          </div>
        </div>

        {/* À propos */}
        <div className="card p-6 bg-gradient-to-br from-primary-50 to-forest-50">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">À propos de Couloir Vert</h2>
          <p className="text-sm text-slate-600 mb-4">
            Couloir Vert est une plateforme de gestion des investissements agricoles et des demandes foncières en Algérie.
          </p>
          <div className="space-y-2 text-sm text-slate-600">
            <p><strong>Version:</strong> 1.0.0</p>
            <p><strong>Dernière mise à jour:</strong> {new Date().toLocaleDateString('fr-DZ')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
