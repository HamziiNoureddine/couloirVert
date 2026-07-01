import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, ChevronDown, Check, Plus, Trash2, MapPin, Map, Layers } from 'lucide-react';
import type { Commune, CommuneRow } from '../types';

interface Props {
  rows: CommuneRow[];
  communes: Commune[];
  onChange: (rows: CommuneRow[]) => void;
  errors?: Record<string, string>;
}

// Generate stable local ID
const uid = () => crypto.randomUUID().slice(0, 8);

const EMPTY_ROW = (): CommuneRow => ({
  _id: uid(),
  communeId: null,
  superficieDemandee: '',
});

function getCommune(communes: Commune[], id: number | null): Commune | null {
  if (id === null) return null;
  return communes.find(c => c.id === id) ?? null;
}

export default function CommuneGrid({ rows, communes, onChange, errors = {} }: Props) {
  const tableRef = useRef<HTMLTableElement>(null);

  const addRow = () => onChange([...rows, EMPTY_ROW()]);

  const removeRow = useCallback((id: string) => {
    onChange(rows.filter(r => r._id !== id));
  }, [rows, onChange]);

  const updateRow = useCallback((id: string, patch: Partial<CommuneRow>) => {
    onChange(rows.map(r => r._id === id ? { ...r, ...patch } : r));
  }, [rows, onChange]);

  // Build select options, filtering already-selected communes (avoid duplicates)
  const usedIds = new Set(rows.map(r => r.communeId).filter(Boolean));

  const totalSuperficie = rows.reduce((sum, r) => {
    const v = parseFloat(r.superficieDemandee);
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  // Tab to next cell in same row, then next row
  const handleKeyDown = (
    e: React.KeyboardEvent,
    rowIndex: number,
    colType: 'commune' | 'superficie'
  ) => {
    if (e.key === 'Tab') {
      if (colType === 'superficie' && rowIndex === rows.length - 1 && !e.shiftKey) {
        e.preventDefault();
        addRow();
        setTimeout(() => {
          const cells = tableRef.current?.querySelectorAll<HTMLElement>('[data-commune-select]');
          cells?.[rowIndex + 1]?.click();
        }, 50);
      }
    }
    if (e.key === 'Enter' && colType === 'superficie') {
      e.preventDefault();
      if (rowIndex === rows.length - 1) addRow();
    }
  };

  return (
    <div className="space-y-3">
      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table ref={tableRef} className="w-full text-sm">
            {/* Sticky header */}
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-[160px]">
                  <div className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" />Wilaya</div>
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-[160px]">
                  <div className="flex items-center gap-1.5"><Map className="w-3.5 h-3.5" />Daïra</div>
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-[200px]">
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />Commune</div>
                </th>
                <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-[140px]">
                  Sup. Demandée (ha)
                </th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">Aucune commune ajoutée</p>
                        <p className="text-xs text-slate-400 mt-0.5">Cliquez sur "Ajouter une commune" pour commencer</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
            
                  const commune = getCommune(communes, row.communeId);
                  // derive current wilaya/daira from row or selected commune
                  const currentWilayaId = row.wilayaId ?? commune?.daira?.wilaya?.id ?? null;
                  const currentDairaId = row.dairaId ?? commune?.daira?.id ?? null;
                  const rowError = errors[row._id];
                  // Filter out already used communes, but include current row's commune
                  const availableCommunes = communes
                    .filter(c => (!usedIds.has(c.id) || c.id === row.communeId))
                    .filter(c => currentDairaId ? (c.daira?.id === currentDairaId) : true);

                  // build wilaya list and daira list
                  const wilayas = Array.from(new globalThis.Map(
                    communes
                      .map(c => c.daira?.wilaya)
                      .filter(Boolean)
                      .map(w => [w!.id, w!])
                  ).values());
                  const dairas = Array.from(new globalThis.Map(
                    communes
                      .filter(c => c.daira?.wilaya?.id === currentWilayaId)
                      .map(c => c.daira)
                      .filter(Boolean)
                      .map(d => [d!.id, d!])
                  ).values());

                  return (
                    <tr
                      key={row._id}
                      className={`border-b border-slate-100 transition-colors group ${rowError ? 'bg-red-50/50' : 'hover:bg-primary-50/30'}`}
                    >
                      {/* Wilaya selector */}
                      <td className="px-3 py-2">
                        <select
                          value={currentWilayaId ?? ''}
                          onChange={e => {
                            const val = e.target.value ? Number(e.target.value) : null;
                            updateRow(row._id, { wilayaId: val, dairaId: null, communeId: null });
                          }}
                          className="form-input text-sm w-full"
                        >
                          <option value="">Choisir…</option>
                          {wilayas.map(w => (
                            <option key={w.id} value={w.id}>{w.nom}</option>
                          ))}
                        </select>
                      </td>

                      {/* Daïra selector */}
                      <td className="px-3 py-2">
                        <select
                          value={currentDairaId ?? ''}
                          onChange={e => {
                            const val = e.target.value ? Number(e.target.value) : null;
                            updateRow(row._id, { dairaId: val, communeId: null });
                          }}
                          disabled={!currentWilayaId}
                          className="form-input text-sm w-full"
                        >
                          <option value="">{currentWilayaId ? 'Choisir…' : 'Sélectionnez une wilaya'}</option>
                          {dairas.map(d => (
                            <option key={d.id} value={d.id}>{d.nom}</option>
                          ))}
                        </select>
                      </td>

                      {/* Commune selector */}
                      <td className="px-3 py-2">
                        <CommuneCombobox
                          communes={availableCommunes}
                          value={row.communeId}
                          onChange={id => {
                            const c = communes.find(x => x.id === id) ?? null;
                            updateRow(row._id, { communeId: id, dairaId: c?.daira?.id ?? null, wilayaId: c?.daira?.wilaya?.id ?? null });
                          }}
                          hasError={!!rowError}
                          tabIndex={(idx * 2) + 1}
                          onKeyDown={e => handleKeyDown(e, idx, 'commune')}
                        />
                      </td>

                      {/* Superficie */}
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.superficieDemandee}
                          onChange={e => updateRow(row._id, { superficieDemandee: e.target.value })}
                          onKeyDown={e => handleKeyDown(e, idx, 'superficie')}
                          tabIndex={(idx * 2) + 2}
                          placeholder="0.00"
                          className={`w-full text-right px-2.5 py-1.5 border rounded-lg text-sm outline-none transition-all
                            focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20
                            ${rowError ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                        />
                      </td>

                      {/* Delete */}
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          onClick={() => removeRow(row._id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add row button */}
      <button
        type="button"
        onClick={addRow}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-all duration-150 border border-dashed border-primary-300 hover:border-primary-400 w-full justify-center"
      >
        <Plus className="w-4 h-4" />
        Ajouter une commune
      </button>

      {/* Summary card */}
      {rows.length > 0 && (
        <div className="bg-gradient-to-r from-primary-600 to-forest-600 rounded-xl p-5 text-white animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-xs font-semibold uppercase tracking-wider">Superficie Totale Demandée</p>
              <p className="text-3xl font-bold mt-1 tabular-nums">
                {totalSuperficie.toLocaleString('fr-DZ', { maximumFractionDigits: 2 })}
                <span className="text-lg font-normal text-primary-200 ml-1.5">ha</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-primary-100 text-xs font-semibold uppercase tracking-wider">Communes</p>
              <p className="text-3xl font-bold mt-1">{rows.filter(r => r.communeId !== null).length}</p>
            </div>
          </div>
          {rows.length > 1 && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {rows.filter(r => r.communeId !== null).map(r => {
                const c = getCommune(communes, r.communeId);
                const v = parseFloat(r.superficieDemandee) || 0;
                const pct = totalSuperficie > 0 ? (v / totalSuperficie) * 100 : 0;
                return c ? (
                  <div key={r._id} className="bg-white/10 rounded-lg px-3 py-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium truncate">{c.nom}</span>
                      <span className="text-primary-200 shrink-0 ml-2">{pct.toFixed(0)}%</span>
                    </div>
                    <div className="mt-1.5 bg-white/20 rounded-full h-1.5">
                      <div
                        className="bg-white rounded-full h-1.5 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---- Lightweight inline commune combobox ----
// ---- Lightweight inline commune combobox ----

interface ComboboxProps {
  communes: Commune[];
  value: number | null;
  onChange: (id: number | null) => void;
  hasError?: boolean;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}

function CommuneCombobox({ communes, value, onChange, hasError, tabIndex, onKeyDown }: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = communes.find(c => c.id === value) ?? null;
  const filtered = query
    ? communes.filter(c =>
        c.nom.toLowerCase().includes(query.toLowerCase()) ||
        (c.daira?.nom ?? '').toLowerCase().includes(query.toLowerCase()) ||
        (c.daira?.wilaya?.nom ?? '').toLowerCase().includes(query.toLowerCase())
      )
    : communes;

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) { setOpen(false); setQuery(''); }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        data-commune-select
        tabIndex={tabIndex}
        onKeyDown={onKeyDown}
        onClick={() => { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 30); }}
        className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 bg-white border rounded-lg text-sm text-left transition-all outline-none
          ${open ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-slate-200 hover:border-slate-300'}
          ${hasError ? 'border-red-400 ring-2 ring-red-400/20' : ''}
        `}
      >
        <span className="flex-1 truncate">
          {selected
            ? <span className="font-medium text-slate-800">{selected.nom}</span>
            : <span className="text-slate-400">Choisir…</span>
          }
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden animate-fade-in" style={{ minWidth: 240 }}>
          <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Filtrer communes…"
              className="flex-1 text-xs outline-none text-slate-700 placeholder:text-slate-400 bg-transparent"
            />
          </div>
          <div className="max-h-48 overflow-y-auto custom-scrollbar">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">Aucun résultat</div>
            ) : (
              filtered.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { onChange(c.id); setOpen(false); setQuery(''); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs transition-colors
                    ${c.id === value ? 'bg-primary-50 text-primary-700' : 'hover:bg-slate-50 text-slate-700'}`}
                >
                  <div className="flex-1 min-w-0">
                    <span className="font-medium">{c.nom}</span>
                    <span className="text-slate-400 ml-2">{c.daira?.nom ?? '—'} · {c.daira?.wilaya?.nom ?? '—'}</span>
                  </div>
                  {c.id === value && <Check className="w-3.5 h-3.5 text-primary-600 shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
