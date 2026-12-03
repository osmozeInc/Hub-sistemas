import React, { useState, useEffect, useMemo } from 'react';
import {
  
  Sparkles, Bell, BookOpen, Bookmark, ExternalLink, StickyNote,
  Copy, Check, Globe, ShieldCheck, AlertCircle, Layers,
  ArrowUpRight, Filter, Gauge, FileCode, CalendarClock,
  Terminal, Palette, Search, Plus, CheckCircle2,
  Circle, Send, RotateCcw, Trash2, RefreshCw, Edit3, X, Save, Eye, EyeOff, Menu, Lock, Unlock,
  ChevronDown, ChevronRight, BarChart3, ArrowUpDown, ArrowUp, ArrowDown, GripVertical, Users
} from 'lucide-react';
import { API_BASE, apiFetch } from './lib/api';
import LeadsModule from './components/LeadsModule';

// Mesmo corte do sensor isMobile (< 1024px)
const isMobileViewport = () => typeof window !== 'undefined' && window.innerWidth < 1024;

function LoginScreen({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    apiFetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Credenciais inválidas');
        return data;
      })
      .then((data) => {
        localStorage.setItem('sev_auth_token', data.token);
        localStorage.setItem('sev_auth_user', JSON.stringify(data.user));
        onLoginSuccess(data.user);
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setLoading(false);
      });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950 text-slate-100 p-4 font-sans">
      <TechnoBackground />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md p-6 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/15 shadow-2xl space-y-5"
      >
        <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs tracking-wider uppercase">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Sev Workspace · Acesso Restrito</span>
        </div>

        <div>
          <h1 className="text-xl font-bold text-white">Entrar no Hub</h1>
          <p className="text-xs text-slate-400 mt-1">
            Use sua credencial de Administrador ou conta de Leitor/Visitante.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sevmarket.com"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
        >
          {loading ? 'Autenticando...' : 'Acessar Workspace'}
        </button>
      </form>
    </div>
  );
}

const INITIAL_PROJECTS = [
  {
    id: 'sev-market',
    title: 'Sev Market',
    subtitle: 'Site Institucional & Ecossistema',
    category: 'Institucional',
    status: 'active',
    statusText: 'Produção · GSC Verificado',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    tags: ['Lighthouse 98%', 'GSC OK', 'GA4 Ativo', 'Domínio Futuro', 'Preloader'],
    domain: {
      current: 'sevmarket.vercel.app',
      future: 'sevmarket.com.br',
      dnsProvider: 'Cloudflare / Vercel DNS',
      sslActive: true
    },
    palette: [
      { name: 'Void Black', hex: '#06080D' },
      { name: 'Cyber Cyan', hex: '#06B6D4' },
      { name: 'Electric Indigo', hex: '#6366F1' }
    ],
    dossier: [
      { label: 'Repositório Oficial', value: 'github.com/osmozeInc/site-sev', category: 'Code' },
      { label: 'Propriedade GA4 ID', value: 'G-SEV992810', category: 'Analytics' }
    ],
    routes: [
      { name: 'Home Principal', path: '/index.html', folder: 'root', status: 'online', note: 'Melhorias de desempenho' },
      { name: 'Fluxo de Orçamento', path: '/orcamento', folder: '/orcamento', status: 'online', note: 'Ícone configurado' }
    ],
    infrastructure: [],
    health: {
      lighthouse: { perf: 98, seo: 100, best: 100, a11y: 95 },
      tools: { ga4: true, gsc: true, sitemap: true, robots: true }
    },
    analyticsSummary: {
      period: 'Outubro',
      totalClicks: 1420,
      whatsappClicks: 318,
      topPage: '/orcamento'
    }
  }
];

