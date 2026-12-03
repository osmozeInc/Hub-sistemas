import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Users, Plus, Search, Edit3, Trash2, X, Save, MessageCircle, AtSign, ExternalLink,
  Clock, Layers, ChevronDown, ChevronRight, CheckCircle2, AlertCircle, Zap
} from 'lucide-react';
import { API_BASE, apiFetch } from '../lib/api';

// Funil fixo de leads (espelha Lead::STAGES no backend)
const LEAD_STAGES = [
  { id: 'prospeccao', label: 'Prospecção', short: 'Prospecção', dot: 'bg-slate-400', chip: 'bg-slate-400/20 text-slate-100 border-slate-300/40' },
  { id: 'contato', label: 'Em Contato', short: 'Contato', dot: 'bg-cyan-400', chip: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' },
  { id: 'proposta', label: 'Proposta', short: 'Proposta', dot: 'bg-amber-400', chip: 'bg-amber-500/20 text-amber-200 border-amber-400/50' },
  { id: 'cliente_ativo', label: 'Cliente Ativo', short: 'Cliente', dot: 'bg-emerald-400', chip: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50' },
  { id: 'perdido', label: 'Perdido', short: 'Perdido', dot: 'bg-rose-400', chip: 'bg-rose-500/20 text-rose-200 border-rose-400/50' }
];

// Mesma regra do backend: entrar nesses estágios registra o último contato
const CONTACT_STAGES = ['contato', 'proposta'];
const LEAD_FIELDS = ['name', 'company', 'niche', 'whatsapp', 'instagram', 'current_link', 'origin', 'stage', 'notes'];
const ORIGIN_SUGGESTIONS = ['Instagram', 'Meta Ads', 'Google Maps', 'Indicação', 'WhatsApp'];
const NICHE_SUGGESTIONS = ['Clínica', 'Personal', 'Advocacia'];
const EMPTY_QUICK_LEAD = { name: '', whatsapp: '', instagram: '', niche: '', origin: '', company: '', current_link: '' };

// text-base no mobile evita o zoom automático do iOS ao focar o campo
const INPUT_CLASS =
  'w-full min-w-0 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-base lg:text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400';
const LABEL_CLASS = 'block text-[10px] uppercase tracking-wider text-slate-400 mb-1';

// ============================================================================
// HELPERS: LINKS DE SAÍDA, DATAS E PAYLOAD
// ============================================================================
const foldText = (value) =>
  String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Prefixa https:// quando o link vier sem protocolo
const normalizeUrl = (raw) => {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : `https://${value.replace(/^\/+/, '')}`;
};

const getLinkLabel = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

// wa.me exige DDI: número BR sem DDI (DDD + 8/9 dígitos) recebe o 55
const getWhatsappUrl = (raw) => {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  let digits = value.replace(/\D/g, '');
  if (digits.length < 8) {
    return /wa\.me|whatsapp\.com/i.test(value) ? normalizeUrl(value) : '';
  }
  if (!value.startsWith('+')) {
    digits = digits.replace(/^0+/, '');
    if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  }
  return `https://wa.me/${digits}`;
};

// Aceita @perfil, perfil puro ou URL completa (instagram.com/perfil?igsh=...)
const getInstagramLink = (raw) => {
  const value = String(raw ?? '').trim();
  if (!value) return null;
  const urlMatch = value.match(/instagram\.com\/([^?#\s]*)/i);
  const segments = (urlMatch ? urlMatch[1] : value).split('/').filter(Boolean);
  if (segments[0]?.toLowerCase() === 'stories') segments.shift();
  const handle = (segments[0] || '').replace(/^@+/, '').replace(/[^\w.]/g, '');
  if (!handle || ['p', 'reel', 'reels', 'tv', 'explore'].includes(handle.toLowerCase())) {
    return urlMatch ? { url: normalizeUrl(value), label: 'Instagram' } : null;
  }
  return { url: `https://instagram.com/${handle}`, label: handle };
};

const pad2 = (n) => String(n).padStart(2, '0');

const toDateInputValue = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const nowIso = () => new Date().toISOString();
const todayInputValue = () => toDateInputValue(new Date());

// Hoje usa o horário atual; outros dias usam meio-dia local para o fuso não virar a data
const dateInputToIso = (value) => {
  if (!value) return null;
  if (value === todayInputValue()) return nowIso();
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12).toISOString();
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const formatLastContact = (iso) => {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (days === 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days > 1 && days < 30) return `há ${days} dias`;
  return `em ${date.toLocaleDateString('pt-BR')}`;
};

// Strings vazias viram null para não gravar campos em branco
const cleanPayload = (fields) =>
  Object.fromEntries(
    Object.entries(fields).map(([key, value]) => {
      const text = typeof value === 'string' ? value.trim() : value;
      return [key, text === '' ? null : text];
    })
  );

const readJson = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || fallbackMessage);
  return data;
};

const toDraft = (lead) => {
  const contactDate = toDateInputValue(lead.last_contact_at);
  return {
    id: lead.id,
    name: lead.name ?? '',
    company: lead.company ?? '',
    niche: lead.niche ?? '',
    whatsapp: lead.whatsapp ?? '',
    instagram: lead.instagram ?? '',
    current_link: lead.current_link ?? '',
    origin: lead.origin ?? '',
    stage: lead.stage || 'prospeccao',
    notes: lead.notes ?? '',
    initialStage: lead.stage || 'prospeccao',
    lastContactDate: contactDate,
    initialContactDate: contactDate
  };
};

// ============================================================================
// SUBCOMPONENTES
// ============================================================================
function Field({ label, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className={LABEL_CLASS}>{label}</span>
      {children}
    </label>
  );
}

// Troca de estágio em 1 toque
function StagePicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-5 gap-1" role="group" aria-label="Estágio do lead">
      {LEAD_STAGES.map((stage) => (
        <button
          key={stage.id}
          type="button"
          onClick={() => onChange(stage.id)}
          aria-pressed={value === stage.id}
          title={stage.label}
          className={`min-w-0 px-1 py-2 rounded-lg border text-[10px] sm:text-[11px] font-semibold truncate transition ${
            value === stage.id
              ? stage.chip
              : 'bg-white/[0.03] text-slate-500 border-white/10 hover:text-slate-200 hover:bg-white/[0.06]'
          }`}
        >
          {stage.short}
        </button>
      ))}
    </div>
  );
}

function LeadCard({ lead, linkedProjects, canDelete, onStageChange, onWhatsappClick, onEdit, onDelete, onOpenProject }) {
  const whatsappUrl = getWhatsappUrl(lead.whatsapp);
  const instagram = getInstagramLink(lead.instagram);
  const currentLink = normalizeUrl(lead.current_link);
  const lastContact = formatLastContact(lead.last_contact_at);
  const details = [lead.company !== lead.name ? lead.company : null, lead.niche, lead.origin].filter(Boolean);

  return (
    <article className="p-3.5 sm:p-4 rounded-xl bg-black/45 border border-white/10 hover:border-cyan-400/30 transition flex flex-col gap-3 text-left">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white truncate">{lead.name}</h3>
          {details.length > 0 && (
            <p className="text-[11px] text-slate-400 truncate mt-0.5">{details.join(' · ')}</p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            title="Editar lead"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-cyan-300 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Excluir lead"
              className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/10 text-slate-400 hover:text-rose-400 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <StagePicker value={lead.stage} onChange={onStageChange} />

      {(whatsappUrl || instagram || currentLink) && (
        <div className="flex flex-wrap gap-1.5">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={onWhatsappClick}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          )}
          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 text-cyan-200 text-[11px] font-medium flex items-center gap-1.5 min-w-0 transition"
            >
              <AtSign className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[140px]">{instagram.label}</span>
            </a>
          )}
          {currentLink && (
            <a
              href={currentLink}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] flex items-center gap-1.5 min-w-0 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[140px]">{getLinkLabel(currentLink)}</span>
            </a>
          )}
        </div>
      )}

      {lead.notes && (
        <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 whitespace-pre-line">{lead.notes}</p>
      )}

      {(linkedProjects.length > 0 || lastContact) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/5">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {linkedProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                title="Abrir projeto"
                className="px-2 py-0.5 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/25 text-[10px] text-indigo-200 flex items-center gap-1 max-w-[180px] transition"
              >
                <Layers className="w-3 h-3 shrink-0" />
                <span className="truncate">{project.title}</span>
              </button>
            ))}
          </div>
          {lastContact && (
            <span
              className="text-[10px] text-slate-500 flex items-center gap-1 shrink-0"
              title={new Date(lead.last_contact_at).toLocaleString('pt-BR')}
            >
              <Clock className="w-3 h-3" />
              <span>Último contato {lastContact}</span>
            </span>
          )}
        </div>
      )}
    </article>
  );
}

