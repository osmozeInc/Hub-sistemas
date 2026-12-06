// Monitoramento por projeto (health.monitoring). Espelha app/Support/ProjectHealth.php do backend.

export const MONITORING_ITEMS = ['lighthouse', 'ga4', 'clarity', 'robots', 'sitemap', 'gsc'];

// Itens sim/não: geram pendência quando ligados e não verificados (o Lighthouse fica de fora)
export const TOOL_ITEMS = ['ga4', 'clarity', 'robots', 'sitemap', 'gsc'];

// Resultado só da auditoria: no painel aparecem sem permitir edição
export const AUTO_TOOLS = ['ga4', 'robots', 'sitemap'];

// Marcados à mão; a auditoria só promove para ativo quando acha evidência
export const MANUAL_TOOLS = ['clarity', 'gsc'];

// Padrão de projeto novo: tudo ligado menos o Clarity
export const DEFAULT_MONITORING = {
  lighthouse: true,
  ga4: true,
  clarity: false,
  robots: true,
  sitemap: true,
  gsc: true
};

export const MONITORING_GROUPS = [
  { id: 'performance', label: 'Desempenho', items: ['lighthouse'] },
  { id: 'analytics', label: 'Analytics', items: ['ga4', 'clarity'] },
  { id: 'indexing', label: 'Indexação Técnica', items: ['robots', 'sitemap', 'gsc'] }
];

export const MONITORING_META = {
  lighthouse: {
    label: 'Lighthouse (PageSpeed)',
    short: 'Lighthouse',
    desc: 'Notas de Performance, SEO, Boas Práticas e Acessibilidade.'
  },
  ga4: {
    label: 'Google Analytics 4 (GA4)',
    short: 'GA4',
    desc: 'Tag gtag ou GTM encontrada na página inicial.'
  },
  clarity: {
    label: 'Microsoft Clarity',
    short: 'Clarity',
    desc: 'Mapas de calor e gravações. A auditoria marca sozinha se achar a tag na página inicial.'
  },
  robots: {
    label: 'Arquivo robots.txt',
    short: 'robots.txt',
    desc: 'Arquivo de texto válido na raiz do domínio.'
  },
  sitemap: {
    label: 'Sitemap XML',
    short: 'Sitemap',
    desc: 'Lido da linha Sitemap: do robots.txt ou de /sitemap.xml.'
  },
  gsc: {
    label: 'Google Search Console',
    short: 'GSC',
    desc: 'Propriedade verificada. A auditoria marca sozinha se achar a meta tag ou o TXT no DNS.'
  }
};

// Chaves do formato antigo: saem do blob quando o projeto é salvo ou auditado
const LEGACY_HEALTH_KEYS = ['skipSeo', 'skipLighthouse', 'skipIndexing', 'audit_error'];

// Precedência: monitoring > skipLighthouse/skipIndexing > skipSeo. Sem nada disso, tudo ligado.
export const resolveMonitoring = (health) => {
  const h = health || {};
  const skipSeo = Boolean(h.skipSeo);
  const lighthouse = !(h.skipLighthouse ?? skipSeo);
  const indexing = !(h.skipIndexing ?? skipSeo);

  const result = { lighthouse };
  TOOL_ITEMS.forEach((key) => {
    result[key] = indexing;
  });

  const monitoring = h.monitoring && typeof h.monitoring === 'object' ? h.monitoring : {};
  MONITORING_ITEMS.forEach((key) => {
    if (key in monitoring) result[key] = Boolean(monitoring[key]);
  });
  return result;
};

export const withoutLegacyHealthKeys = (health) =>
  Object.fromEntries(Object.entries(health || {}).filter(([key]) => !LEGACY_HEALTH_KEYS.includes(key)));

// Itens ligados que ainda não estão ativos
export const getPendingItems = (project) => {
  const monitoring = resolveMonitoring(project?.health);
  return TOOL_ITEMS.filter((key) => monitoring[key] && !project?.health?.tools?.[key]);
};

export const describePending = (items) =>
  `Pendente: ${items.map((key) => MONITORING_META[key].short).join(', ')}`;

// Datas da API: ISO com fuso (checkedAt) ou com microssegundos (last_audited_at)
export const formatDateTime = (value) => {
  if (!value) return null;
  const date = new Date(String(value).replace(/(\.\d{3})\d+/, '$1'));
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