const DEFAULT_SNIPPETS = [
  {
    type: 'snippet',
    title: 'Snippet Padrão Google Analytics 4 (GA4 + Evento de Clique)',
    category: 'Analytics',
    description: 'Inserir dentro da tag <head> em todas as páginas e subpáginas do cliente.',
    content: `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>`
  },
  {
    type: 'snippet',
    title: 'Template robots.txt Otimizado para GSC',
    category: 'SEO / Indexação',
    description: 'Padrão utilizado no repositório para liberar rastreamento e apontar o sitemap.',
    content: `User-agent: *
Allow: /
Disallow: /admin/

Sitemap: https://seudominio.com.br/sitemap.xml`
  },
  {
    type: 'snippet',
    title: 'Estrutura Base sitemap.xml (Múltiplas Rotas)',
    category: 'SEO / Indexação',
    description: 'Mapeamento da vitrine principal e subpáginas (/links, /orcamento, /roupas).',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://seudominio.com.br/</loc>
    <lastmod>2026-10-31</lastmod>
    <priority>1.00</priority>
  </url>
</urlset>`
  }
];

const DEFAULT_REFERENCES = [
  {
    type: 'reference',
    title: 'Linear App Design System',
    category: 'UI / Dark Mode',
    description: 'Referência de bordas translúcidas (border-white/10), contraste tipográfico e fundos escuros.',
    content: 'https://linear.app'
  },
  {
    type: 'reference',
    title: 'Vercel Geist Design & Grids',
    category: 'Arquitetura Visual',
    description: 'Uso de malhas técnicas (Dot Matrix / Grid lines) e medidores de performance.',
    content: 'https://vercel.com/geist/introduction'
  },
  {
    type: 'reference',
    title: 'PageSpeed Insights / Lighthouse',
    category: 'Auditoria Técnica',
    description: 'Validador oficial para testar Core Web Vitals antes de entregar a página ao cliente.',
    content: 'https://pagespeed.web.dev/'
  },
  {
    type: 'reference',
    title: 'Google Search Console (GSC)',
    category: 'Indexação & SEO',
    description: 'Painel para submissão de sitemap.xml e inspeção de URLs dos clientes.',
    content: 'https://search.google.com/search-console'
  }
];

const EMPTY_PROJECT_TEMPLATE = {
  id: '',
  title: '',
  subtitle: '',
  category: 'Vitrine',
  status: 'dev',
  statusText: 'Em Produção',
  image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
  tags: ['Novo Projeto'],
  domain: { current: '', future: '', dnsProvider: 'Cloudflare', sslActive: true },
  palette: [{ name: 'Cor Primária', hex: '#06B6D4' }],
  dossier: [{ category: 'Contato', label: 'WhatsApp / E-mail', value: '' }],
  routes: [{ name: 'Página Principal', path: '/index.html', folder: 'root', status: 'online', note: 'Landing Page' }],
  infrastructure: [
    {
      name: 'Hospedagem Principal',
      provider: 'Vercel / Render',
      type: 'Frontend',
      url_or_ip: '',
      cost_status: 'Gratuito',
      notes: ''
    }
  ],
  notes: '',
  lead_id: null,
  ga4_property_id: '',
  health: {
    skipLighthouse: false,
    skipIndexing: false,
    clarityUrl: '',
    lighthouse: { perf: 0, seo: 0, best: 0, a11y: 0 },
    tools: { ga4: false, gsc: false, sitemap: false, robots: false, clarity: false }
  },
  analyticsSummary: {
    period: 'Últimos 30 dias',
    activeUsers: 0,
    sessions: 0,
    totalClicks: 0,
    whatsappClicks: 0,
    engagementCount: 0,
    topPage: '/',
    topSource: '',
    topCity: ''
  }
};

const getStageMeta = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'active' || s.includes('saud') || s.includes('online') || s.includes('prod')) {
    return { label: status === 'active' ? '100% Saudável' : status, dot: 'bg-emerald-400', badge: 'Online' };
  }
  if (s === 'warning' || s.includes('pend') || s.includes('alerta') || s.includes('revis')) {
    return { label: status === 'warning' ? 'Com Pendência' : status, dot: 'bg-amber-400 animate-pulse', badge: 'Pendência' };
  }
  if (s === 'dev' || s.includes('dev') || s.includes('desenv') || s.includes('homolog')) {
    return { label: status === 'dev' ? 'Em Desenvolvimento' : status, dot: 'bg-indigo-400', badge: 'Desenvolvimento' };
  }
  if (s === 'test' || s.includes('test')) {
    return { label: status === 'test' ? 'Fase de Testes' : status, dot: 'bg-emerald-400', badge: 'Testes' };
  }
  return { label: status || 'Customizado', dot: 'bg-cyan-400', badge: status || 'Ativo' };
};

const isLighthouseSkipped = (health) => Boolean(health?.skipLighthouse ?? health?.skipSeo);
const isIndexingSkipped = (health) => Boolean(health?.skipIndexing ?? health?.skipSeo);

const getStagePriority = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'warning' || s.includes('pend') || s.includes('alerta') || s.includes('revis')) return 0;
  if (s === 'dev' || s.includes('dev') || s.includes('desenv') || s.includes('homolog')) return 1;
  if (s === 'test' || s.includes('test')) return 2;
  if (s === 'active' || s.includes('saud') || s.includes('online') || s.includes('prod')) return 3;
  return 4;
};

const getProjectCompleteness = (p) => {
  const checks = [
    Boolean(p.subtitle?.trim()),
    Boolean(p.domain?.current?.trim()),
    Array.isArray(p.dossier) && p.dossier.some((d) => d.value && String(d.value).trim() !== ''),
    Array.isArray(p.palette) && p.palette.length > 0,
    Array.isArray(p.routes) && p.routes.length > 0,
    Array.isArray(p.infrastructure) && p.infrastructure.length > 0,
    Boolean(p.notes?.trim())
  ];

  if (!isIndexingSkipped(p.health)) {
    checks.push(
      Boolean(p.health?.tools?.ga4),
      Boolean(p.health?.tools?.gsc),
      Boolean(p.health?.tools?.sitemap),
      Boolean(p.health?.tools?.robots)
    );
  }

  if (!isLighthouseSkipped(p.health)) {
    const lh = p.health?.lighthouse || {};
    checks.push((lh.perf || 0) + (lh.seo || 0) + (lh.best || 0) + (lh.a11y || 0) > 0);
  }

  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
};

const getLighthouseAvg = (p) => {
  if (isLighthouseSkipped(p.health)) return -1;
  const lh = p.health?.lighthouse || {};
  return Math.round(((lh.perf || 0) + (lh.seo || 0) + (lh.best || 0) + (lh.a11y || 0)) / 4);
};

const normalizeProject = (p) => ({
  ...p,
  statusText: p.statusText ?? p.status_text ?? 'Ativo',
  notes: p.notes ?? '',
  lead_id: p.lead_id ?? null,
  ga4_property_id: p.ga4_property_id ?? '',
  analyticsSummary: p.analyticsSummary || p.analytics_summary || {
    period: 'Últimos 30 dias',
    activeUsers: 0,
    sessions: 0,
    totalClicks: 0,
    whatsappClicks: 0,
    engagementCount: 0,
    topPage: '/',
    topSource: '',
    topCity: ''
  },
  tags: Array.isArray(p.tags) ? p.tags : [],
  palette: Array.isArray(p.palette) ? p.palette : [],
  dossier: Array.isArray(p.dossier) ? p.dossier : [],
  routes: Array.isArray(p.routes) ? p.routes : [],
  infrastructure: Array.isArray(p.infrastructure) ? p.infrastructure : [],
  domain: p.domain || { current: '', future: '', dnsProvider: '' },
  health: {
    clarityUrl: '',
    ...(p.health || {}),
    lighthouse: { perf: 0, seo: 0, best: 0, a11y: 0, ...(p.health?.lighthouse || {}) },
    tools: { ga4: false, gsc: false, sitemap: false, robots: false, clarity: false, ...(p.health?.tools || {}) }
  }
});

const normalizeReminder = (r) => ({
  ...r,
  projectId: r.projectId || r.project_id,
  projectTitle: r.projectTitle || r.project_title
});

function CircularLighthouseGauge({ score, label }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const colorConfig =
    score >= 90
      ? { stroke: '#10B981', text: 'text-emerald-400', border: 'border-emerald-500/20' }
      : score >= 75
      ? { stroke: '#F59E0B', text: 'text-amber-400', border: 'border-amber-500/20' }
      : { stroke: '#F43F5E', text: 'text-rose-400', border: 'border-rose-500/20' };

  return (
    <div className={`flex flex-col items-center justify-center p-3.5 rounded-2xl bg-black/35 border ${colorConfig.border} transition hover:bg-white/[0.04]`}>
      <div className="relative flex items-center justify-center w-16 h-16">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 68 68">
          <circle cx="34" cy="34" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="transparent" />
          <circle
            cx="34"
            cy="34"
            r={radius}
            stroke={colorConfig.stroke}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className={`absolute text-sm font-bold font-mono ${colorConfig.text}`}>{score}</span>
      </div>
      <span className="mt-2 text-[11px] font-medium text-slate-300 tracking-wide text-center">{label}</span>
    </div>
  );
}

function TechnoBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070b]">
      {/* Malha de Bolinhas (Dot Matrix) */}
      <div
        className="absolute inset-0 opacity-[0.25]"
        style={{
          backgroundImage: 'radial-gradient(circle at center, #06B6D4 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />
      {/* Globos de Luz Pulsantes (Animação Nativa) */}
      <div className="absolute -top-36 left-[15%] h-[450px] w-[700px] rounded-full bg-cyan-500/15 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }} />
      <div className="absolute top-1/3 right-[15%] h-[400px] w-[500px] rounded-full bg-indigo-500/15 blur-[130px] mix-blend-screen animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
    </div>
  );
}

// ============================================================================
// COMPONENTE: PAINEL PÚBLICO DE VISÃO DO CLIENTE (MODO APRESENTAÇÃO)
// ============================================================================
function PublicClientPortal({ token }) {
  const [project, setProject] = useState(null);
  const [error, setError] = useState(false);
  const [copiedHex, setCopiedHex] = useState(null);

  useEffect(() => {
    apiFetch(`${API_BASE}/public/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error('Link inválido');
        return res.json();
      })
      .then((data) => setProject(data))
      .catch(() => setError(true));
  }, [token]);

  if (error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950 text-rose-400 font-mono text-sm p-4 text-center">
        [ LINK DE RELATÓRIO INVÁLIDO OU EXPIRADO ]
      </div>
    );
  }

  if (!project) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950 text-cyan-400 font-mono text-sm p-4 text-center">
        [ CARREGANDO PAINEL DE RESULTADOS... ]
      </div>
    );
  }

  const copyColor = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const summary = project.analyticsSummary || {};
  const visitors = Number(summary.activeUsers ?? summary.totalClicks ?? 0);
  const whatsappClicks = Number(summary.whatsappClicks ?? 0);
  const engagementCount = Number(summary.engagementCount ?? 0);
  const conversionRate = visitors > 0 ? ((whatsappClicks / visitors) * 100).toFixed(1).replace('.', ',') : '0,0';
  const isSingleLanding =
    (project.routes || []).length <= 1 &&
    (!project.routes?.[0]?.path || project.routes[0].path === '/' || project.routes[0].path === '/index.html');

  return (
    <div className="fixed inset-0 w-full h-full overflow-y-auto bg-slate-950 text-slate-100 font-sans p-4 sm:p-8">
      <TechnoBackground />

      <div className="relative z-10 max-w-6xl mx-auto space-y-6">
        <header className="px-5 py-3.5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SEV MARKET · PAINEL DE RESULTADOS</span>
            </div>
            <span className="text-xs text-slate-400 hidden sm:inline">
              Acompanhamento de Visibilidade & Conversão
            </span>
          </div>
          <div className="text-xs text-slate-400">
            Atualizado em <span className="text-slate-200 font-medium">{project.updatedAt || 'Tempo real'}</span>
          </div>
        </header>

        <div className="p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {project.category}
              </span>
              <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Página no Ar
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">{project.title}</h1>
            <p className="text-sm text-slate-400 mt-0.5">{project.subtitle}</p>
          </div>
          {project.domain?.current && (
            <a
              href={`https://${project.domain.current}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-xs font-semibold flex items-center gap-2 transition self-start sm:self-center"
            >
              <Globe className="w-4 h-4" />
              <span>Abrir Página Oficial</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* COLUNA 1: RESULTADOS E CONVERSÃO */}
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 border border-cyan-500/25 space-y-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Resultados & Oportunidades
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">{summary.period || 'Últimos 30 dias'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-[11px] text-slate-400 block">Visitantes na Página</span>
                  <p className="text-2xl font-bold font-mono text-white mt-1">{visitors}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/25">
                  <span className="text-[11px] text-slate-400 block">Cliques no WhatsApp</span>
                  <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{whatsappClicks}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-black/35 border border-white/5">
                  <span className="text-[10px] uppercase text-slate-400 block">Taxa de Conversão</span>
                  <p className="text-sm font-bold font-mono text-cyan-300 mt-1">{conversionRate}%</p>
                </div>
                <div className="p-3 rounded-xl bg-black/35 border border-white/5">
                  <span className="text-[10px] uppercase text-slate-400 block">Interações na Página</span>
                  <p className="text-sm font-bold font-mono text-indigo-300 mt-1">{engagementCount}</p>
                  {summary.topEngagementEvent && (
                    <span className="text-[10px] text-slate-400 block mt-0.5 truncate">
                      Destaque: {summary.topEngagementEvent}
                    </span>
                  )}
                </div>
              </div>

              {(summary.topSource || summary.topCity) && (
                <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                  {summary.topSource && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Canal que mais converteu</span>
                      <span className="font-semibold text-cyan-300">{summary.topSource}</span>
                    </div>
                  )}
                  {summary.topCity && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Região em destaque</span>
                      <span className="font-semibold text-indigo-300">{summary.topCity}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                {isSingleLanding ? 'Estrutura da Experiência' : 'Páginas Publicadas'}
              </h2>
              <div className="space-y-2.5">
                {(project.routes || []).map((rt, i) => (
                  <div key={i} className="p-3 rounded-xl bg-black/35 border border-white/5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{rt.name}</p>
                      {rt.note ? (
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">{rt.note}</p>
                      ) : (
                        !isSingleLanding && (
                          <span className="text-[11px] font-mono text-indigo-300">{rt.path}</span>
                        )
                      )}
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      Ativa
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* COLUNA 2: QUALIDADE & PRESENÇA DIGITAL */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Qualidade & Desempenho da Página
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Avaliação oficial Google</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <CircularLighthouseGauge score={project.health?.lighthouse?.perf || 0} label="Velocidade" />
              <CircularLighthouseGauge score={project.health?.lighthouse?.seo || 0} label="Alcance no Google" />
              <CircularLighthouseGauge score={project.health?.lighthouse?.best || 0} label="Segurança & Padrões" />
              <CircularLighthouseGauge score={project.health?.lighthouse?.a11y || 0} label="Acessibilidade" />
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              {[
                { key: 'ga4', label: 'Medição de Cliques & Conversões' },
                { key: 'gsc', label: 'Presença nas Buscas do Google' },
                { key: 'clarity', label: 'Análise de Comportamento & Cliques' }
              ].map((t) => {
                const ok = project.health?.tools?.[t.key];
                return (
                  <div key={t.key} className="flex items-center justify-between p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs">
                    <span className="text-slate-300">{t.label}</span>
                    <span className={ok ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                      {ok ? 'Ativo' : 'Em configuração'}
                    </span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs">
                <span className="text-slate-300">Certificado de Segurança (HTTPS)</span>
                <span className="text-emerald-400 font-semibold">Protegido</span>
              </div>
            </div>
          </div>

          {/* COLUNA 3: IDENTIDADE VISUAL & DADOS DA MARCA */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                Identidade Visual da Marca
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {(project.palette || []).map((c, i) => (
                  <button
                    key={i}
                    onClick={() => copyColor(c.hex)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-black/35 border border-white/5 hover:border-white/20 text-left transition"
                  >
                    <span className="w-6 h-6 rounded-lg border border-white/20 shrink-0" style={{ backgroundColor: c.hex }} />
                    <div className="min-w-0">
                      <p className="text-[11px] text-white truncate">{c.name}</p>
                      <p className="text-[10px] font-mono text-slate-400">{copiedHex === c.hex ? 'Copiado!' : c.hex}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                Contatos & Registros Oficiais
              </h2>
              <div className="space-y-2">
                {(project.dossier || []).map((d, i) => (
                  <div key={i} className="p-3 rounded-xl bg-black/35 border border-white/5">
                    <span className="text-[10px] uppercase text-cyan-400 font-semibold">{d.category}</span>
                    <span className="text-[11px] text-slate-400"> · {d.label}</span>
                    <p className="text-xs font-mono text-slate-100 mt-1 break-all">{d.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkspaceSkeleton({ activeSidePanel }) {
  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-950 text-slate-100">
      <TechnoBackground />
      <div className="relative z-10 flex flex-col lg:flex-row gap-5 w-full h-full p-3 sm:p-4 xl:p-6 overflow-hidden animate-pulse">
        {/* Coluna Principal */}
        <div className="flex-1 flex flex-col h-full min-w-0 space-y-4 overflow-hidden">
          {/* Header Skeleton */}
          <div className="w-full h-14 rounded-2xl bg-white/[0.04] border border-white/10 px-4 flex items-center justify-between gap-3 shrink-0">
            <div className="h-7 w-32 rounded-xl bg-cyan-500/15" />
            <div className="hidden sm:flex items-center gap-2">
              <div className="h-8 w-28 rounded-xl bg-white/[0.07]" />
              <div className="h-8 w-24 rounded-xl bg-white/[0.05]" />
              <div className="h-8 w-24 rounded-xl bg-white/[0.05]" />
              <div className="h-8 w-24 rounded-xl bg-white/[0.05]" />
            </div>
            <div className="h-7 w-20 rounded-xl bg-white/[0.06]" />
          </div>

          {/* Sub-abas Skeleton */}
          <div className="mx-auto h-10 w-80 max-w-full rounded-2xl bg-white/[0.04] border border-white/10 shrink-0" />

          {/* Hero do Projeto */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
            <div className="space-y-2.5 flex-1">
              <div className="h-3.5 w-36 rounded bg-cyan-500/15" />
              <div className="h-7 w-56 rounded-lg bg-white/10" />
              <div className="h-3.5 w-72 max-w-full rounded bg-white/[0.06]" />
            </div>
            <div className="h-16 w-full sm:w-56 rounded-xl bg-black/40 border border-white/10" />
          </div>

          {/* 3 Colunas de Conteúdo */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 flex-1 min-h-0">
            {[0, 1, 2].map((col) => (
              <div
                key={col}
                className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3"
              >
                <div className="h-4 w-36 rounded bg-white/10 mb-4" />
                <div className="h-14 rounded-xl bg-black/35 border border-white/5" />
                <div className="h-14 rounded-xl bg-black/35 border border-white/5" />
                <div className="h-14 rounded-xl bg-black/35 border border-white/5" />
                <div className="h-24 rounded-xl bg-black/30 border border-white/5 mt-4" />
              </div>
            ))}
          </div>
        </div>

        {/* Coluna Portfólio (25% lg / 23% xl, sem chips de categoria) */}
        <div className="hidden lg:flex lg:w-[25%] xl:w-[23%] min-w-[300px] shrink-0 flex-col h-full lg:border-l border-white/10 lg:pl-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-32 rounded bg-white/10" />
            <div className="h-7 w-24 rounded-lg bg-cyan-500/15" />
          </div>
          <div className="h-9 w-full rounded-xl bg-slate-900/75 border border-white/10" />
          <div className="space-y-3.5 flex-1 overflow-hidden">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="rounded-2xl overflow-hidden bg-white/[0.02] border border-white/10"
              >
                <div className="aspect-video w-full bg-white/[0.05]" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 w-32 rounded bg-white/10" />
                  <div className="h-3 w-44 rounded bg-white/[0.06]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Painel Lateral Retrátil + Trilho de Ícones */}
        <div className="hidden lg:flex items-stretch gap-2.5 h-full shrink-0">
          {activeSidePanel && (
            <div className="w-[235px] xl:w-[255px] flex flex-col justify-between h-full rounded-2xl bg-slate-950/75 border border-white/10 p-4">
              <div className="space-y-4">
                <div className="h-4 w-24 rounded bg-white/10" />
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="h-3 w-16 rounded bg-white/[0.06]" />
                  <div className="h-8 w-full rounded-xl bg-white/[0.05]" />
                  <div className="h-8 w-full rounded-xl bg-white/[0.04]" />
                  <div className="h-8 w-full rounded-xl bg-white/[0.04]" />
                </div>
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="h-3 w-20 rounded bg-white/[0.06]" />
                  <div className="h-8 w-full rounded-xl bg-white/[0.04]" />
                  <div className="h-8 w-full rounded-xl bg-white/[0.04]" />
                </div>
              </div>
              <div className="h-9 w-full rounded-xl bg-white/[0.05]" />
            </div>
          )}

          <div className="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl bg-slate-950/75 border border-white/10 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15" />
            <div className="w-9 h-9 rounded-xl bg-white/[0.05]" />
            <div className="w-9 h-9 rounded-xl bg-white/[0.05]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectWorkspaceHub() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sev_auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const isAdmin = currentUser?.role === 'admin';

  const handleLogout = () => {
    apiFetch(`${API_BASE}/logout`, { method: 'POST' }).finally(() => {
      localStorage.removeItem('sev_auth_token');
      localStorage.removeItem('sev_auth_user');
      setCurrentUser(null);
    });
  };

  const [projects, setProjects] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [resources, setResources] = useState([]);
  const [leads, setLeads] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [userForm, setUserForm] = useState({ id: null, name: '', email: '', role: 'viewer', password: '' });
  const [userFormFeedback, setUserFormFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAuditing, setIsAuditing] = useState(false);

  const [customCategories, setCustomCategories] = useState(() => {
    const saved = localStorage.getItem('sev_custom_categories');
    return saved ? JSON.parse(saved) : ['Vitrine', 'Institucional', 'Landing Page', 'Sistema Web'];
  });
  const [customStages, setCustomStages] = useState(() => {
    const saved = localStorage.getItem('sev_custom_stages');
    return saved ? JSON.parse(saved) : ['active', 'warning', 'dev', 'test'];
  });

  const [selectedProjectId, setSelectedProjectId] = useState('sev-market');
  // Admin no celular abre direto na captura de Leads
  const [globalModule, setGlobalModule] = useState(() => (isAdmin && isMobileViewport() ? 'leads' : 'project'));
  const [projectSubTab, setProjectSubTab] = useState('overview');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryChip, setCategoryChip] = useState('Todos');
  const [stageFilter, setStageFilter] = useState('all');
  const [auditFilter, setAuditFilter] = useState('all');

  // 'filters' | 'summary' | null (null = tudo minimizado em ícones)
  //  const [activeSidePanel, setActiveSidePanel] = useState('filters');
  const [activeSidePanel, setActiveSidePanel] = useState(null);
  const [openFilterSections, setOpenFilterSections] = useState({
    stage: true,
    category: true,
    audit: true
  });

  const toggleSidePanel = (panel) => {
    setActiveSidePanel((prev) => (prev === panel ? null : panel));
  };

  const toggleFilterSection = (sectionKey) => {
    setOpenFilterSections((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  const [sortBy, setSortBy] = useState(() => localStorage.getItem('sev_sort_by') || 'updated_at');
  const [sortDir, setSortDir] = useState(() => localStorage.getItem('sev_sort_dir') || 'desc');
  const [customProjectOrder, setCustomProjectOrder] = useState(() => {
    const saved = localStorage.getItem('sev_custom_project_order');
    return saved ? JSON.parse(saved) : [];
  });
  const [draggedProjectId, setDraggedProjectId] = useState(null);

  useEffect(() => {
    localStorage.setItem('sev_sort_by', sortBy);
    localStorage.setItem('sev_sort_dir', sortDir);
  }, [sortBy, sortDir]);

  const handleSelectSort = (key, defaultDir) => {
    if (sortBy === key && key !== 'custom') {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      if (defaultDir) setSortDir(defaultDir);
    }
  };

  const getFullCustomOrder = () => {
    const allIds = projects.map((p) => p.id);
    const validSaved = customProjectOrder.filter((id) => allIds.includes(id));
    const missing = allIds.filter((id) => !validSaved.includes(id));
    return [...validSaved, ...missing];
  };

  const saveCustomOrder = (nextOrder) => {
    setCustomProjectOrder(nextOrder);
    localStorage.setItem('sev_custom_project_order', JSON.stringify(nextOrder));
  };

  const moveCustomOrder = (id, delta) => {
    const order = getFullCustomOrder();
    const idx = order.indexOf(id);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= order.length) return;
    const next = [...order];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    saveCustomOrder(next);
  };

  const reorderCustomProjects = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    const order = getFullCustomOrder();
    const fromIdx = order.indexOf(fromId);
    const toIdx = order.indexOf(toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...order];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    saveCustomOrder(next);
  };

  const [copiedKey, setCopiedKey] = useState(null);

  const [newReminderProjectId, setNewReminderProjectId] = useState('');
  const [newReminderText, setNewReminderText] = useState('');
  const [newReminderFreq, setNewReminderFreq] = useState('Mensal · Todo dia 05');

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState('edit');
  const [editorTab, setEditorTab] = useState('geral');
  const [draftProject, setDraftProject] = useState(EMPTY_PROJECT_TEMPLATE);
  const [tagsInput, setTagsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [isAddingStage, setIsAddingStage] = useState(false);
  const [newStageInput, setNewStageInput] = useState('');

  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [resourceMode, setResourceMode] = useState('create');
  const [draftResource, setDraftResource] = useState({
    id: null,
    type: 'snippet',
    title: '',
    category: '',
    description: '',
    content: ''
  });

  const [isSyncingGa4, setIsSyncingGa4] = useState(false);
  const [ga4Feedback, setGa4Feedback] = useState(null);

  useEffect(() => {
    setGa4Feedback(null);
  }, [selectedProjectId]);

  const [confirmDialog, setConfirmDialog] = useState(null);

  // Sensor de tela Mobile (< 1024px), Gaveta Mobile e Trava de Segurança Mobile
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [allowMobileEdit, setAllowMobileEdit] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const listener = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) setIsMobileDrawerOpen(false);
    };
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Por padrão no celular fica em Modo Visualização Limpa (evita toques acidentais), mas Admin pode destravar se quiser
  const canEdit = isAdmin && (!isMobile || allowMobileEdit);

  const allCategories = useMemo(() => {
    const fromProjects = projects.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...customCategories, ...fromProjects]));
  }, [customCategories, projects]);

  const usedByOtherProjectsSet = useMemo(() => {
    const others = projects.filter(
      (p) => !(editorMode === 'edit' && p.id === draftProject.id)
    );
    return new Set(others.map((p) => (p.category || '').toLowerCase()).filter(Boolean));
  }, [projects, editorMode, draftProject.id]);

  const modalCategories = useMemo(() => {
    const fromOtherProjects = projects
      .filter((p) => !(editorMode === 'edit' && p.id === draftProject.id))
      .map((p) => p.category)
      .filter(Boolean);

    return Array.from(
      new Set([
        ...customCategories,
        ...fromOtherProjects,
        ...(draftProject.category ? [draftProject.category] : [])
      ])
    );
  }, [customCategories, projects, editorMode, draftProject.id, draftProject.category]);

  const allStages = useMemo(() => {
    const fromProjects = projects.map((p) => p.status).filter(Boolean);
    return Array.from(new Set([...customStages, ...fromProjects]));
  }, [customStages, projects]);

  const fetchWorkspaceData = () => {
    setIsLoading(true);
    apiFetch(`${API_BASE}/bootstrap`)
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem('sev_auth_token');
          localStorage.removeItem('sev_auth_user');
          setCurrentUser(null);
          throw new Error('Sessão expirada');
        }
        if (!res.ok) throw new Error('Falha na API');
        return res.json();
      })
      .then((data) => {
        const normProjects = (data.projects || []).map(normalizeProject);
        const normReminders = (data.reminders || []).map(normalizeReminder);
        const fetchedResources = data.resources || [];

        setProjects(normProjects.length ? normProjects : INITIAL_PROJECTS);
        setReminders(normReminders);
        setResources(fetchedResources);
        setLeads(data.leads || []);
        setUsersList(data.users || []);

        if (normProjects.length > 0) {
          if (!normProjects.some((p) => p.id === selectedProjectId)) {
            setSelectedProjectId(normProjects[0].id);
          }
          if (!newReminderProjectId) {
            setNewReminderProjectId(normProjects[0].id);
          }
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Erro ao conectar com a API Laravel:', error);
        setProjects(INITIAL_PROJECTS);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    const hasClientToken = new URLSearchParams(window.location.search).has('client_token');
    if (currentUser && !hasClientToken) {
      fetchWorkspaceData();
    } else {
      setIsLoading(false);
    }
  }, []);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || projects[0] || INITIAL_PROJECTS[0],
    [projects, selectedProjectId]
  );

  const snippetsList = useMemo(
    () => resources.filter((r) => r.type === 'snippet'),
    [resources]
  );
  const referencesList = useMemo(
    () => resources.filter((r) => r.type === 'reference'),
    [resources]
  );

  const leadOptions = useMemo(
    () => [...leads].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR', { sensitivity: 'base' })),
    [leads]
  );

  const filteredProjects = useMemo(() => {
    const filtered = projects.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesChip =
        categoryChip === 'Todos' ||
        (p.category || '').toLowerCase() === categoryChip.toLowerCase();

      const matchesStage =
        stageFilter === 'all' || p.status === stageFilter;

      const matchesAudit =
        auditFilter === 'all' ||
        (!isIndexingSkipped(p.health) && (
          (auditFilter === 'missing_ga4' && !p.health?.tools?.ga4) ||
          (auditFilter === 'gsc_verified' && p.health?.tools?.gsc) ||
          (auditFilter === 'missing_sitemap' && !p.health?.tools?.sitemap)
        ));

      return matchesSearch && matchesChip && matchesStage && matchesAudit;
    });

    const mult = sortDir === 'asc' ? 1 : -1;

    return filtered.sort((a, b) => {
      if (sortBy === 'custom') {
        const idxA = customProjectOrder.indexOf(a.id);
        const idxB = customProjectOrder.indexOf(b.id);
        if (idxA === -1 && idxB === -1) return 0;
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
      }
      if (sortBy === 'name') {
        return (a.title || '').localeCompare(b.title || '', 'pt-BR', { sensitivity: 'base' }) * mult;
      }
      if (sortBy === 'completeness') {
        return (getProjectCompleteness(a) - getProjectCompleteness(b)) * mult;
      }
      if (sortBy === 'stage') {
        return (getStagePriority(a.status) - getStagePriority(b.status)) * mult;
      }
      if (sortBy === 'lighthouse') {
        const avgA = getLighthouseAvg(a);
        const avgB = getLighthouseAvg(b);
        if (avgA === -1 && avgB === -1) return 0;
        if (avgA === -1) return 1;
        if (avgB === -1) return -1;
        return (avgA - avgB) * mult;
      }
      if (sortBy === 'created_at') {
        return (Date.parse(a.created_at || 0) - Date.parse(b.created_at || 0)) * mult;
      }
      // Padrão: updated_at
      return (Date.parse(a.updated_at || a.created_at || 0) - Date.parse(b.updated_at || b.created_at || 0)) * mult;
    });
  }, [projects, searchQuery, categoryChip, stageFilter, auditFilter, sortBy, sortDir, customProjectOrder]);

  const customOrderedProjects = useMemo(() => {
    const order = getFullCustomOrder();
    const map = new Map(projects.map((p) => [p.id, p]));
    return order.map((id) => map.get(id)).filter(Boolean);
  }, [projects, customProjectOrder]);

  const hasActiveFilters =
    stageFilter !== 'all' ||
    categoryChip !== 'Todos' ||
    auditFilter !== 'all' ||
    searchQuery.trim() !== '';

  const agencyMetrics = useMemo(() => {
    const total = projects.length;
    const active = projects.filter((p) => p.status === 'active').length;
    const warning = projects.filter((p) => p.status === 'warning').length;
    const dev = projects.filter((p) => p.status === 'dev').length;

    const monitoredLighthouse = projects.filter((p) => !isLighthouseSkipped(p.health));
    const monitoredIndexing = projects.filter((p) => !isIndexingSkipped(p.health));
    const skippedSeo = projects.filter((p) => isLighthouseSkipped(p.health) && isIndexingSkipped(p.health)).length;

    const missingGa4 = monitoredIndexing.filter((p) => !p.health?.tools?.ga4).length;
    const missingGsc = monitoredIndexing.filter((p) => !p.health?.tools?.gsc).length;
    const missingSitemap = monitoredIndexing.filter((p) => !p.health?.tools?.sitemap).length;

    const avgPerf = monitoredLighthouse.length
      ? Math.round(monitoredLighthouse.reduce((acc, p) => acc + (p.health?.lighthouse?.perf || 0), 0) / monitoredLighthouse.length)
      : 0;
    const avgSeo = monitoredLighthouse.length
      ? Math.round(monitoredLighthouse.reduce((acc, p) => acc + (p.health?.lighthouse?.seo || 0), 0) / monitoredLighthouse.length)
      : 0;

    const totalRoutes = projects.reduce((acc, p) => acc + (p.routes?.length || 0), 0);
    const totalInfra = projects.reduce((acc, p) => acc + (p.infrastructure?.length || 0), 0);
    const pendingMigrations = projects.filter((p) => p.domain?.future && p.domain.future.trim() !== '').length;

    const totalClicks = projects.reduce((acc, p) => acc + (Number(p.analyticsSummary?.totalClicks) || 0), 0);
    const totalWhatsApp = projects.reduce((acc, p) => acc + (Number(p.analyticsSummary?.whatsappClicks) || 0), 0);

    const byCategory = projects.reduce((acc, p) => {
      const cat = p.category || 'Sem categoria';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    const pendingRem = reminders.filter((r) => !r.completed).length;
    const doneRem = reminders.length - pendingRem;

    return {
      total, active, warning, dev,
      monitoredCount: monitoredLighthouse.length, skippedSeo,
      missingGa4, missingGsc, missingSitemap,
      avgPerf, avgSeo,
      totalRoutes, totalInfra, pendingMigrations,
      totalClicks, totalWhatsApp,
      byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1]),
      pendingRem, doneRem
    };
  }, [projects, reminders]);
  
  const clientToken = new URLSearchParams(window.location.search).get('client_token');
  if (clientToken) {
    return <PublicClientPortal token={clientToken} />;
  }

  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          // Admin no celular cai direto em Leads; demais logins (inclusive Leitor) começam no projeto
          setGlobalModule(user?.role === 'admin' && isMobileViewport() ? 'leads' : 'project');
          fetchWorkspaceData();
        }}
      />
    );
  }

  if (isLoading) {
    return <WorkspaceSkeleton activeSidePanel={activeSidePanel} />;
  }

  const pendingRemindersCount = reminders.filter((r) => !r.completed).length;

 const handleAddCustomCategory = () => {
    const val = newCategoryInput.trim();
    if (!val) return;
    const updated = Array.from(new Set([...customCategories, val]));
    setCustomCategories(updated);
    localStorage.setItem('sev_custom_categories', JSON.stringify(updated));
    setDraftProject({ ...draftProject, category: val });
    setNewCategoryInput('');
    setIsAddingCategory(false);
  };

  const handleDeleteCustomCategory = (catToDelete) => {
    if (!catToDelete || usedByOtherProjectsSet.has(catToDelete.toLowerCase())) return;
    if (modalCategories.length <= 1) return;

    const updated = customCategories.filter((c) => c.toLowerCase() !== catToDelete.toLowerCase());
    setCustomCategories(updated);
    localStorage.setItem('sev_custom_categories', JSON.stringify(updated));

    if (draftProject.category === catToDelete) {
      const fallback = modalCategories.find((c) => c !== catToDelete) || '';
      setDraftProject({ ...draftProject, category: fallback });
    }
    if (categoryChip === catToDelete) {
      setCategoryChip('Todos');
    }
  };

  const handleAddCustomStage = () => {
    const val = newStageInput.trim();
    if (!val) return;
    const updated = Array.from(new Set([...customStages, val]));
    setCustomStages(updated);
    localStorage.setItem('sev_custom_stages', JSON.stringify(updated));
    setDraftProject({ ...draftProject, status: val, statusText: val });
    setNewStageInput('');
    setIsAddingStage(false);
  };

  const openCreateModal = () => {
    const fresh = JSON.parse(JSON.stringify(EMPTY_PROJECT_TEMPLATE));
    setDraftProject(fresh);
    setTagsInput('Landing Page, VPS');
    setEditorMode('create');
    setEditorTab('geral');
    setIsEditorOpen(true);
  };

  const openEditModal = (proj = selectedProject) => {
    const clone = JSON.parse(JSON.stringify(proj));
    setDraftProject(clone);
    setTagsInput((clone.tags || []).join(', '));
    setEditorMode('edit');
    setEditorTab('geral');
    setIsEditorOpen(true);
  };

  const handleSaveProject = (e) => {
    e.preventDefault();
    if (!draftProject.title.trim()) return;
    setIsSaving(true);

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      ...draftProject,
      tags: parsedTags,
      status_text: draftProject.statusText,
      analytics_summary: draftProject.analyticsSummary
    };

    const url = editorMode === 'create' ? `${API_BASE}/projects` : `${API_BASE}/projects/${draftProject.id}`;
    const method = editorMode === 'create' ? 'POST' : 'PATCH';

    apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(async (res) => {
        const data = await res.json();
        // Ex: 422 de lead_id inválido; não fecha o modal nem injeta a resposta de erro como projeto
        if (!res.ok) throw new Error(data.message || 'Erro ao salvar projeto');
        return data;
      })
      .then((saved) => {
        const norm = normalizeProject(saved);
        if (editorMode === 'create') {
          setProjects((prev) => [norm, ...prev]);
          setSelectedProjectId(norm.id);
        } else {
          setProjects((prev) => prev.map((p) => (p.id === norm.id ? norm : p)));
        }
        setIsSaving(false);
        setIsEditorOpen(false);
        setGlobalModule('project');
      })
      .catch((err) => {
        console.error('Erro ao salvar projeto:', err);
        setIsSaving(false);
        alert(err.message);
      });
  };

  const handleDeleteProject = () => {
    setConfirmDialog({
      title: 'Excluir projeto',
      description: `Tem certeza que deseja excluir "${draftProject.title}" permanentemente?`,
      confirmLabel: 'Excluir projeto',
      onConfirm: () => {
        apiFetch(`${API_BASE}/projects/${draftProject.id}`, { method: 'DELETE' })
          .then(() => {
            const remaining = projects.filter((p) => p.id !== draftProject.id);
            setProjects(remaining);
            if (remaining.length > 0) setSelectedProjectId(remaining[0].id);
            setIsEditorOpen(false);
          })
          .catch((err) => console.error('Erro ao excluir:', err));
      }
    });
  };

  const openCreateResourceModal = (type) => {
    setResourceMode('create');
    setDraftResource({
      id: null,
      type,
      title: '',
      category: type === 'snippet' ? 'Analytics / SEO' : 'UI / Design',
      description: '',
      content: ''
    });
    setIsResourceModalOpen(true);
  };

  const openEditResourceModal = (item) => {
    setResourceMode('edit');
    setDraftResource({ ...item });
    setIsResourceModalOpen(true);
  };

  const handleSaveResource = (e) => {
    e.preventDefault();
    if (!draftResource.title.trim() || !draftResource.content.trim()) return;

    const isCreate = resourceMode === 'create';
    const url = isCreate ? `${API_BASE}/resources` : `${API_BASE}/resources/${draftResource.id}`;
    const method = isCreate ? 'POST' : 'PATCH';

    apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draftResource)
    })
      .then((res) => res.json())
      .then((saved) => {
        if (isCreate) {
          setResources((prev) => [...prev, saved]);
        } else {
          setResources((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        }
        setIsResourceModalOpen(false);
      })
      .catch((err) => console.error('Erro ao salvar recurso:', err));
  };

  const handleDeleteResource = (id) => {
    const target = resources.find((r) => r.id === id);
    const tipo = target?.type === 'snippet' ? 'snippet' : 'referência';

    setConfirmDialog({
      title: `Excluir ${tipo}`,
      description: target
        ? `Deseja remover "${target.title}" permanentemente?`
        : 'Deseja excluir este item permanentemente?',
      confirmLabel: 'Excluir',
      onConfirm: () => {
        apiFetch(`${API_BASE}/resources/${id}`, { method: 'DELETE' })
          .then(() => {
            setResources((prev) => prev.filter((r) => r.id !== id));
          })
          .catch((err) => console.error('Erro ao excluir recurso:', err));
      }
    });
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    setUserFormFeedback('');
    const isEdit = Boolean(userForm.id);
    const url = isEdit ? `${API_BASE}/users/${userForm.id}` : `${API_BASE}/users`;
    const method = isEdit ? 'PATCH' : 'POST';

    apiFetch(url, {
      method,
      body: JSON.stringify(userForm)
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Erro ao salvar usuário');
        return data;
      })
      .then((savedUser) => {
        if (isEdit) {
          setUsersList((prev) => prev.map((u) => (u.id === savedUser.id ? savedUser : u)));
          // Se você editou a sua própria conta, atualiza o estado local imediatamente
          if (currentUser?.email === savedUser.email || currentUser?.id === savedUser.id) {
            const updatedMe = { ...currentUser, ...savedUser };
            setCurrentUser(updatedMe);
            localStorage.setItem('sev_auth_user', JSON.stringify(updatedMe));
          }
        } else {
          setUsersList((prev) => [...prev, savedUser]);
        }
        setUserForm({ id: null, name: '', email: '', role: 'viewer', password: '' });
        setUserFormFeedback('Usuário salvo com sucesso!');
        setTimeout(() => setUserFormFeedback(''), 3000);
      })
      .catch((err) => setUserFormFeedback(err.message));
  };

  const handleDeleteUser = (u) => {
    setConfirmDialog({
      title: 'Revogar acesso',
      description: `Tem certeza que deseja remover o acesso de "${u.name}" (${u.email})?`,
      confirmLabel: 'Revogar acesso',
      onConfirm: () => {
        apiFetch(`${API_BASE}/users/${u.id}`, { method: 'DELETE' })
          .then(async (res) => {
            if (!res.ok) {
              const data = await res.json();
              throw new Error(data.message || 'Não foi possível excluir');
            }
            setUsersList((prev) => prev.filter((item) => item.id !== u.id));
          })
          .catch((err) => alert(err.message));
      }
    });
  };

  const seedDefaultResources = async (type) => {
    const defaults = type === 'snippet' ? DEFAULT_SNIPPETS : DEFAULT_REFERENCES;
    for (const item of defaults) {
      const res = await apiFetch(`${API_BASE}/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        const created = await res.json();
        setResources((prev) => [...prev, created]);
      }
    }
  };

  const handleCopy = (text, idKey) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(idKey);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const toggleHealthTool = (toolKey) => {
    if (!canEdit) return; // Evita clique acidental no celular ou por visitante

    const updatedHealth = {
      ...selectedProject.health,
      tools: {
        ...selectedProject.health.tools,
        [toolKey]: !selectedProject.health.tools[toolKey]
      }
    };

    setProjects((prev) =>
      prev.map((proj) => (proj.id === selectedProject.id ? { ...proj, health: updatedHealth } : proj))
    );

    apiFetch(`${API_BASE}/projects/${selectedProject.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ health: updatedHealth })
    }).catch((err) => console.error('Erro ao salvar switch:', err));
  };

  const toggleDossierSecret = (e, index) => {
    e.stopPropagation();
    if (!isAdmin) return;

    const updatedDossier = selectedProject.dossier.map((item, idx) =>
      idx === index ? { ...item, is_secret: !item.is_secret } : item
    );

    setProjects((prev) =>
      prev.map((proj) => (proj.id === selectedProject.id ? { ...proj, dossier: updatedDossier } : proj))
    );

    apiFetch(`${API_BASE}/projects/${selectedProject.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ dossier: updatedDossier })
    }).catch((err) => console.error('Erro ao ocultar campo:', err));
  };

  const toggleInfraSecret = (e, index) => {
    e.stopPropagation();
    if (!isAdmin) return;

    const updatedInfra = (selectedProject.infrastructure || []).map((srv, idx) =>
      idx === index ? { ...srv, is_secret: !srv.is_secret } : srv
    );

    setProjects((prev) =>
      prev.map((proj) => (proj.id === selectedProject.id ? { ...proj, infrastructure: updatedInfra } : proj))
    );

    apiFetch(`${API_BASE}/projects/${selectedProject.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ infrastructure: updatedInfra })
    }).catch((err) => console.error('Erro ao ocultar infra:', err));
  };

  const triggerLiveAudit = () => {
    if (!canEdit) return;
    setIsAuditing(true);
    apiFetch(`${API_BASE}/projects/${selectedProject.id}/audit`, { method: 'POST' })
      .then((res) => res.json())
      .then((updatedProj) => {
        const normalized = normalizeProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === normalized.id ? normalized : p)));
        setIsAuditing(false);
      })
      .catch(() => setIsAuditing(false));
  };

  const handleSyncGa4 = () => {
    if (!canEdit) return;
    setIsSyncingGa4(true);
    setGa4Feedback(null);
    apiFetch(`${API_BASE}/projects/${selectedProject.id}/ga4`, { method: 'POST' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || data.message || 'Erro ao sincronizar GA4');
        return data;
      })
      .then((updatedProj) => {
        const normalized = normalizeProject(updatedProj);
        setProjects((prev) => prev.map((p) => (p.id === normalized.id ? normalized : p)));
        setIsSyncingGa4(false);
        setGa4Feedback({ type: 'ok', text: 'Métricas atualizadas direto do GA4.' });
        setTimeout(() => setGa4Feedback(null), 4000);
      })
      .catch((err) => {
        setIsSyncingGa4(false);
        setGa4Feedback({ type: 'err', text: err.message });
      });
  };

  const handleShareClientPortal = () => {
    const existingToken = selectedProject.domain?.share_token;
    if (existingToken) {
      const url = `${window.location.origin}/?client_token=${existingToken}`;
      handleCopy(url, `share-${selectedProject.id}`);
      return;
    }

    if (!isAdmin) return;

    apiFetch(`${API_BASE}/projects/${selectedProject.id}/share-token`, { method: 'POST' })
      .then((res) => res.json())
      .then((updated) => {
        const norm = normalizeProject(updated);
        setProjects((prev) => prev.map((p) => (p.id === norm.id ? norm : p)));
        const url = `${window.location.origin}/?client_token=${norm.domain.share_token}`;
        handleCopy(url, `share-${selectedProject.id}`);
      });
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!canEdit || !newReminderText.trim()) return;

    const targetId = newReminderProjectId || selectedProject.id;
    const targetObj = projects.find((p) => p.id === targetId);
    const targetTitle = targetId === 'geral-agencia' ? 'Geral / Sev Market' : (targetObj?.title || selectedProject.title);

    const payload = {
      project_id: targetId === 'geral-agencia' ? selectedProject.id : targetId,
      project_title: targetTitle,
      title: newReminderText.trim(),
      frequency: newReminderFreq,
      category: 'Operação'
    };

    apiFetch(`${API_BASE}/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then((res) => res.json())
      .then((created) => {
        setReminders((prev) => [normalizeReminder(created), ...prev]);
        setNewReminderText('');
      });
  };

  const toggleReminderDone = (id) => {
    if (!canEdit) return;
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r)));
    apiFetch(`${API_BASE}/reminders/${id}/toggle`, { method: 'PATCH' }).catch(() => {});
  };

  const deleteReminder = (id) => {
    if (!canEdit) return;
    const target = reminders.find((r) => r.id === id);

    setConfirmDialog({
      title: 'Excluir lembrete',
      description: target
        ? `Deseja excluir o lembrete "${target.title}"?`
        : 'Deseja excluir este lembrete?',
      confirmLabel: 'Excluir',
      onConfirm: () => {
        setReminders((prev) => prev.filter((r) => r.id !== id));
        apiFetch(`${API_BASE}/reminders/${id}`, { method: 'DELETE' }).catch(() => {});
      }
    });
  };

  const generateWhatsAppReport = (project) => {
    const s = project.analyticsSummary || {};
    const period = s.period || 'Últimos 30 dias';
    const users = Number(s.activeUsers ?? s.totalClicks ?? 0);
    const whatsapp = Number(s.whatsappClicks ?? 0);
    const engagement = Number(s.engagementCount ?? 0);
    const conversionRate = users > 0 ? ((whatsapp / users) * 100).toFixed(1).replace('.', ',') : null;

    const lines = [
      `Olá! Passando para compartilhar o resultado da página *${project.title}* (${period}):`,
      '',
      `👀 *Pessoas que visitaram sua página:* ${users}`,
      `📲 *Cliques diretos para o seu WhatsApp:* ${whatsapp}${conversionRate && whatsapp > 0 ? ` (${conversionRate}% de conversão)` : ''}`
    ];

    if (engagement > 0) {
      lines.push(
        s.topEngagementEvent
          ? `✨ *Interações na página:* ${engagement} (destaque: ${s.topEngagementEvent})`
          : `✨ *Interações na página (simulador, chat ou links):* ${engagement}`
      );
    }
    if (s.topSource) {
      lines.push(`🏆 *O que mais gerou contatos:* ${s.topSource}`);
    }
    if (s.topCity) {
      lines.push(`📍 *Região com maior procura:* ${s.topCity}`);
    }
    if (!s.topSource && !s.topCity && s.topPage && s.topPage !== '/index.html' && s.topPage !== '/') {
      lines.push(`🔥 *Seção mais acessada:* ${s.topPage}`);
    }

    lines.push('');
    lines.push('🟢 *Status da página:* No ar, segura (SSL) e otimizada para o Google.');
    return lines.join('\n');
  };

  const activeStageMeta = getStageMeta(selectedProject.status);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-950 text-slate-100 text-left font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* BACKGROUND TECNOLÓGICO */}
      <TechnoBackground />

      {/* CONTAINER PRINCIPAL (1 Coluna Fluida no Mobile | 65% 23% 12% no Desktop) */}
      <div className="relative z-10 flex flex-col lg:flex-row gap-5 w-full h-full p-3 sm:p-4 xl:p-6 overflow-hidden">
        
        {/* ===================================================================
            PAINEL ESQUERDO (Expande automaticamente ao minimizar a lateral)
        =================================================================== */}
        <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">          
          {/* HEADER LIQUID GLASS RESPONSIVO */}
          <header className="sticky top-0 z-30 flex flex-col items-center w-full mb-3 lg:mb-5 shrink-0">
            <div className="w-full px-3 py-2.5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              
              {/* Linha Superior Mobile: Logo + Gaveta de Projetos + Destrava Mobile */}
              <div className="flex items-center justify-between w-full sm:w-auto">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border border-cyan-400/25 text-cyan-300 font-semibold text-xs tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>SEV WORKSPACE</span>
                </div>

                <div className="flex sm:hidden items-center gap-1.5">
                  {isAdmin && (
                    <button
                      onClick={() => setAllowMobileEdit(!allowMobileEdit)}
                      title="Liberar ou bloquear edições no celular"
                      className={`p-1.5 rounded-xl border text-xs flex items-center gap-1 transition ${
                        allowMobileEdit
                          ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {allowMobileEdit ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    </button>
                  )}
                  <button
                    onClick={() => setIsMobileDrawerOpen(true)}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Menu className="w-3.5 h-3.5" />
                    <span>Projetos ({projects.length})</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs"
                  >
                    Sair
                  </button>
                </div>
              </div>

              {/* Abas Globais (Deslizáveis no Mobile) */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5 sm:pb-0">
                <button
                  onClick={() => setGlobalModule('project')}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    globalModule === 'project'
                      ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="truncate max-w-[140px] sm:max-w-[180px]">{selectedProject.title}</span>
                </button>

                <button
                  onClick={() => setGlobalModule('reminders')}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    globalModule === 'reminders'
                      ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Lembretes</span>
                  {pendingRemindersCount > 0 && (
                    <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                      {pendingRemindersCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setGlobalModule('devguide')}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    globalModule === 'devguide'
                      ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Guia de Dev</span>
                </button>

                <button
                  onClick={() => setGlobalModule('refs')}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    globalModule === 'refs'
                      ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Bookmark className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Referências</span>
                </button>

                {/* Leads: só Admin; no mobile vem primeiro na faixa de abas */}
                {isAdmin && (
                  <button
                    onClick={() => setGlobalModule('leads')}
                    className={`shrink-0 max-lg:order-first flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                      globalModule === 'leads'
                        ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Leads</span>
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => setGlobalModule('users')}
                    className={`shrink-0 flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                      globalModule === 'users'
                        ? 'bg-white/[0.12] text-white border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Acessos</span>
                  </button>
                )}
              </div>

              {/* Ações Direitas (Tablet / Desktop) */}
              <div className="hidden sm:flex items-center gap-2 pr-1 shrink-0">
                <button
                  onClick={() => setIsMobileDrawerOpen(true)}
                  className="lg:hidden px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Menu className="w-3.5 h-3.5" />
                  <span>Projetos ({projects.length})</span>
                </button>
                {isMobile && isAdmin && (
                  <button
                    onClick={() => setAllowMobileEdit(!allowMobileEdit)}
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono flex items-center gap-1 ${
                      allowMobileEdit
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {allowMobileEdit ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    <span>{allowMobileEdit ? 'EDIÇÃO LIBERADA' : 'MODO LEITURA'}</span>
                  </button>
                )}
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 select-none px-1">
                  {isAdmin ? 'Admin' : 'Leitor'}
                </span>
                <button
                  onClick={fetchWorkspaceData}
                  title="Sincronizar com o PostgreSQL"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs transition"
                >
                  Sair
                </button>
              </div>
            </div>

            {/* DOCK HORIZONTAL RÁPIDA DE PROJETOS (APENAS MOBILE/TABLET) */}
            <div className="lg:hidden w-full mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {projects.map((proj) => {
                const active = proj.id === selectedProject.id;
                const meta = getStageMeta(proj.status);
                return (
                  <button
                    key={proj.id}
                    onClick={() => {
                      setSelectedProjectId(proj.id);
                      setGlobalModule('project');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2 border transition ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-white/[0.03] text-slate-400 border-white/10'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    <span className="truncate max-w-[130px]">{proj.title}</span>
                  </button>
                );
              })}
            </div>

            {globalModule === 'project' && (
              <div className="relative flex flex-col items-center w-full mt-1 lg:mt-0">
                <div className="hidden lg:flex relative items-center justify-center">
                  <div className="h-2.5 w-72 backdrop-blur-xl bg-white/[0.05] border-x border-white/15" />
                </div>

                <div className="w-full lg:w-auto overflow-x-auto no-scrollbar flex items-center justify-start lg:justify-center gap-1.5 px-2.5 py-1.5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/15 shadow-[0_15px_35px_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.1)]">
                  {[
                    { id: 'overview', label: 'Visão 360°' },
                    { id: 'ficha', label: 'Ficha & Paleta' },
                    { id: 'architecture', label: 'Rotas & Infra' },
                    { id: 'seo', label: 'Saúde & SEO' },
                    { id: 'notes', label: 'Anotações' }
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setProjectSubTab(sub.id)}
                      className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                        projectSubTab === sub.id
                          ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </header>

          {/* CORPO ROLÁVEL DO WORKSPACE */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-5 pb-8">
            {globalModule === 'project' && (
              <>
                <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                        {selectedProject.category}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${activeStageMeta.dot}`} />
                        {selectedProject.statusText || activeStageMeta.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-end gap-4">
                      <h1 className="!mb-2 !mt-4 text-xl sm:text-2xl font-bold leading-none tracking-tight text-white ">
                        {selectedProject.title}
                      </h1>
                      {canEdit && (
                        <button
                          onClick={() => openEditModal(selectedProject)}
                          className="!mb-4 !mt-4 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs text-slate-200 hover:text-cyan-200 flex items-center gap-1.5 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Editar Projeto</span>
                        </button>
                      )}
                      {(isAdmin || selectedProject.domain?.share_token) && (
                        <button
                          onClick={handleShareClientPortal}
                          className="!mb-4 !mt-4 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-1.5 transition"
                        >
                          {copiedKey === `share-${selectedProject.id}` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Link Copiado!</span>
                            </>
                          ) : (
                            <>
                              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Link do Cliente</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{selectedProject.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 bg-black/35 p-3 rounded-xl border border-white/10">
                    <div className="text-left sm:text-right min-w-0">
                      <div className="flex items-center sm:justify-end gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400">Domínio:</span>
                        <span className="text-xs font-mono font-semibold text-cyan-300 truncate">
                          {selectedProject.domain.current || 'Não definido'}
                        </span>
                      </div>

                      {selectedProject.domain.future && selectedProject.domain.future.trim() !== '' && (
                        <div className="flex items-center sm:justify-end gap-1.5 mt-1">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">Futuro:</span>
                          <span className="text-xs font-mono text-indigo-300 truncate">
                            {selectedProject.domain.future}
                          </span>
                        </div>
                      )}

                      {selectedProject.domain.dnsProvider && (
                        <p className="text-[10px] text-slate-500 mt-1">
                          DNS: {selectedProject.domain.dnsProvider}
                        </p>
                      )}
                    </div>
                    {selectedProject.domain.current && (
                      <a
                        href={`https://${selectedProject.domain.current}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-slate-200 hover:text-cyan-200 transition shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                  {/* COLUNA 1: FICHA DINÂMICA */}
                  {(projectSubTab === 'overview' || projectSubTab === 'ficha') && (
                    <section
                      className={`${
                        projectSubTab === 'ficha' ? 'xl:col-span-3' : 'xl:col-span-1'
                      } p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col justify-between space-y-5`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                            <FileCode className="w-4 h-4 text-cyan-400" />
                            <span>Ficha & Campos Customizados</span>
                          </h2>
                          {canEdit && (
                            <button
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('ficha');
                              }}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" /> Campo
                            </button>
                          )}
                        </div>

                        {selectedProject.dossier.length === 0 ? (
                          <div className="p-4 rounded-xl bg-black/25 border border-white/5 text-xs text-slate-500">
                            Nenhum campo cadastrado.
                          </div>
                        ) : (
                          <div className={`grid gap-2.5 ${projectSubTab === 'ficha' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                            {selectedProject.dossier.map((item, idx) => {
                              const copyId = `dossier-${selectedProject.id}-${idx}`;
                              const isCopied = copiedKey === copyId;
                              const isMaskedForViewer = Boolean(item.masked);

                              return (
                                <div
                                  key={idx}
                                  onClick={() => !isMaskedForViewer && handleCopy(item.value, copyId)}
                                  className={`group p-3 rounded-xl bg-black/35 border transition flex items-center justify-between gap-2 ${
                                    isMaskedForViewer
                                      ? 'border-white/5 opacity-75 cursor-not-allowed'
                                      : 'border-white/5 hover:bg-white/[0.06] hover:border-cyan-500/30 cursor-pointer'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {item.category && (
                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400/80">
                                          {item.category}
                                        </span>
                                      )}
                                      <span className="text-[11px] text-slate-400 truncate">
                                        {item.category ? `· ${item.label}` : item.label}
                                      </span>
                                      {isAdmin && item.is_secret && (
                                        <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                          Oculto p/ Leitor
                                        </span>
                                      )}
                                    </div>
                                    <p
                                      className={`text-xs font-medium truncate mt-1 font-mono ${
                                        isMaskedForViewer ? 'text-amber-400/80 tracking-widest' : 'text-slate-100'
                                      }`}
                                    >
                                      {item.value}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {isAdmin && (
                                      <button
                                        type="button"
                                        onClick={(e) => toggleDossierSecret(e, idx)}
                                        title={
                                          item.is_secret
                                            ? 'Oculto para Leitor no Backend (Clique para liberar)'
                                            : 'Visível para Leitor (Clique para ocultar no Backend)'
                                        }
                                        className={`p-1.5 rounded-lg border transition ${
                                          item.is_secret
                                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                                            : 'bg-white/[0.04] border-transparent text-slate-500 hover:text-slate-200 hover:bg-white/10'
                                        }`}
                                      >
                                        {item.is_secret ? (
                                          <EyeOff className="w-3.5 h-3.5" />
                                        ) : (
                                          <Eye className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    )}

                                    {!isMaskedForViewer && (
                                      <div className="p-1.5 rounded-lg bg-white/[0.04] group-hover:bg-cyan-500/20 transition">
                                        {isCopied ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300" />
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-white/10">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Palette className="w-3.5 h-3.5 text-indigo-400" />
                            Paleta Hex do Projeto
                          </span>
                          {canEdit && (
                            <button
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('ficha');
                              }}
                              className="text-[11px] text-indigo-400 hover:text-indigo-300"
                            >
                              Editar Cores
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedProject.palette.map((color, idx) => {
                            const colorKey = `color-${selectedProject.id}-${idx}`;
                            return (
                              <button
                                key={idx}
                                onClick={() => handleCopy(color.hex, colorKey)}
                                className="flex items-center gap-2.5 p-2 rounded-xl bg-black/35 hover:bg-white/[0.06] border border-white/5 hover:border-white/20 transition text-left"
                              >
                                <span
                                  className="w-6 h-6 rounded-lg border border-white/20 shrink-0 shadow-inner"
                                  style={{ backgroundColor: color.hex }}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-medium text-slate-200 truncate">{color.name}</p>
                                  <p className="text-[10px] font-mono text-slate-400">
                                    {copiedKey === colorKey ? 'Copiado!' : color.hex}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  )}

                  {/* COLUNA 2: ARQUITETURA, ROTAS & INFRA */}
                  {(projectSubTab === 'overview' || projectSubTab === 'architecture') && (
                    <section
                      className={`${
                        projectSubTab === 'architecture' ? 'xl:col-span-3' : 'xl:col-span-1'
                      } p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col space-y-5`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                            <Layers className="w-4 h-4 text-indigo-400" />
                            <span>Árvore de Rotas & Subpáginas</span>
                          </h2>
                          {canEdit && (
                            <button
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('rotas');
                              }}
                              className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" /> Rota
                            </button>
                          )}
                        </div>

                        <div className="relative pl-3 border-l-2 border-cyan-500/25 space-y-3">
                          {selectedProject.routes.map((route, idx) => (
                            <div
                              key={idx}
                              className="relative p-3.5 rounded-xl bg-black/35 border border-white/5 hover:border-cyan-500/30 transition group"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`h-2 w-2 rounded-full shrink-0 ${
                                        route.status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                                      }`}
                                    />
                                    <p className="text-xs font-semibold text-white">{route.name}</p>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px] font-mono">
                                    <span className="text-cyan-300/90">{route.path}</span>
                                    {route.folder && (
                                      <>
                                        <span className="text-slate-600">·</span>
                                        <span className="text-slate-500">dir: {route.folder}</span>
                                      </>
                                    )}
                                  </div>
                                  {route.note && (
                                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{route.note}</p>
                                  )}
                                </div>

                                <a
                                  href={`https://${selectedProject.domain.current}${route.path === '/index.html' ? '' : route.path}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-200 transition shrink-0"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* MAPA DE INFRAESTRUTURA E SERVIÇOS (COM BOTÃO DE OLHO PARA OCULTAR DO LEITOR) */}
                      <div className="pt-4 border-t border-white/10">
                        <div className="flex items-center justify-between mb-3">
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-cyan-400" />
                            <span>Mapa de Infraestrutura & Custos</span>
                          </h2>
                          {canEdit && (
                            <button
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('rotas');
                              }}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" /> Serviço
                            </button>
                          )}
                        </div>

                        {selectedProject.infrastructure?.length === 0 ? (
                          <div className="p-3.5 rounded-xl bg-black/25 border border-white/5 text-xs text-slate-500">
                            Nenhuma infraestrutura mapeada (Ex: VPS, Banco Azure, Render, Vercel).
                          </div>
                        ) : (
                          <div className={`grid gap-2.5 ${projectSubTab === 'architecture' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                            {(selectedProject.infrastructure || []).map((srv, idx) => {
                              const copyId = `infra-${selectedProject?.id}-${idx}`;
                              const isMaskedInfra = Boolean(srv.masked);
                              const isPaidOrCredit =
                                (srv.cost_status || '').toLowerCase().includes('crédito') ||
                                (srv.cost_status || '').toLowerCase().includes('pago') ||
                                (srv.cost_status || '').includes('$');

                              return (
                                <div
                                  key={idx}
                                  className="p-3.5 rounded-xl bg-black/40 border border-white/10 hover:border-cyan-500/30 transition space-y-2.5"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-white">{srv.name}</p>
                                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-1.5 text-[11px]">
                                        <span className="font-mono uppercase text-[10px] text-cyan-300/90">
                                          {srv.type || 'Serviço'}
                                        </span>
                                        {srv.provider && (
                                          <>
                                            <span className="text-slate-600">·</span>
                                            <span className="text-slate-300">{srv.provider}</span>
                                          </>
                                        )}
                                        {srv.cost_status && (
                                          <>
                                            <span className="text-slate-600">·</span>
                                            <span className="font-mono text-slate-400">{srv.cost_status}</span>
                                          </>
                                        )}
                                        {isAdmin && srv.is_secret && (
                                          <>
                                            <span className="text-slate-600">·</span>
                                            <span className="font-mono text-amber-400/80">Oculto</span>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {isAdmin && (
                                      <button
                                        type="button"
                                        onClick={(e) => toggleInfraSecret(e, idx)}
                                        title={
                                          srv.is_secret
                                            ? 'IP/Notas ocultos para Leitor (Clique para liberar)'
                                            : 'Visível para Leitor (Clique para ocultar IP/Notas)'
                                        }
                                        className={`p-1.5 rounded-lg border transition shrink-0 ${
                                          srv.is_secret
                                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                            : 'bg-white/[0.04] border-transparent text-slate-500 hover:text-slate-200 hover:bg-white/10'
                                        }`}
                                      >
                                        {srv.is_secret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                      </button>
                                    )}
                                  </div>

                                  {srv.url_or_ip && (
                                    <div
                                      onClick={() => !isMaskedInfra && handleCopy(srv.url_or_ip, copyId)}
                                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/5 group ${
                                        isMaskedInfra ? 'cursor-not-allowed opacity-70' : 'hover:bg-white/[0.07] cursor-pointer'
                                      }`}
                                    >
                                      <span className="text-[11px] font-mono text-slate-300 truncate">
                                        {srv.url_or_ip}
                                      </span>
                                      {!isMaskedInfra && (
                                        copiedKey === copyId ? (
                                          <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                        ) : (
                                          <Copy className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                                        )
                                      )}
                                    </div>
                                  )}

                                  {srv.notes && (
                                    <p className="text-[11px] text-slate-400 leading-relaxed border-t border-white/5 pt-1.5">
                                      {srv.notes}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* COLUNA 3: SAÚDE & SEO */}
                  {(projectSubTab === 'overview' || projectSubTab === 'seo') && (
                    <section
                      className={`${
                        projectSubTab === 'seo' ? 'xl:col-span-3' : 'xl:col-span-1'
                      } p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col justify-between space-y-5`}
                    >
                      {isLighthouseSkipped(selectedProject.health) && isIndexingSkipped(selectedProject.health) ? (
                        <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-3 my-auto">
                          <Gauge className="w-7 h-7 text-slate-600" />
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-slate-300">
                              Saúde & SEO desativados
                            </p>
                            <p className="text-[11px] text-slate-500 max-w-xs">
                              Lighthouse e Indexação estão desativados para este projeto.
                            </p>
                          </div>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('seo');
                              }}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 underline"
                            >
                              Reativar nas configurações
                            </button>
                          )}
                        </div>
                      ) : (
                        <div>
                          {/* Bloco Lighthouse */}
                          {isLighthouseSkipped(selectedProject.health) ? (
                            <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 mb-5 flex items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-semibold text-slate-300">Lighthouse desativado</p>
                                <p className="text-[11px] text-slate-500">Métricas de auditoria não monitoradas.</p>
                              </div>
                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openEditModal(selectedProject);
                                    setEditorTab('seo');
                                  }}
                                  className="text-[11px] text-cyan-400 hover:text-cyan-300 underline shrink-0"
                                >
                                  Configurar
                                </button>
                              )}
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                                  <Gauge className="w-4 h-4 text-emerald-400" />
                                  <span>Lighthouse Scores</span>
                                </h2>
                                {canEdit && projectSubTab === 'seo' && (
                                  <button
                                    onClick={triggerLiveAudit}
                                    disabled={isAuditing}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 flex items-center gap-1 transition"
                                  >
                                    <RefreshCw className={`w-3 h-3 ${isAuditing ? 'animate-spin' : ''}`} />
                                    <span>{isAuditing ? 'Auditando...' : 'Auditar URL'}</span>
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2.5 mb-5">
                                <CircularLighthouseGauge score={selectedProject.health.lighthouse.perf} label="Performance" />
                                <CircularLighthouseGauge score={selectedProject.health.lighthouse.seo} label="SEO" />
                                <CircularLighthouseGauge score={selectedProject.health.lighthouse.best} label="Best Practices" />
                                <CircularLighthouseGauge score={selectedProject.health.lighthouse.a11y} label="Acessibilidade" />
                              </div>
                            </>
                          )}

                          {/* Bloco Switches de Indexação */}
                          {isIndexingSkipped(selectedProject.health) ? (
                            <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-semibold text-slate-300">Indexação & Tags desativadas</p>
                                <p className="text-[11px] text-slate-500">GA4, GSC, sitemap e robots.txt ignorados.</p>
                              </div>
                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openEditModal(selectedProject);
                                    setEditorTab('seo');
                                  }}
                                  className="text-[11px] text-cyan-400 hover:text-cyan-300 underline shrink-0"
                                >
                                  Configurar
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                  Switches de Indexação & Tags
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {canEdit ? 'Salvo no Postgres' : 'Somente Leitura'}
                                </span>
                              </div>

                              {[
                                { key: 'ga4', label: 'Google Analytics 4 (GA4)', desc: 'Rastreamento de tráfego e cliques' },
                                { key: 'gsc', label: 'Google Search Console', desc: 'Propriedade verificada no Google' },
                                { key: 'sitemap', label: 'Arquivo sitemap.xml', desc: 'Índice de rotas enviado ao GSC' },
                                { key: 'robots', label: 'Arquivo robots.txt', desc: 'Permissões de crawling ativas' },
                                { key: 'clarity', label: 'Microsoft Clarity', desc: 'Mapas de calor e gravações de sessão' }
                              ].map((tool) => {
                                const isActive = Boolean(selectedProject.health?.tools?.[tool.key]);
                                const clarityUrl = tool.key === 'clarity' ? selectedProject.health?.clarityUrl?.trim() : '';

                                return (
                                  <div
                                    key={tool.key}
                                    role={canEdit ? 'button' : undefined}
                                    tabIndex={canEdit ? 0 : undefined}
                                    onClick={() => toggleHealthTool(tool.key)}
                                    onKeyDown={(e) => {
                                      if (canEdit && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        toggleHealthTool(tool.key);
                                      }
                                    }}
                                    className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                                      canEdit ? 'cursor-pointer' : 'cursor-default'
                                    } ${
                                      isActive
                                        ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-400/50'
                                        : 'bg-rose-950/20 border-rose-500/25 hover:border-rose-400/50'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <p className="text-xs font-medium text-slate-200">{tool.label}</p>
                                      <p className="text-[10px] text-slate-400">{tool.desc}</p>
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
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 ${
                                          isActive
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                        }`}
                                      >
                                        {isActive ? (
                                          <>
                                            <ShieldCheck className="w-3.5 h-3.5" />
                                            <span>Ativo</span>
                                          </>
                                        ) : (
                                          <>
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            <span>Pendente</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Resumo GA4 p/ WhatsApp */}
                              <div className="pt-4 mt-2 border-t border-white/10">
                                <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 space-y-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                                      <Send className="w-3.5 h-3.5 text-cyan-400" />
                                      Resumo GA4 p/ WhatsApp
                                    </span>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          openEditModal(selectedProject);
                                          setEditorTab('seo');
                                        }}
                                        className="text-[11px] text-cyan-400 hover:text-cyan-300 transition"
                                      >
                                        Editar
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="text-[11px] text-slate-300 leading-relaxed space-y-0.5">
                                      <p>
                                        Usuários: <strong>{selectedProject.analyticsSummary.activeUsers ?? selectedProject.analyticsSummary.totalClicks ?? 0}</strong>
                                        {selectedProject.analyticsSummary.sessions > 0 && (
                                          <> · Sessões: <strong>{selectedProject.analyticsSummary.sessions}</strong></>
                                        )}
                                        {' '}· WhatsApp: <strong className="text-emerald-300">{selectedProject.analyticsSummary.whatsappClicks ?? 0}</strong>
                                        {(selectedProject.analyticsSummary.engagementCount ?? 0) > 0 && (
                                          <> · Engajamento: <strong>{selectedProject.analyticsSummary.engagementCount}</strong></>
                                        )}
                                      </p>
                                      <p className="text-slate-400">
                                        {selectedProject.analyticsSummary.topSource || selectedProject.analyticsSummary.topCity ? (
                                          <>
                                            {selectedProject.analyticsSummary.topSource && (
                                              <>Canal: <span className="text-cyan-300 font-medium">{selectedProject.analyticsSummary.topSource}</span></>
                                            )}
                                            {selectedProject.analyticsSummary.topSource && selectedProject.analyticsSummary.topCity && ' · '}
                                            {selectedProject.analyticsSummary.topCity && (
                                              <>Cidade: <span className="text-indigo-300 font-medium">{selectedProject.analyticsSummary.topCity}</span></>
                                            )}
                                          </>
                                        ) : (
                                          <>Destaque: <code className="text-cyan-300">{selectedProject.analyticsSummary.topPage || 'Aguardando dados'}</code></>
                                        )}
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                                      {canEdit && (
                                        <button
                                          type="button"
                                          onClick={handleSyncGa4}
                                          disabled={isSyncingGa4}
                                          title="Sincronizar últimos 30 dias via API do GA4"
                                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[11px] font-medium text-emerald-200 flex items-center gap-1.5 transition disabled:opacity-50"
                                        >
                                          <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isSyncingGa4 ? 'animate-spin' : ''}`} />
                                          <span>{isSyncingGa4 ? 'Sync...' : 'Sync GA4'}</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopy(generateWhatsAppReport(selectedProject), `report-${selectedProject.id}`)
                                        }
                                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-[11px] font-medium text-slate-200 hover:text-cyan-200 flex items-center gap-1.5 transition"
                                      >
                                        {copiedKey === `report-${selectedProject.id}` ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                                            <span>Copiado</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3.5 h-3.5 text-cyan-400" />
                                            <span>Copiar</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>

                                  {ga4Feedback && (
                                    <p className={`text-[11px] ${ga4Feedback.type === 'err' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                      {ga4Feedback.text}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  )}

                  {/* SUB-ABA: ANOTAÇÕES DO PROJETO */}
                  {projectSubTab === 'notes' && (
                    <section className="xl:col-span-3 p-4 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 space-y-4">
                      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                          <StickyNote className="w-4 h-4 text-cyan-400" />
                          <span>Anotações do Projeto</span>
                        </h2>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              openEditModal(selectedProject);
                              setEditorTab('notas');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs text-slate-200 hover:text-cyan-200 flex items-center gap-1.5 transition"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Editar Anotações</span>
                          </button>
                        )}
                      </div>

                      {selectedProject.notes && selectedProject.notes.trim() !== '' ? (
                        <div className="p-4 rounded-xl bg-black/35 border border-white/5 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {selectedProject.notes}
                        </div>
                      ) : (
                        <div className="p-8 rounded-xl bg-black/25 border border-white/5 text-center space-y-2">
                          <p className="text-xs text-slate-400">Nenhuma anotação registrada para este projeto.</p>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                openEditModal(selectedProject);
                                setEditorTab('notas');
                              }}
                              className="text-xs text-cyan-400 hover:text-cyan-300 underline"
                            >
                              Adicionar primeira anotação
                            </button>
                          )}
                        </div>
                      )}
                    </section>
                  )}
                </div>
              </>
            )}

            {/* ===============================================================
                MODO 2: LEMBRETES
            =============================================================== */}
            {globalModule === 'reminders' && (
              <div className="p-4 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10">
                <div className="mb-6">
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
                    <CalendarClock className="w-6 h-6 text-amber-400" />
                    <span>Central de Lembretes & Entregas Recorrentes</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Acompanhe as entregas periódicas e pendências operacionais dos projetos.
                  </p>
                </div>

                {canEdit && (
                  <form onSubmit={handleAddReminder} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-8 p-4 rounded-xl bg-black/40 border border-white/10">
                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        Projeto / Cliente
                      </label>
                      <select
                        value={newReminderProjectId || selectedProject.id}
                        onChange={(e) => setNewReminderProjectId(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan-200 font-medium focus:outline-none focus:border-cyan-400"
                      >
                        {projects.map((proj) => (
                          <option key={proj.id} value={proj.id}>
                            {proj.title}
                          </option>
                        ))}
                        <option value="geral-agencia">Geral / Agência</option>
                      </select>
                    </div>

                    <div className="md:col-span-5">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        Tarefa ou Entrega
                      </label>
                      <input
                        type="text"
                        value={newReminderText}
                        onChange={(e) => setNewReminderText(e.target.value)}
                        placeholder="Ex: Enviar relatório mensal de cliques GA4..."
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        Frequência
                      </label>
                      <select
                        value={newReminderFreq}
                        onChange={(e) => setNewReminderFreq(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Mensal · Todo dia 05">Mensal · Dia 05</option>
                        <option value="Quinzenal">Quinzenal</option>
                        <option value="Semanal">Semanal</option>
                        <option value="Urgente · Único">Urgente · Único</option>
                        <option value="Pré-Deploy">Pré-Deploy</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2 px-4 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Agendar</span>
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className={`p-4 rounded-xl border transition flex items-center justify-between gap-4 ${
                        rem.completed
                          ? 'bg-black/20 border-white/5 opacity-55'
                          : 'bg-black/45 border-white/10 hover:border-amber-400/30'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => toggleReminderDone(rem.id)}
                          className={`mt-0.5 text-slate-400 transition ${canEdit ? 'hover:text-emerald-400' : 'cursor-default'}`}
                        >
                          {rem.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-cyan-300">{rem.projectTitle}</span>
                            <span className="text-slate-600">·</span>
                            <span className="text-[11px] font-mono text-slate-400">{rem.frequency}</span>
                          </div>
                          <p className={`text-sm mt-2 ${rem.completed ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                            {rem.title}
                          </p>
                        </div>
                      </div>

                      {canEdit && (
                        <button
                          onClick={() => deleteReminder(rem.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ===============================================================
                MODO 3: GUIA DEV
            =============================================================== */}
            {globalModule === 'devguide' && (
              <div className="p-4 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
                      <Terminal className="w-6 h-6 text-indigo-400" />
                      <span>Guia de Desenvolvimento & Snippets</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5">
                      Blocos de código padronizados para colar nos projetos ou sistemas na VPS.
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-2 shrink-0">
                      {snippetsList.length === 0 && (
                        <button
                          onClick={() => seedDefaultResources('snippet')}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition"
                        >
                          Carregar Padrões
                        </button>
                      )}
                      <button
                        onClick={() => openCreateResourceModal('snippet')}
                        className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-xs font-semibold text-indigo-200 flex items-center gap-1.5 transition"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Novo Snippet</span>
                      </button>
                    </div>
                  )}
                </div>

                {snippetsList.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-black/35 border border-white/5 text-center">
                    <p className="text-xs text-slate-400">Nenhum snippet salvo no banco ainda.</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {snippetsList.map((snip) => (
                      <div key={snip.id} className="p-4 sm:p-5 rounded-xl bg-black/45 border border-white/10 text-left">
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              {snip.category}
                            </span>
                            <h3 className="text-sm font-semibold text-white mt-2">{snip.title}</h3>
                            {snip.description && (
                              <p className="text-xs text-slate-400 mt-1">{snip.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleCopy(snip.content, `snip-${snip.id}`)}
                              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 transition"
                            >
                              {copiedKey === `snip-${snip.id}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copiar Código</span>
                                </>
                              )}
                            </button>
                            {canEdit && (
                              <>
                                <button
                                  onClick={() => openEditResourceModal(snip)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-cyan-300 border border-white/10 transition"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteResource(snip.id)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 border border-white/10 transition"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <pre className="mt-3 p-3.5 rounded-xl bg-[#030508] border border-white/5 text-[11px] font-mono text-cyan-200 overflow-x-auto text-left">
                          <code>{snip.content}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===============================================================
                MODO 4: REFERÊNCIAS
            =============================================================== */}
            {globalModule === 'refs' && (
              <div className="p-4 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
                      <Bookmark className="w-6 h-6 text-emerald-400" />
                      <span>Banco de Referências & Ferramentas</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5">
                      Links rápidos para inspiração visual e validação de páginas.
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-2 shrink-0">
                      {referencesList.length === 0 && (
                        <button
                          onClick={() => seedDefaultResources('reference')}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition"
                        >
                          Carregar Padrões
                        </button>
                      )}
                      <button
                        onClick={() => openCreateResourceModal('reference')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-xs font-semibold text-emerald-200 flex items-center gap-1.5 transition"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Nova Referência</span>
                      </button>
                    </div>
                  )}
                </div>

                {referencesList.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-black/35 border border-white/5 text-center">
                    <p className="text-xs text-slate-400">Nenhuma referência cadastrada ainda.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {referencesList.map((ref) => (
                      <div
                        key={ref.id}
                        className="group p-4 sm:p-5 rounded-xl bg-black/40 hover:bg-white/[0.04] border border-white/10 hover:border-emerald-400/40 transition flex flex-col justify-between text-left"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 leading-none rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                              {ref.category}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {canEdit && (
                                <>
                                  <button
                                    onClick={() => openEditResourceModal(ref)}
                                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-cyan-300 transition"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteResource(ref.id)}
                                    className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 transition"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <a
                                href={ref.content}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 transition"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                          <h3 className="text-sm font-bold text-white mt-3">{ref.title}</h3>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{ref.description}</p>
                        </div>
                        <a
                          href={ref.content}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-emerald-400/90 hover:text-emerald-300 truncate block"
                        >
                          {ref.content}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===============================================================
                MODO LEADS & CLIENTES (APENAS ADMIN · CRIAR/EDITAR LIBERADO NO CELULAR)
            =============================================================== */}
            {globalModule === 'leads' && isAdmin && (
              <LeadsModule
                leads={leads}
                setLeads={setLeads}
                projects={projects}
                canDelete={canEdit}
                setConfirmDialog={setConfirmDialog}
                onLeadDeleted={(leadId) =>
                  setProjects((prev) => prev.map((p) => (p.lead_id === leadId ? { ...p, lead_id: null } : p)))
                }
                onOpenProject={(projectId) => {
                  setSelectedProjectId(projectId);
                  setGlobalModule('project');
                }}
              />
            )}

            {/* ===============================================================
                MODO 5: GERENCIAMENTO DE USUÁRIOS & CREDENCIAIS (APENAS ADMIN)
            =============================================================== */}
            {globalModule === 'users' && isAdmin && (
              <div className="p-4 sm:p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 space-y-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
                    <ShieldCheck className="w-6 h-6 text-cyan-400" />
                    <span>Controle de Usuários & Credenciais de Produção</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Gerencie seu acesso de Administrador, a conta do seu sócio e os logins de visitantes guiados.
                  </p>
                </div>

                <form onSubmit={handleSaveUser} className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {userForm.id ? `Editando Usuário: ${userForm.name}` : 'Cadastrar Novo Usuário'}
                    </span>
                    {userForm.id && (
                      <button
                        type="button"
                        onClick={() => setUserForm({ id: null, name: '', email: '', role: 'viewer', password: '' })}
                        className="text-xs text-slate-400 hover:text-white underline"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </div>

                  {userFormFeedback && (
                    <div className="p-2.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-xs text-cyan-200">
                      {userFormFeedback}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">Nome Completo</label>
                      <input
                        type="text"
                        required
                        value={userForm.name}
                        onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                        placeholder="Ex: Caio Monte"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">E-mail de Login</label>
                      <input
                        type="email"
                        required
                        value={userForm.email}
                        onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                        placeholder="email@dominio.com"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">Permissão</label>
                      <select
                        value={userForm.role}
                        onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan-200"
                      >
                        <option value="viewer">Leitor (Viewer)</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">
                        {userForm.id ? 'Nova Senha (Opcional)' : 'Senha Inicial *'}
                      </label>
                      <input
                        type="password"
                        required={!userForm.id}
                        value={userForm.password}
                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                        placeholder={userForm.id ? 'Manter atual' : 'Mín. 6 dígitos'}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="md:col-span-2 flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{userForm.id ? 'Atualizar' : 'Criar Conta'}</span>
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {usersList.map((u) => (
                    <div
                      key={u.id}
                      className="p-4 rounded-xl bg-black/45 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{u.name}</h3>
                          <span className="text-slate-600">·</span>
                          <span className={`text-xs font-medium ${u.role === 'admin' ? 'text-cyan-400' : 'text-slate-400'}`}>
                            {u.role === 'admin' ? 'Administrador' : 'Leitor'}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-slate-400 mt-2">{u.email}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setUserForm({ id: u.id, name: u.name, email: u.email, role: u.role, password: '' })
                          }
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Editar / Trocar Senha</span>
                        </button>
                        {currentUser?.email !== u.email && (
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/10 text-slate-400 hover:text-rose-400 transition"
                            title="Revogar Acesso"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* ===================================================================
            COLUNA DIREITA: PORTFÓLIO (VISÍVEL NO DESKTOP, NO MOBILE FICA NO DRAWER)
        =================================================================== */}
        <section className="hidden lg:flex lg:w-[25%] xl:w-[23%] min-w-[300px] shrink-0 flex-col h-full min-w-0 overflow-hidden lg:border-l border-white/10 lg:pl-5">
          <div className="space-y-3 mb-4 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Portfólio & Sistemas
              </h2>
              {canEdit && (
                <button
                  onClick={openCreateModal}
                  className="text-[11px] font-semibold text-cyan-200 bg-cyan-950/80 hover:bg-cyan-900/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-cyan-400/40 flex items-center gap-1 transition shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Novo Projeto
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar cliente, rota ou tag..."
                className="w-full bg-slate-900/75 backdrop-blur-md border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400/60 focus:bg-slate-900/90 transition"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-1.5 space-y-3.5">
            {filteredProjects.map((project) => {
              const isSelected = project.id === selectedProject.id && globalModule === 'project';
              const stMeta = getStageMeta(project.status);
              return (
                <article
                  key={project.id}
                  onClick={() => {
                    setSelectedProjectId(project.id);
                    setGlobalModule('project');
                  }}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border ${
                    isSelected
                      ? 'bg-white/[0.08] border-cyan-400/60 shadow-[0_0_25px_rgba(6,182,212,0.18)]'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#05070b]/25 to-transparent" />

                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full backdrop-blur-md bg-black/65 border border-white/15 flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${stMeta.dot}`} />
                      <span className="text-[10px] font-medium text-slate-200">
                        {stMeta.badge}
                      </span>
                    </div>

                    <div className="absolute inset-0 p-3 backdrop-blur-md bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-center items-center text-center">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 mb-2">
                        Inspeção Rápida
                      </span>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {project.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-white/10 border border-white/15 text-white"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate group-hover:text-cyan-300 transition">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{project.subtitle}</p>
                    </div>
                    <Globe
                      className={`w-4 h-4 shrink-0 transition ${
                        isSelected ? 'text-cyan-400' : 'text-slate-600 group-hover:text-slate-400'
                      }`}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            PAINEL LATERAL RETRÁTIL (FILTROS <-> RESUMO DA AGÊNCIA) + RAIL DE ÍCONES
        =================================================================== */}
        <div className="hidden lg:flex items-stretch gap-2.5 h-full shrink-0">
          {activeSidePanel && (
            <aside className="w-[235px] xl:w-[255px] flex flex-col justify-between h-full rounded-2xl backdrop-blur-xl bg-slate-950/75 border border-white/10 p-4 overflow-y-auto">
              {/* ABA: FILTROS */}
              {activeSidePanel === 'filters' && (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                        <Filter className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Filtros</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSidePanel(null)}
                        title="Minimizar painel"
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Seção Retrátil: Estágio */}
                    <div className="border-b border-white/5 pb-3">
                      <button
                        type="button"
                        onClick={() => toggleFilterSection('stage')}
                        className="w-full flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 py-1 transition"
                      >
                        <span>Estágio</span>
                        {openFilterSections.stage ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {openFilterSections.stage && (
                        <div className="space-y-1 mt-2">
                          <button
                            onClick={() => setStageFilter('all')}
                            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition flex items-center justify-between ${
                              stageFilter === 'all'
                                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-medium'
                                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                            }`}
                          >
                            <span className="truncate">Todos os Projetos</span>
                          </button>
                          {allStages.map((stKey) => {
                            const meta = getStageMeta(stKey);
                            return (
                              <button
                                key={stKey}
                                onClick={() => setStageFilter(stKey)}
                                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition flex items-center justify-between ${
                                  stageFilter === stKey
                                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-medium'
                                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                                }`}
                              >
                                <span className="truncate">{meta.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Seção Retrátil: Categoria */}
                    <div className="border-b border-white/5 pb-3">
                      <button
                        type="button"
                        onClick={() => toggleFilterSection('category')}
                        className="w-full flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 py-1 transition"
                      >
                        <span>Categoria</span>
                        {openFilterSections.category ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {openFilterSections.category && (
                        <div className="space-y-1 mt-2">
                          {['Todos', ...allCategories].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => setCategoryChip(cat)}
                              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition flex items-center justify-between ${
                                categoryChip === cat
                                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-medium'
                                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                              }`}
                            >
                              <span className="truncate">{cat}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Seção Retrátil: Auditoria Técnica */}
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleFilterSection('audit')}
                        className="w-full flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 py-1 transition"
                      >
                        <span>Auditoria Técnica</span>
                        {openFilterSections.audit ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {openFilterSections.audit && (
                        <div className="space-y-1 mt-2">
                          {[
                            { id: 'all', label: 'Sem Filtro Técnico' },
                            { id: 'missing_ga4', label: 'GA4 Pendente' },
                            { id: 'gsc_verified', label: 'GSC Verificado' },
                            { id: 'missing_sitemap', label: 'Sem Sitemap.xml' }
                          ].map((audit) => (
                            <button
                              key={audit.id}
                              onClick={() => setAuditFilter(audit.id)}
                              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition ${
                                auditFilter === audit.id
                                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-medium'
                                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                              }`}
                            >
                              {audit.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryChip('Todos');
                      setStageFilter('all');
                      setAuditFilter('all');
                    }}
                    className="w-full mt-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 hover:text-white border border-white/10 transition shrink-0"
                  >
                    Limpar Filtros
                  </button>
                </>
              )}

              {/* ABA: ORDENAÇÃO */}
              {activeSidePanel === 'sort' && (
                <div className="flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                        <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Ordenação</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSidePanel(null)}
                        title="Minimizar painel"
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Critérios */}
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Ordenar projetos por
                      </p>
                      {[
                        { id: 'updated_at', label: 'Data de modificação', defaultDir: 'desc' },
                        { id: 'created_at', label: 'Data de criação', defaultDir: 'desc' },
                        { id: 'name', label: 'Nome (A–Z)', defaultDir: 'asc' },
                        { id: 'completeness', label: 'Completude (%)', defaultDir: 'desc' },
                        { id: 'stage', label: 'Prioridade / Estágio', defaultDir: 'asc' },
                        { id: 'lighthouse', label: 'Média Lighthouse', defaultDir: 'desc' },
                        { id: 'custom', label: 'Ordem personalizada', defaultDir: 'asc' }
                      ].map((opt) => {
                        const active = sortBy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectSort(opt.id, opt.defaultDir)}
                            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition flex items-center justify-between gap-2 ${
                              active
                                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-medium'
                                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                            }`}
                          >
                            <span className="truncate">{opt.label}</span>
                            {active && opt.id !== 'custom' && (
                              sortDir === 'asc'
                                ? <ArrowUp className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                                : <ArrowDown className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Direção (exceto modo personalizado) */}
                    {sortBy !== 'custom' && (
                      <div className="pt-3 border-t border-white/5 space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Direção
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSortDir('asc')}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 border transition ${
                              sortDir === 'asc'
                                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35'
                                : 'bg-white/[0.03] text-slate-400 border-white/5 hover:text-white'
                            }`}
                          >
                            <ArrowUp className="w-3 h-3" />
                            <span>Crescente</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSortDir('desc')}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 border transition ${
                              sortDir === 'desc'
                                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35'
                                : 'bg-white/[0.03] text-slate-400 border-white/5 hover:text-white'
                            }`}
                          >
                            <ArrowDown className="w-3 h-3" />
                            <span>Decrescente</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Editor da Ordem Personalizada (Drag & Drop + Setas) */}
                    {sortBy === 'custom' && (
                      <div className="pt-3 border-t border-white/5 space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Arraste ou use as setas
                        </p>
                        <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                          {customOrderedProjects.map((proj, idx) => (
                            <div
                              key={proj.id}
                              draggable
                              onDragStart={() => setDraggedProjectId(proj.id)}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={() => {
                                reorderCustomProjects(draggedProjectId, proj.id);
                                setDraggedProjectId(null);
                              }}
                              onDragEnd={() => setDraggedProjectId(null)}
                              className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl bg-black/40 border text-xs cursor-grab active:cursor-grabbing transition ${
                                draggedProjectId === proj.id
                                  ? 'border-cyan-400/60 opacity-60'
                                  : 'border-white/10 hover:border-white/20'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <GripVertical className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                <span className="text-[11px] text-slate-200 truncate">{proj.title}</span>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveCustomOrder(proj.id, -1)}
                                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-25"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === customOrderedProjects.length - 1}
                                  onClick={() => moveCustomOrder(proj.id, 1)}
                                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-25"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSortBy('updated_at');
                      setSortDir('desc');
                    }}
                    className="w-full mt-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 hover:text-white border border-white/10 transition shrink-0"
                  >
                    Restaurar Padrão
                  </button>
                </div>
              )}

              {/* ABA: RESUMO DA AGÊNCIA EXPANDIDO */}
              {activeSidePanel === 'summary' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                      <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Resumo da Agência</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSidePanel(null)}
                      title="Minimizar painel"
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Portfólio por Estágio */}
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Portfólio ({agencyMetrics.total})
                    </p>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">100% Saudáveis</span>
                      <span className="font-mono text-emerald-400">{agencyMetrics.active}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Com Pendência</span>
                      <span className="font-mono text-amber-300">{agencyMetrics.warning}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Em Desenvolvimento</span>
                      <span className="font-mono text-cyan-300">{agencyMetrics.dev}</span>
                    </div>
                  </div>

                  {/* Saúde Técnica & SEO */}
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Saúde & SEO ({agencyMetrics.monitoredCount} ativos)
                    </p>
                    <div className="grid grid-cols-2 gap-2 py-1">
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
                        <span className="text-[10px] text-slate-400 block">Média Perf</span>
                        <span className="text-sm font-bold font-mono text-white">{agencyMetrics.avgPerf}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
                        <span className="text-[10px] text-slate-400 block">Média SEO</span>
                        <span className="text-sm font-bold font-mono text-emerald-400">{agencyMetrics.avgSeo}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">GA4 Pendentes</span>
                      <span className="font-mono text-rose-400">{agencyMetrics.missingGa4}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">GSC Pendentes</span>
                      <span className="font-mono text-amber-300">{agencyMetrics.missingGsc}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Sem Sitemap</span>
                      <span className="font-mono text-amber-300">{agencyMetrics.missingSitemap}</span>
                    </div>
                    {agencyMetrics.skippedSeo > 0 && (
                      <div className="flex justify-between text-xs pt-1 border-t border-white/5">
                        <span className="text-slate-500">SEO Desativado</span>
                        <span className="font-mono text-slate-400">{agencyMetrics.skippedSeo}</span>
                      </div>
                    )}
                  </div>

                  {/* Tráfego Consolidado */}
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Tráfego Consolidado
                    </p>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Cliques Totais</span>
                      <span className="font-mono text-white">{agencyMetrics.totalClicks}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Cliques WhatsApp</span>
                      <span className="font-mono text-emerald-400">{agencyMetrics.totalWhatsApp}</span>
                    </div>
                  </div>

                  {/* Arquitetura & Operação */}
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Infra & Operação
                    </p>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Rotas Mapeadas</span>
                      <span className="font-mono text-slate-200">{agencyMetrics.totalRoutes}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Serviços de Infra</span>
                      <span className="font-mono text-slate-200">{agencyMetrics.totalInfra}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Migrações de Domínio</span>
                      <span className="font-mono text-cyan-300">{agencyMetrics.pendingMigrations}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Lembretes Pendentes</span>
                      <span className="font-mono text-amber-300">{agencyMetrics.pendingRem}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Lembretes Concluídos</span>
                      <span className="font-mono text-slate-400">{agencyMetrics.doneRem}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Snippets / Refs</span>
                      <span className="font-mono text-slate-300">
                        {snippetsList.length} / {referencesList.length}
                      </span>
                    </div>
                  </div>

                  {/* Categorias */}
                  {agencyMetrics.byCategory.length > 0 && (
                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Por Categoria
                      </p>
                      {agencyMetrics.byCategory.map(([cat, count]) => (
                        <div key={cat} className="flex justify-between text-xs">
                          <span className="text-slate-400 truncate pr-2">{cat}</span>
                          <span className="font-mono text-slate-200">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </aside>
          )}

          {/* TRILHO VERTICAL DE ÍCONES (SEMPRE VISÍVEL PARA ALTERNAR OU MINIMIZAR) */}
          <div className="flex flex-col items-center gap-2 py-2.5 px-1.5 rounded-2xl backdrop-blur-xl bg-slate-950/75 border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => toggleSidePanel('filters')}
              title={activeSidePanel === 'filters' ? 'Minimizar Filtros' : 'Abrir Filtros'}
              className={`relative p-2.5 rounded-xl border transition ${
                activeSidePanel === 'filters'
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                  : 'bg-white/[0.03] text-slate-400 border-transparent hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              <Filter className="w-4 h-4" />
              {hasActiveFilters && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleSidePanel('sort')}
              title={activeSidePanel === 'sort' ? 'Minimizar Ordenação' : 'Abrir Ordenação'}
              className={`relative p-2.5 rounded-xl border transition ${
                activeSidePanel === 'sort'
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                  : 'bg-white/[0.03] text-slate-400 border-transparent hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleSidePanel('summary')}
              title={activeSidePanel === 'summary' ? 'Minimizar Resumo da Agência' : 'Abrir Resumo da Agência'}
              className={`relative p-2.5 rounded-xl border transition ${
                activeSidePanel === 'summary'
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                  : 'bg-white/[0.03] text-slate-400 border-transparent hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {agencyMetrics.pendingRem > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          GAVETA MOBILE (CATÁLOGO DE PROJETOS + FILTROS DE ESTÁGIO/AUDITORIA)
      ===================================================================== */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-slate-950/95 backdrop-blur-xl p-4 overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Catálogo de Projetos & Filtros
              </h2>
            </div>
            <button
              onClick={() => setIsMobileDrawerOpen(false)}
              className="p-2 rounded-xl bg-white/10 text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 mb-5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar cliente, rota ou tag..."
                className="w-full bg-white/[0.06] border border-white/15 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Chips de Categoria */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['Todos', ...allCategories].map((chip) => (
                <button
                  key={chip}
                  onClick={() => setCategoryChip(chip)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition ${
                    categoryChip === chip
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'bg-white/[0.04] text-slate-400 border border-white/10'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Seletores Rápidos de Estágio e Auditoria no Mobile */}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="all">Estágio: Todos</option>
                {allStages.map((stKey) => (
                  <option key={stKey} value={stKey}>
                    {getStageMeta(stKey).label}
                  </option>
                ))}
              </select>

              <select
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="all">Filtro Técnico: Todos</option>
                <option value="missing_ga4">GA4 Pendente</option>
                <option value="gsc_verified">GSC Verificado</option>
                <option value="missing_sitemap">Sem Sitemap.xml</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pb-6">
            {filteredProjects.map((project) => {
              const isSelected = project.id === selectedProject.id;
              const stMeta = getStageMeta(project.status);
              return (
                <article
                  key={project.id}
                  onClick={() => {
                    setSelectedProjectId(project.id);
                    setGlobalModule('project');
                    setIsMobileDrawerOpen(false);
                  }}
                  className={`rounded-2xl overflow-hidden border transition flex items-center gap-3 p-2.5 ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400/60'
                      : 'bg-white/[0.03] border-white/10'
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-20 h-16 rounded-xl object-cover shrink-0 bg-slate-900"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${stMeta.dot}`} />
                      <span className="text-[10px] font-mono text-cyan-300 uppercase">
                        {project.category}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate mt-0.5">{project.title}</h3>
                    <p className="text-xs text-slate-400 truncate">{project.subtitle}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 1: CRIAÇÃO E EDIÇÃO DE PROJETOS
      ===================================================================== */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4">
          <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-slate-950/95 border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
            
            <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02] shrink-0">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {editorMode === 'create' ? 'Cadastrar Novo Projeto / Cliente' : `Editando: ${draftProject.title}`}
                </h2>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Controle total sobre categorias, estágios, campos da ficha, cores, rotas e infraestrutura.
                </p>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 sm:px-6 py-2.5 bg-black/40 border-b border-white/10 flex items-center overflow-x-auto no-scrollbar gap-2 shrink-0">
              {[
                { id: 'geral', label: '1. Geral & Domínios' },
                { id: 'ficha', label: '2. Ficha & Paleta' },
                { id: 'rotas', label: '3. Rotas & Infra' },
                { id: 'seo', label: '4. Lighthouse & GA4' },
                { id: 'notas', label: '5. Anotações' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
                    editorTab === t.id
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveProject} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6">
              
              {/* ABA 1: GERAL */}
              {editorTab === 'geral' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Nome do Projeto / Cliente *</label>
                    <input
                      type="text"
                      required
                      value={draftProject.title}
                      onChange={(e) => setDraftProject({ ...draftProject, title: e.target.value })}
                      placeholder="Ex: Personal Amanda"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Subtítulo Descritivo</label>
                    <input
                      type="text"
                      value={draftProject.subtitle}
                      onChange={(e) => setDraftProject({ ...draftProject, subtitle: e.target.value })}
                      placeholder="Ex: Site Vitrine + Subpágina de Roupas"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-slate-400">Categoria do Projeto</label>
                      <button
                        type="button"
                        onClick={() => setIsAddingCategory(!isAddingCategory)}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{isAddingCategory ? 'Cancelar' : 'Nova Categoria'}</span>
                      </button>
                    </div>
                    {isAddingCategory ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCategoryInput}
                          onChange={(e) => setNewCategoryInput(e.target.value)}
                          placeholder="Digite a nova categoria..."
                          className="flex-1 bg-white/[0.06] border border-cyan-400/50 rounded-xl px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomCategory}
                          className="px-3 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <select
                          value={draftProject.category || ''}
                          onChange={(e) => setDraftProject({ ...draftProject, category: e.target.value })}
                          className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                        >
                          {modalCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={
                            usedByOtherProjectsSet.has((draftProject.category || '').toLowerCase()) ||
                            modalCategories.length <= 1
                          }
                          onClick={() => handleDeleteCustomCategory(draftProject.category)}
                          title={
                            usedByOtherProjectsSet.has((draftProject.category || '').toLowerCase())
                              ? 'Categoria em uso por outro projeto'
                              : `Excluir categoria "${draftProject.category}"`
                          }
                          className="px-2.5 py-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/35 text-slate-400 hover:text-rose-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-slate-400">Estágio Operacional</label>
                      <button
                        type="button"
                        onClick={() => setIsAddingStage(!isAddingStage)}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{isAddingStage ? 'Cancelar' : 'Novo Estágio'}</span>
                      </button>
                    </div>
                    {isAddingStage ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newStageInput}
                          onChange={(e) => setNewStageInput(e.target.value)}
                          placeholder="Ex: Em Homologação, Pausado..."
                          className="flex-1 bg-white/[0.06] border border-indigo-400/50 rounded-xl px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomStage}
                          className="px-3 py-2 rounded-xl bg-indigo-400 text-slate-950 font-bold text-xs"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <select
                        value={draftProject.status}
                        onChange={(e) => setDraftProject({ ...draftProject, status: e.target.value })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        {allStages.map((stKey) => (
                          <option key={stKey} value={stKey}>
                            {getStageMeta(stKey).label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Texto de Status Detalhado</label>
                    <input
                      type="text"
                      value={draftProject.statusText}
                      onChange={(e) => setDraftProject({ ...draftProject, statusText: e.target.value })}
                      placeholder="Ex: Produção · GSC Verificado"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">URL da Imagem de Capa</label>
                    <input
                      type="text"
                      value={draftProject.image}
                      onChange={(e) => setDraftProject({ ...draftProject, image: e.target.value })}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  {isAdmin && (
                    <div className="md:col-span-2">
                      <label className="block text-xs text-slate-400 mb-1">Lead / Cliente Vinculado (Opcional)</label>
                      <select
                        value={draftProject.lead_id ?? ''}
                        onChange={(e) =>
                          setDraftProject({ ...draftProject, lead_id: e.target.value ? Number(e.target.value) : null })
                        }
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        <option value="">Nenhum lead vinculado</option>
                        {leadOptions.map((lead) => (
                          <option key={lead.id} value={lead.id}>
                            {lead.company && lead.company !== lead.name ? `${lead.name} · ${lead.company}` : lead.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1">Tags do Hover (Separadas por vírgula)</label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="GA4 Pendente, Subpágina Roupas, CREF Ativo"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="md:col-span-2 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-cyan-300 mb-1">Domínio Atual (Sem https://)</label>
                      <input
                        type="text"
                        value={draftProject.domain.current}
                        onChange={(e) =>
                          setDraftProject({
                            ...draftProject,
                            domain: { ...draftProject.domain, current: e.target.value }
                          })
                        }
                        placeholder="amandapersonal.com.br"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-indigo-300 mb-1">Domínio Futuro</label>
                      <input
                        type="text"
                        value={draftProject.domain.future}
                        onChange={(e) =>
                          setDraftProject({
                            ...draftProject,
                            domain: { ...draftProject.domain, future: e.target.value }
                          })
                        }
                        placeholder="Opcional"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Provedor DNS</label>
                      <input
                        type="text"
                        value={draftProject.domain.dnsProvider}
                        onChange={(e) =>
                          setDraftProject({
                            ...draftProject,
                            domain: { ...draftProject.domain, dnsProvider: e.target.value }
                          })
                        }
                        placeholder="Cloudflare / Registro.br"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 2: FICHA DINÂMICA & PALETA */}
              {editorTab === 'ficha' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-sm font-bold text-white">Campos da Ficha Técnica</h3>
                        <p className="text-xs text-slate-400">
                          Marque o ícone de olho para ocultar senhas ou chaves sensíveis do perfil Leitor.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftProject({
                            ...draftProject,
                            dossier: [...draftProject.dossier, { category: 'Geral', label: '', value: '', is_secret: false }]
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-xs text-cyan-200 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar Campo
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {draftProject.dossier.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <input
                            type="text"
                            placeholder="Tag (Ex: Doc, Analytics)"
                            value={item.category}
                            onChange={(e) => {
                              const next = [...draftProject.dossier];
                              next[idx].category = e.target.value;
                              setDraftProject({ ...draftProject, dossier: next });
                            }}
                            className="sm:col-span-3 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300"
                          />
                          <input
                            type="text"
                            placeholder="Nome do Campo"
                            value={item.label}
                            onChange={(e) => {
                              const next = [...draftProject.dossier];
                              next[idx].label = e.target.value;
                              setDraftProject({ ...draftProject, dossier: next });
                            }}
                            className="sm:col-span-4 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Valor copiável"
                            value={item.value}
                            onChange={(e) => {
                              const next = [...draftProject.dossier];
                              next[idx].value = e.target.value;
                              setDraftProject({ ...draftProject, dossier: next });
                            }}
                            className="sm:col-span-3 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                          />
                          <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title={item.is_secret ? 'Oculto p/ Leitor' : 'Visível p/ Leitor'}
                              onClick={() => {
                                const next = [...draftProject.dossier];
                                next[idx].is_secret = !next[idx].is_secret;
                                setDraftProject({ ...draftProject, dossier: next });
                              }}
                              className={`p-1.5 rounded-lg border transition ${
                                item.is_secret
                                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                  : 'bg-white/[0.04] border-white/10 text-slate-500 hover:text-white'
                              }`}
                            >
                              {item.is_secret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = draftProject.dossier.filter((_, i) => i !== idx);
                                setDraftProject({ ...draftProject, dossier: next });
                              }}
                              className="p-1.5 text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-white">Paleta de Cores (Hex)</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftProject({
                            ...draftProject,
                            palette: [...draftProject.palette, { name: 'Nova Cor', hex: '#6366F1' }]
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-xs text-indigo-200 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar Cor
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {draftProject.palette.map((color, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <input
                            type="color"
                            value={color.hex}
                            onChange={(e) => {
                              const next = [...draftProject.palette];
                              next[idx].hex = e.target.value.toUpperCase();
                              setDraftProject({ ...draftProject, palette: next });
                            }}
                            className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                          />
                          <input
                            type="text"
                            value={color.name}
                            placeholder="Nome da Cor"
                            onChange={(e) => {
                              const next = [...draftProject.palette];
                              next[idx].name = e.target.value;
                              setDraftProject({ ...draftProject, palette: next });
                            }}
                            className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={color.hex}
                            onChange={(e) => {
                              const next = [...draftProject.palette];
                              next[idx].hex = e.target.value;
                              setDraftProject({ ...draftProject, palette: next });
                            }}
                            className="w-24 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-300"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = draftProject.palette.filter((_, i) => i !== idx);
                              setDraftProject({ ...draftProject, palette: next });
                            }}
                            className="text-slate-500 hover:text-rose-400 px-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 3: ROTAS & INFRAESTRUTURA */}
              {editorTab === 'rotas' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">Mapeamento de Rotas e Pastas</h3>
                      <p className="text-xs text-slate-400">
                        Adicione a página principal e subpáginas (ex: /roupas, /orcamento, /links).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftProject({
                          ...draftProject,
                          routes: [
                            ...draftProject.routes,
                            { name: 'Nova Subpágina', path: '/nova-rota', folder: '/paginas', status: 'online', note: '' }
                          ]
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-xs text-indigo-200 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar Rota
                    </button>
                  </div>

                  <div className="space-y-3">
                    {draftProject.routes.map((rt, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-black/40 p-3 rounded-xl border border-white/10">
                        <input
                          type="text"
                          placeholder="Título (Ex: Loja de Roupas)"
                          value={rt.name}
                          onChange={(e) => {
                            const next = [...draftProject.routes];
                            next[idx].name = e.target.value;
                            setDraftProject({ ...draftProject, routes: next });
                          }}
                          className="sm:col-span-3 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Path (Ex: /roupas)"
                          value={rt.path}
                          onChange={(e) => {
                            const next = [...draftProject.routes];
                            next[idx].path = e.target.value;
                            setDraftProject({ ...draftProject, routes: next });
                          }}
                          className="sm:col-span-2 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-indigo-300"
                        />
                        <input
                          type="text"
                          placeholder="Pasta (Ex: /paginas)"
                          value={rt.folder}
                          onChange={(e) => {
                            const next = [...draftProject.routes];
                            next[idx].folder = e.target.value;
                            setDraftProject({ ...draftProject, routes: next });
                          }}
                          className="sm:col-span-2 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-400"
                        />
                        <input
                          type="text"
                          placeholder="Observação rápida"
                          value={rt.note}
                          onChange={(e) => {
                            const next = [...draftProject.routes];
                            next[idx].note = e.target.value;
                            setDraftProject({ ...draftProject, routes: next });
                          }}
                          className="sm:col-span-4 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = draftProject.routes.filter((_, i) => i !== idx);
                            setDraftProject({ ...draftProject, routes: next });
                          }}
                          className="sm:col-span-1 flex justify-end sm:justify-center text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* SEÇÃO DE INFRAESTRUTURA DENTRO DA ABA 3 DO MODAL */}
                  <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-white">Mapa de Infraestrutura & Custos</h3>
                        <p className="text-xs text-slate-400">
                          Registre onde está o banco, backend, frontend, qual e-mail foi usado e marque o olho se quiser ocultar IP/notas do Leitor.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftProject({
                            ...draftProject,
                            infrastructure: [
                              ...(draftProject.infrastructure || []),
                              {
                                name: '',
                                provider: '',
                                type: 'Database',
                                url_or_ip: '',
                                cost_status: 'Gratuito (Student)',
                                notes: '',
                                is_secret: false
                              }
                            ]
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-xs text-cyan-200 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar Serviço
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(draftProject.infrastructure || []).map((srv, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <select
                              value={srv.type}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].type = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="sm:col-span-3 bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300"
                            >
                              <option value="Database">Database (SQL/NoSQL)</option>
                              <option value="Backend">Backend / API</option>
                              <option value="Frontend">Frontend / Estático</option>
                              <option value="VPS / Cloud">VPS / Máquina Virtual</option>
                              <option value="Storage / CDN">Storage / CDN</option>
                            </select>

                            <input
                              type="text"
                              placeholder="Nome (Ex: Banco Pro Gestão)"
                              value={srv.name}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].name = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="sm:col-span-3 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                            />

                            <input
                              type="text"
                              placeholder="Provedor (Ex: Azure, Render, GCP)"
                              value={srv.provider}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].provider = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="sm:col-span-2 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-indigo-300"
                            />

                            <input
                              type="text"
                              placeholder="Custo (Ex: Crédito $100)"
                              value={srv.cost_status}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].cost_status = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="sm:col-span-2 bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-amber-300"
                            />

                            <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                title={srv.is_secret ? 'IP/Notas ocultos p/ Leitor' : 'Visível p/ Leitor'}
                                onClick={() => {
                                  const next = [...draftProject.infrastructure];
                                  next[idx].is_secret = !next[idx].is_secret;
                                  setDraftProject({ ...draftProject, infrastructure: next });
                                }}
                                className={`p-1.5 rounded-lg border transition ${
                                  srv.is_secret
                                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                    : 'bg-white/[0.04] border-white/10 text-slate-500 hover:text-white'
                                }`}
                              >
                                {srv.is_secret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = draftProject.infrastructure.filter((_, i) => i !== idx);
                                  setDraftProject({ ...draftProject, infrastructure: next });
                                }}
                                className="p-1.5 text-slate-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Endpoint / Host / IP (Copiável em 1 clique)"
                              value={srv.url_or_ip}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].url_or_ip = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200"
                            />
                            <input
                              type="text"
                              placeholder="Notas (Ex: Conta institucional @uvanet.br / Link do painel)"
                              value={srv.notes}
                              onChange={(e) => {
                                const next = [...draftProject.infrastructure];
                                next[idx].notes = e.target.value;
                                setDraftProject({ ...draftProject, infrastructure: next });
                              }}
                              className="bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 4: LIGHTHOUSE & RELATÓRIO GA4 */}
              {editorTab === 'seo' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="flex items-start gap-3 p-3.5 rounded-xl bg-black/40 border border-white/10 cursor-pointer hover:border-cyan-500/30 transition">
                      <input
                        type="checkbox"
                        checked={isLighthouseSkipped(draftProject.health)}
                        onChange={(e) =>
                          setDraftProject({
                            ...draftProject,
                            health: {
                              ...draftProject.health,
                              skipSeo: false,
                              skipLighthouse: e.target.checked,
                              skipIndexing: isIndexingSkipped(draftProject.health)
                            }
                          })
                        }
                        className="mt-0.5 accent-cyan-400"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">Não monitorar Lighthouse</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Desativa notas de Performance, SEO, Boas Práticas e Acessibilidade.
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 p-3.5 rounded-xl bg-black/40 border border-white/10 cursor-pointer hover:border-cyan-500/30 transition">
                      <input
                        type="checkbox"
                        checked={isIndexingSkipped(draftProject.health)}
                        onChange={(e) =>
                          setDraftProject({
                            ...draftProject,
                            health: {
                              ...draftProject.health,
                              skipSeo: false,
                              skipLighthouse: isLighthouseSkipped(draftProject.health),
                              skipIndexing: e.target.checked
                            }
                          })
                        }
                        className="mt-0.5 accent-cyan-400"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">Não monitorar Indexação & Tags</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Ignora GA4, GSC, sitemap.xml e robots.txt na tela e nos filtros.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className={isLighthouseSkipped(draftProject.health) ? 'opacity-40 pointer-events-none' : ''}>
                    <h3 className="text-sm font-bold text-white mb-3">Notas do Google Lighthouse (0 a 100)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { key: 'perf', label: 'Performance' },
                        { key: 'seo', label: 'SEO' },
                        { key: 'best', label: 'Best Practices' },
                        { key: 'a11y', label: 'Acessibilidade' }
                      ].map((metric) => (
                        <div key={metric.key}>
                          <label className="block text-xs text-slate-400 mb-1">{metric.label}</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={draftProject.health.lighthouse[metric.key]}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                health: {
                                  ...draftProject.health,
                                  lighthouse: {
                                    ...draftProject.health.lighthouse,
                                    [metric.key]: Number(e.target.value)
                                  }
                                }
                              })
                            }
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`pt-4 border-t border-white/10 space-y-5 ${isIndexingSkipped(draftProject.health) ? 'opacity-40 pointer-events-none' : ''}`}>
                    {/* Integrações: GA4 Property ID + Clarity URL */}
                    <div>
                      <h3 className="text-sm font-bold text-white mb-3">Integrações de Analytics & Mapas de Calor</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">
                            GA4 Property ID (somente números, não usar G-...)
                          </label>
                          <input
                            type="text"
                            value={draftProject.ga4_property_id || ''}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                ga4_property_id: e.target.value.replace(/\D/g, '')
                              })
                            }
                            placeholder="Ex: 459182736"
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1">
                            URL do Painel Microsoft Clarity
                          </label>
                          <input
                            type="url"
                            value={draftProject.health?.clarityUrl || ''}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                health: {
                                  ...draftProject.health,
                                  clarityUrl: e.target.value
                                }
                              })
                            }
                            placeholder="https://clarity.microsoft.com/projects/view/..."
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-slate-200"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Dados do Resumo Mensal GA4 */}
                    <div>
                      <h3 className="text-sm font-bold text-white mb-3">Dados do Resumo GA4 (Preenchidos no Sync ou Manualmente)</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Período</label>
                          <input
                            type="text"
                            value={draftProject.analyticsSummary?.period || ''}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: { ...draftProject.analyticsSummary, period: e.target.value }
                              })
                            }
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Usuários</label>
                          <input
                            type="number"
                            value={draftProject.analyticsSummary?.activeUsers ?? draftProject.analyticsSummary?.totalClicks ?? 0}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: {
                                  ...draftProject.analyticsSummary,
                                  activeUsers: Number(e.target.value),
                                  totalClicks: Number(e.target.value)
                                }
                              })
                            }
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Cliques no WhatsApp</label>
                          <input
                            type="number"
                            value={draftProject.analyticsSummary?.whatsappClicks ?? 0}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: {
                                  ...draftProject.analyticsSummary,
                                  whatsappClicks: Number(e.target.value)
                                }
                              })
                            }
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Interações / Engajamento</label>
                          <input
                            type="number"
                            value={draftProject.analyticsSummary?.engagementCount ?? 0}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: {
                                  ...draftProject.analyticsSummary,
                                  engagementCount: Number(e.target.value)
                                }
                              })
                            }
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Canal que mais converteu</label>
                          <input
                            type="text"
                            value={draftProject.analyticsSummary?.topSource || ''}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: { ...draftProject.analyticsSummary, topSource: e.target.value }
                              })
                            }
                            placeholder="Ex: Simulador, Chat, Topo"
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Cidade / Plano em destaque</label>
                          <input
                            type="text"
                            value={draftProject.analyticsSummary?.topCity || ''}
                            onChange={(e) =>
                              setDraftProject({
                                ...draftProject,
                                analyticsSummary: { ...draftProject.analyticsSummary, topCity: e.target.value }
                              })
                            }
                            placeholder="Ex: Forquilha, Sobral"
                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-indigo-300"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 5: ANOTAÇÕES */}
              {editorTab === 'notas' && (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Anotações Internas do Projeto</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Decisões técnicas, histórico de reuniões, pendências com o cliente ou observações de deploy (não aparece no link público do cliente).
                    </p>
                  </div>
                  <textarea
                    rows={12}
                    value={draftProject.notes || ''}
                    onChange={(e) => setDraftProject({ ...draftProject, notes: e.target.value })}
                    placeholder="Escreva suas anotações sobre este projeto..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-cyan-400/60"
                  />
                </div>
              )}

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                {editorMode === 'edit' ? (
                  <button
                    type="button"
                    onClick={handleDeleteProject}
                    className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Excluir Projeto</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar no PostgreSQL'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: CRIAR E EDITAR SNIPPETS E REFERÊNCIAS
      ===================================================================== */}
      {isResourceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-950 border border-white/15 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <h3 className="text-base font-bold text-white">
                {resourceMode === 'create'
                  ? draftResource.type === 'snippet'
                    ? 'Novo Snippet de Código'
                    : 'Nova Referência / Link'
                  : 'Editar Bloco'}
              </h3>
              <button
                onClick={() => setIsResourceModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Título *</label>
                  <input
                    type="text"
                    required
                    value={draftResource.title}
                    onChange={(e) => setDraftResource({ ...draftResource, title: e.target.value })}
                    placeholder={draftResource.type === 'snippet' ? 'Ex: Script Pixel Meta Ads' : 'Ex: Awwwards Portfolios'}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Tag / Categoria *</label>
                  <input
                    type="text"
                    required
                    value={draftResource.category}
                    onChange={(e) => setDraftResource({ ...draftResource, category: e.target.value })}
                    placeholder={draftResource.type === 'snippet' ? 'Ex: Analytics, SEO, Docker' : 'Ex: UI / Dark Mode, Ferramenta'}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Descrição / Observação</label>
                <input
                  type="text"
                  value={draftResource.description || ''}
                  onChange={(e) => setDraftResource({ ...draftResource, description: e.target.value })}
                  placeholder="Explicação rápida sobre onde ou como usar..."
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {draftResource.type === 'snippet' ? 'Código do Snippet *' : 'URL Completa (https://...) *'}
                </label>
                {draftResource.type === 'snippet' ? (
                  <textarea
                    rows={8}
                    required
                    value={draftResource.content}
                    onChange={(e) => setDraftResource({ ...draftResource, content: e.target.value })}
                    placeholder="Cole o código HTML, JS, PHP ou configuração aqui..."
                    className="w-full bg-[#030508] border border-white/10 rounded-xl p-3.5 text-xs font-mono text-cyan-200"
                  />
                ) : (
                  <input
                    type="url"
                    required
                    value={draftResource.content}
                    onChange={(e) => setDraftResource({ ...draftResource, content: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-emerald-300"
                  />
                )}
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsResourceModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: CONFIRMAÇÃO DE EXCLUSÃO
      ===================================================================== */}
      {confirmDialog && (
        <div
          onClick={() => setConfirmDialog(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-slate-950 border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-white">{confirmDialog.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <p className="text-xs text-slate-300 leading-relaxed">{confirmDialog.description}</p>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const action = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    action?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-semibold text-xs flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmDialog.confirmLabel || 'Excluir'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}