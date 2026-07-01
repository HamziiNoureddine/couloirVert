import { Map, Loader2 } from 'lucide-react';

export default function CartePage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card p-6 text-center">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center mb-4">
            <Map className="w-7 h-7 text-primary-600" />
          </div>
          <h3 className="font-semibold text-slate-800">Carte Interactive</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            La carte interactive Google Maps pour la localisation des projets et demandes foncières est en cours de développement.
          </p>
          <div className="mt-6 flex items-center gap-2 text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Chargement...</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h4 className="font-semibold text-slate-800 text-sm mb-3">Fonctionnalités</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              Déposer des pins sur la carte
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              Récupérer latitude/longitude
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              Récupérer l'adresse
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              Visualiser les projets
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