// ============================================================================
// MÓDULO: LEADS & CLIENTES (APENAS ADMIN · CRIAR/EDITAR LIBERADO NO CELULAR)
// ============================================================================
export default function LeadsModule({
  leads,
  setLeads,
  projects,
  canDelete,
  setConfirmDialog,
  onLeadDeleted,
  onOpenProject
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [quickLead, setQuickLead] = useState(EMPTY_QUICK_LEAD);
  const [showQuickDetails, setShowQuickDetails] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [draftLead, setDraftLead] = useState(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const feedbackTimer = useRef(null);
  // Sequência por lead: ignora respostas atrasadas quando o estágio é trocado várias vezes seguidas
  const patchSeq = useRef({});

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const showFeedback = (type, text) => {
    clearTimeout(feedbackTimer.current);
    setFeedback({ type, text });
    feedbackTimer.current = setTimeout(() => setFeedback(null), 3500);
  };

  const projectsByLead = useMemo(() => {
    const map = new Map();
    projects.forEach((project) => {
      if (project.lead_id == null) return;
      const key = Number(project.lead_id);
      map.set(key, [...(map.get(key) || []), project]);
    });
    return map;
  }, [projects]);

  const searchedLeads = useMemo(() => {
    const sorted = [...leads].sort((a, b) => b.id - a.id);
    const term = foldText(searchQuery.trim());
    if (!term) return sorted;
    return sorted.filter((lead) => {
      const linkedTitles = (projectsByLead.get(lead.id) || []).map((p) => p.title);
      const haystack = [lead.name, lead.company, lead.niche, lead.origin, lead.instagram, lead.whatsapp, lead.notes, ...linkedTitles];
      return foldText(haystack.join(' ')).includes(term);
    });
  }, [leads, searchQuery, projectsByLead]);

  const stageCounts = useMemo(() => {
    const counts = { all: searchedLeads.length };
    searchedLeads.forEach((lead) => {
      counts[lead.stage] = (counts[lead.stage] || 0) + 1;
    });
    return counts;
  }, [searchedLeads]);

  const visibleLeads =
    stageFilter === 'all' ? searchedLeads : searchedLeads.filter((lead) => lead.stage === stageFilter);

  const nicheOptions = useMemo(
    () => Array.from(new Set([...NICHE_SUGGESTIONS, ...leads.map((l) => l.niche).filter(Boolean)])),
    [leads]
  );
  const originOptions = useMemo(
    () => Array.from(new Set([...ORIGIN_SUGGESTIONS, ...leads.map((l) => l.origin).filter(Boolean)])),
    [leads]
  );

  const handleQuickCreate = (e) => {
    e.preventDefault();
    const name = quickLead.name.trim();
    if (!name || isCreating) return;
    setIsCreating(true);

    apiFetch(`${API_BASE}/leads`, {
      method: 'POST',
      body: JSON.stringify(cleanPayload({ ...quickLead, name }))
    })
      .then((res) => readJson(res, 'Erro ao salvar lead'))
      .then((created) => {
        setLeads((prev) => [created, ...prev]);
        // Mantém a origem para agilizar capturas em sequência no mesmo canal
        setQuickLead({ ...EMPTY_QUICK_LEAD, origin: quickLead.origin });
        if (stageFilter !== 'all' && stageFilter !== created.stage) setStageFilter('all');
        if (searchQuery) setSearchQuery('');
        showFeedback('ok', `Lead "${created.name}" salvo.`);
      })
      .catch((err) => showFeedback('err', err.message))
      .finally(() => setIsCreating(false));
  };

  // Atualização otimista: aplica na hora e reconcilia com a resposta do servidor
  const patchLead = (lead, changes, optimisticExtra = {}) => {
    const seq = (patchSeq.current[lead.id] || 0) + 1;
    patchSeq.current[lead.id] = seq;
    const isLatest = () => patchSeq.current[lead.id] === seq;

    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, ...changes, ...optimisticExtra } : l)));

    apiFetch(`${API_BASE}/leads/${lead.id}`, { method: 'PATCH', body: JSON.stringify(changes) })
      .then((res) => readJson(res, 'Erro ao atualizar lead'))
      .then((saved) => {
        if (isLatest()) setLeads((prev) => prev.map((l) => (l.id === saved.id ? saved : l)));
      })
      .catch((err) => {
        if (isLatest()) setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
        showFeedback('err', err.message);
      });
  };

  const handleStageChange = (lead, stage) => {
    if (lead.stage === stage) return;
    const contactNow = CONTACT_STAGES.includes(stage) ? { last_contact_at: nowIso() } : {};
    patchLead(lead, { stage }, contactNow);
  };

  // Abrir o WhatsApp do lead conta como contato (sem mudar o estágio)
  const registerWhatsappContact = (lead) => {
    if (toDateInputValue(lead.last_contact_at) === todayInputValue()) return;
    patchLead(lead, { last_contact_at: nowIso() });
  };

  const updateDraft = (key, value) => setDraftLead((prev) => ({ ...prev, [key]: value }));

  const handleSaveDraft = (e) => {
    e.preventDefault();
    if (!draftLead || !draftLead.name.trim() || isSavingDraft) return;

    const payload = cleanPayload(Object.fromEntries(LEAD_FIELDS.map((key) => [key, draftLead[key]])));
    // Só envia a data se foi alterada à mão; assim a troca de estágio ainda registra o contato sozinha
    if (draftLead.lastContactDate !== draftLead.initialContactDate) {
      payload.last_contact_at = dateInputToIso(draftLead.lastContactDate);
    }

    const leadId = draftLead.id;
    setIsSavingDraft(true);
    apiFetch(`${API_BASE}/leads/${leadId}`, { method: 'PATCH', body: JSON.stringify(payload) })
      .then((res) => readJson(res, 'Erro ao salvar lead'))
      .then((saved) => {
        patchSeq.current[leadId] = (patchSeq.current[leadId] || 0) + 1;
        setLeads((prev) => prev.map((l) => (l.id === saved.id ? saved : l)));
        setDraftLead(null);
        showFeedback('ok', 'Lead atualizado.');
      })
      .catch((err) => showFeedback('err', err.message))
      .finally(() => setIsSavingDraft(false));
  };

  const requestDeleteLead = (lead) => {
    if (!canDelete) return;
    setConfirmDialog({
      title: 'Excluir lead',
      description: `Deseja remover "${lead.name}" permanentemente? Projetos vinculados continuam existindo, apenas sem o vínculo.`,
      confirmLabel: 'Excluir lead',
      onConfirm: () => {
        apiFetch(`${API_BASE}/leads/${lead.id}`, { method: 'DELETE' })
          .then((res) => readJson(res, 'Erro ao excluir lead'))
          .then(() => {
            setLeads((prev) => prev.filter((l) => l.id !== lead.id));
            onLeadDeleted(lead.id);
            setDraftLead((current) => (current?.id === lead.id ? null : current));
            showFeedback('ok', 'Lead excluído.');
          })
          .catch((err) => showFeedback('err', err.message));
      }
    });
  };

  const showContactHint =
    draftLead &&
    CONTACT_STAGES.includes(draftLead.stage) &&
    draftLead.stage !== draftLead.initialStage &&
    draftLead.lastContactDate === draftLead.initialContactDate;

  return (
    <div>
      <div className="p-3 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 space-y-4 sm:space-y-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
            <span>Leads & Clientes</span>
          </h2>
          <p className="hidden sm:block text-xs text-slate-400 mt-1.5">
            Capture contatos enquanto prospecta, avance o funil e vincule aos projetos entregues.
          </p>
        </div>

        {/* CAPTURA RÁPIDA (~10s: só o nome é obrigatório) */}
        <form onSubmit={handleQuickCreate} className="p-3 sm:p-4 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            <span>Captura Rápida</span>
          </span>

          <div className="flex gap-2">
            <input
              type="text"
              required
              value={quickLead.name}
              onChange={(e) => setQuickLead({ ...quickLead, name: e.target.value })}
              placeholder="Nome da pessoa ou empresa *"
              autoComplete="off"
              className={`${INPUT_CLASS} flex-1`}
            />
            <button
              type="submit"
              disabled={!quickLead.name.trim() || isCreating}
              className="shrink-0 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>{isCreating ? 'Salvando...' : 'Salvar'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="tel"
              inputMode="tel"
              value={quickLead.whatsapp}
              onChange={(e) => setQuickLead({ ...quickLead, whatsapp: e.target.value })}
              placeholder="WhatsApp"
              autoComplete="off"
              className={INPUT_CLASS}
            />
            <input
              type="text"
              value={quickLead.instagram}
              onChange={(e) => setQuickLead({ ...quickLead, instagram: e.target.value })}
              placeholder="@instagram"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowQuickDetails((prev) => !prev)}
            className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
          >
            {showQuickDetails ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <span>
              Mais detalhes (nicho, origem, empresa, link)
              {!showQuickDetails && quickLead.origin ? ` · origem: ${quickLead.origin}` : ''}
            </span>
          </button>

          {showQuickDetails && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <input
                type="text"
                list="lead-niche-options"
                value={quickLead.niche}
                onChange={(e) => setQuickLead({ ...quickLead, niche: e.target.value })}
                placeholder="Nicho"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                list="lead-origin-options"
                value={quickLead.origin}
                onChange={(e) => setQuickLead({ ...quickLead, origin: e.target.value })}
                placeholder="Origem"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={quickLead.company}
                onChange={(e) => setQuickLead({ ...quickLead, company: e.target.value })}
                placeholder="Empresa / Marca"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                inputMode="url"
                value={quickLead.current_link}
                onChange={(e) => setQuickLead({ ...quickLead, current_link: e.target.value })}
                placeholder="Site ou link na bio"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={INPUT_CLASS}
              />
            </div>
          )}
        </form>

        {/* BUSCA + FILTRO POR ESTÁGIO */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nome, nicho, @, projeto..."
              className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-base lg:text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {[{ id: 'all', label: 'Todos', dot: 'bg-white/60' }, ...LEAD_STAGES].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStageFilter(chip.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                  stageFilter === chip.id
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                    : 'bg-white/[0.04] text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${chip.dot}`} />
                <span>{chip.label}</span>
                <span className="font-mono text-[10px] opacity-70">{stageCounts[chip.id] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {/* LISTAGEM */}
        {leads.length === 0 ? (
          <div className="p-8 rounded-2xl bg-black/35 border border-white/5 text-center">
            <p className="text-xs text-slate-400">Nenhum lead cadastrado ainda. Use a captura rápida acima.</p>
          </div>
        ) : visibleLeads.length === 0 ? (
          <div className="p-8 rounded-2xl bg-black/35 border border-white/5 text-center">
            <p className="text-xs text-slate-400">Nenhum lead encontrado com esses filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
            {visibleLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                linkedProjects={projectsByLead.get(lead.id) || []}
                canDelete={canDelete}
                onStageChange={(stage) => handleStageChange(lead, stage)}
                onWhatsappClick={() => registerWhatsappContact(lead)}
                onEdit={() => setDraftLead(toDraft(lead))}
                onDelete={() => requestDeleteLead(lead)}
                onOpenProject={onOpenProject}
              />
            ))}
          </div>
        )}
      </div>

      <datalist id="lead-niche-options">
        {nicheOptions.map((niche) => (
          <option key={niche} value={niche} />
        ))}
      </datalist>
      <datalist id="lead-origin-options">
        {originOptions.map((origin) => (
          <option key={origin} value={origin} />
        ))}
      </datalist>

      {/* MODAL DE EDIÇÃO (bottom sheet no celular) */}
      {draftLead && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md sm:p-4">
          <div className="w-full sm:max-w-2xl max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-slate-950/95 border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-white/[0.02] shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white">Editar Lead</h2>
                <p className="text-xs text-slate-400 truncate">{draftLead.name || 'Sem nome'}</p>
              </div>
              <button
                type="button"
                onClick={() => setDraftLead(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              id="lead-editor-form"
              onSubmit={handleSaveDraft}
              className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 content-start gap-3"
            >
              <Field label="Nome *">
                <input
                  type="text"
                  required
                  value={draftLead.name}
                  onChange={(e) => updateDraft('name', e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Empresa / Marca">
                <input
                  type="text"
                  value={draftLead.company}
                  onChange={(e) => updateDraft('company', e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Nicho">
                <input
                  type="text"
                  list="lead-niche-options"
                  value={draftLead.niche}
                  onChange={(e) => updateDraft('niche', e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Origem">
                <input
                  type="text"
                  list="lead-origin-options"
                  value={draftLead.origin}
                  onChange={(e) => updateDraft('origin', e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="WhatsApp">
                <input
                  type="tel"
                  inputMode="tel"
                  value={draftLead.whatsapp}
                  onChange={(e) => updateDraft('whatsapp', e.target.value)}
                  placeholder="(11) 99999-9999"
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Instagram">
                <input
                  type="text"
                  value={draftLead.instagram}
                  onChange={(e) => updateDraft('instagram', e.target.value)}
                  placeholder="@perfil ou link"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Site ou link na bio" className="sm:col-span-2">
                <input
                  type="text"
                  inputMode="url"
                  value={draftLead.current_link}
                  onChange={(e) => updateDraft('current_link', e.target.value)}
                  placeholder="meusite.com.br"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={INPUT_CLASS}
                />
              </Field>

              <div className="sm:col-span-2">
                <span className={LABEL_CLASS}>Estágio</span>
                <StagePicker value={draftLead.stage} onChange={(stage) => updateDraft('stage', stage)} />
                {showContactHint && (
                  <p className="text-[10px] text-slate-500 mt-1.5">O último contato será registrado como agora ao salvar.</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <span className={LABEL_CLASS}>Último contato</span>
                <div className="flex gap-2 sm:max-w-xs">
                  <input
                    type="date"
                    value={draftLead.lastContactDate}
                    onChange={(e) => updateDraft('lastContactDate', e.target.value)}
                    className={`${INPUT_CLASS} flex-1 [color-scheme:dark]`}
                  />
                  <button
                    type="button"
                    onClick={() => updateDraft('lastContactDate', todayInputValue())}
                    className="shrink-0 px-3 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-xs text-slate-200 transition"
                  >
                    Hoje
                  </button>
                </div>
              </div>

              <Field label="Notas" className="sm:col-span-2">
                <textarea
                  rows={4}
                  value={draftLead.notes}
                  onChange={(e) => updateDraft('notes', e.target.value)}
                  placeholder="Dores, orçamento, próximos passos..."
                  className={`${INPUT_CLASS} resize-y`}
                />
              </Field>
            </form>

            <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-black/40 flex items-center justify-between gap-2 shrink-0">
              {canDelete ? (
                <button
                  type="button"
                  onClick={() => requestDeleteLead(draftLead)}
                  className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir</span>
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftLead(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="lead-editor-form"
                  disabled={isSavingDraft || !draftLead.name.trim()}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingDraft ? 'Salvando...' : 'Salvar'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[55] max-w-[90vw] px-4 py-2.5 rounded-xl border backdrop-blur-xl text-xs font-medium flex items-center gap-2 shadow-[0_15px_35px_rgba(0,0,0,0.5)] ${
            feedback.type === 'ok'
              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
