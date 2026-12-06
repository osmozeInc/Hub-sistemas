import { AlertCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  MANUAL_TOOLS,
  MONITORING_GROUPS,
  MONITORING_ITEMS,
  MONITORING_META,
  formatDateTime
} from '../lib/monitoring';

const ModeBadge = ({ itemKey }) => {
  const manual = MANUAL_TOOLS.includes(itemKey);
  return (
    <span
      className={`px-1.5 py-px rounded text-[9px] font-semibold uppercase tracking-wider border ${
        manual
          ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
      }`}
    >
      {manual ? 'Manual' : 'Auditoria'}
    </span>
  );
};

// Aba "Saúde & SEO" do editor: liga e desliga cada item, por grupo ou tudo de uma vez
export function MonitoringSettings({ monitoring, onChange }) {
  const setItems = (items, value) => {
    const next = { ...monitoring };
    items.forEach((key) => {
      next[key] = value;
    });
    onChange(next);
  };

  const allOn = MONITORING_ITEMS.every((key) => monitoring[key]);
  const allOff = MONITORING_ITEMS.every((key) => !monitoring[key]);
  const shortcutClass =
    'px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-[11px] text-slate-200 hover:text-cyan-200 transition disabled:opacity-40 disabled:pointer-events-none';

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">Itens monitorados</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Item desligado não é auditado, não gera pendência e não aparece no painel, no link do cliente nem nos filtros.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={() => setItems(MONITORING_ITEMS, true)} disabled={allOn} className={shortcutClass}>
            Ligar tudo
          </button>
          <button type="button" onClick={() => setItems(MONITORING_ITEMS, false)} disabled={allOff} className={shortcutClass}>
            Desligar tudo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {MONITORING_GROUPS.map((group) => {
          const groupOn = group.items.every((key) => monitoring[key]);
          return (
            <div key={group.id} className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">{group.label}</span>
                {group.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems(group.items, !groupOn)}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 transition"
                  >
                    {groupOn ? 'Desligar grupo' : 'Ligar grupo'}
                  </button>
                )}
              </div>

              {group.items.map((key) => (
                <label key={key} className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(monitoring[key])}
                    onChange={(e) => setItems([key], e.target.checked)}
                    className="mt-0.5 accent-cyan-400"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white">
                      {MONITORING_META[key].label}
                      <ModeBadge itemKey={key} />
                    </span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">{MONITORING_META[key].desc}</span>
                  </span>
                </label>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Linha do painel: GA4, robots.txt e sitemap só mostram o resultado da auditoria; Clarity e GSC alternam no clique
export function MonitoringToolRow({ itemKey, health, canEdit, onToggle }) {
  const meta = MONITORING_META[itemKey];
  const isManual = MANUAL_TOOLS.includes(itemKey);
  const interactive = isManual && canEdit;
  const isActive = Boolean(health?.tools?.[itemKey]);
  const checkedAt = formatDateTime(health?.checkedAt?.[itemKey]);
  const error = health?.errors?.[itemKey];
  const clarityUrl = itemKey === 'clarity' ? health?.clarityUrl?.trim() : '';
  const sitemapUrl = itemKey === 'sitemap' && isActive ? health?.sitemapUrl : '';

  let detail;
  if (isManual) {
    detail = checkedAt
      ? `Detectado pela auditoria em ${checkedAt}`
      : interactive
      ? 'Manual · clique para alternar'
      : 'Marcação manual';
  } else {
    detail = checkedAt ? `Verificado pela auditoria em ${checkedAt}` : 'Aguardando a primeira auditoria';
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(itemKey);
    }
  };

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? () => onToggle(itemKey) : undefined}
      onKeyDown={interactive ? handleKeyDown : undefined}
      className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
        interactive ? 'cursor-pointer' : 'cursor-default'
      } ${
        isActive
          ? `bg-emerald-950/20 border-emerald-500/25 ${interactive ? 'hover:border-emerald-400/50' : ''}`
          : `bg-rose-950/20 border-rose-500/25 ${interactive ? 'hover:border-rose-400/50' : ''}`
      }`}
    >
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs font-medium text-slate-200 flex flex-wrap items-center gap-1.5">
          {meta.label}
          <ModeBadge itemKey={itemKey} />
        </p>
        <p className="text-[10px] text-slate-400">{detail}</p>
        {sitemapUrl && (
          <a
            href={sitemapUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            title={sitemapUrl}
            className="block text-[10px] font-mono text-cyan-300/80 hover:text-cyan-200 truncate"
          >
            {sitemapUrl}
          </a>
        )}
        {error && <p className="text-[10px] text-amber-300">Última verificação falhou: {error}</p>}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {clarityUrl && (
          <a
            href={clarityUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Abrir painel no Microsoft Clarity"
            className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-cyan-200 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <div
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border ${
            isActive
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
          }`}
        >
          {isActive ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
          <span>{isActive ? 'Ativo' : 'Pendente'}</span>
        </div>
      </div>
    </div>
  );
}
