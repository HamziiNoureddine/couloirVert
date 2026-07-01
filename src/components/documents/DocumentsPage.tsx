import { Plus, Upload, Download, FileText, Trash2 } from 'lucide-react';

export default function DocumentsPage() {
  const documents = [
    { id: 1, nom: 'Étude de faisabilité - CEVITAL.pdf', type: 'PDF', size: '2.4 MB', date: '2024-02-15' },
    { id: 2, nom: 'Plan d\'investissement - AgriSud.docx', type: 'DOCX', size: '1.8 MB', date: '2024-02-10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Upload section */}
      <div className="card p-6 border-2 border-dashed border-slate-300 hover:border-primary-400 transition-colors cursor-pointer">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center mb-4">
            <Upload className="w-7 h-7 text-primary-600" />
          </div>
          <h3 className="font-semibold text-slate-800">Glissez-déposez vos fichiers</h3>
          <p className="text-sm text-slate-500 mt-1">ou cliquez pour parcourir</p>
          <p className="text-xs text-slate-400 mt-2">PDF, DOCX, XLSX jusqu'à 10 MB</p>
        </div>
      </div>

      {/* Documents list */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Documents Récents</h3>
          <button className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            Upload
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {documents.map(doc => (
            <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-800 text-sm">{doc.nom}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{doc.size} • {doc.date}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                  <Download className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
