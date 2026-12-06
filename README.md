# SevHub

> Central de operação para quem mantém vários sites de clientes: ficha, credenciais, infraestrutura e SEO técnico de cada projeto num só painel, com auditoria automatizada e um portal de resultados para o cliente.

![Visão 360° de um projeto no SevHub](docs/screenshots/01-workspace-360.png)

## 🎯 O Problema e a Solução

- **Problema:** com vários sites de clientes no ar, as informações se espalham entre planilhas, painéis do Google, anotações e gerenciadores de senha. Conferir à mão se cada site ainda tem GA4, Search Console, `robots.txt`, sitemap e boas notas no Lighthouse não escala, e as falhas passam despercebidas.
- **Solução:** o SevHub reúne tudo numa ficha por projeto e roda, sob demanda, uma auditoria que verifica esses itens direto no site, grava o resultado com data e mostra o que está pendente. Para o cliente, gera um link público só com os resultados, sem dados internos.

## ✨ Principais Funcionalidades

- **Visão 360° por projeto:** estágio e status, domínio atual e futuro (migração), ficha com campos livres (contatos, acessos, credenciais), paleta de cores, árvore de rotas, mapa de infraestrutura com custos e anotações.
- **Cofre de credenciais:** qualquer item da ficha ou da infraestrutura pode ser marcado como secreto; para usuários *viewer*, o próprio servidor devolve o valor mascarado.
- **Auditoria técnica automatizada:** notas do Lighthouse (PageSpeed Insights), tag do GA4/GTM, Microsoft Clarity, `robots.txt`, sitemap XML (lido do `robots.txt` ou de `/sitemap.xml`) e verificação do Google Search Console (meta tag ou registro TXT no DNS). Cada item guarda a data da última verificação e o último erro.
- **Monitoramento granular:** cada projeto escolhe o que monitorar. Item desligado não é auditado, não gera pendência e some do painel, dos filtros e do portal do cliente.
- **GA4 Data API:** sincroniza os últimos 30 dias (usuários, cliques no WhatsApp, eventos de engajamento) e monta um resumo pronto para copiar e mandar ao cliente.
- **Portal do Cliente (link público):** página de resultados acessada por token, com métricas, notas do Lighthouse em linguagem de cliente ("Velocidade", "Alcance no Google"), identidade visual e contatos públicos. Itens secretos e internos (senhas, SSH, GA4…) são removidos no servidor, assim como datas, erros e URLs técnicas.
- **Leads & Clientes:** funil Prospecção → Em Contato → Proposta → Cliente Ativo / Perdido, com data do último contato preenchida automaticamente e vínculo opcional com um projeto; pensado para captura rápida no celular.
- **Operação do dia a dia:** lembretes por projeto, guia de snippets, banco de referências, busca, filtros por estágio, categoria e auditoria, sete ordenações (inclusive manual, arrastando os cards) e um painel com os números da carteira.
- **Acessos:** usuários *admin* (edição) e *viewer* (somente leitura). No celular, a edição fica travada até o admin liberar.

| Saúde & SEO do projeto | Itens monitorados por projeto |
| --- | --- |
| ![Painel Saúde & SEO com notas do Lighthouse e itens de indexação](docs/screenshots/02-saude-seo.png) | ![Editor com os itens de monitoramento agrupados](docs/screenshots/03-modal-monitoramento.png) |

![Portal do Cliente aberto pelo link público (contatos borrados neste print)](docs/screenshots/04-portal-cliente.png)

## 🏗️ Arquitetura e Stack

- **Frontend:** React 19 + Vite 8, Tailwind CSS v4 e lucide-react. SPA no Firebase Hosting: o GitHub Actions faz o build e publica a cada push na `main` e abre canais de preview nos pull requests do próprio repositório.
- **Backend:** PHP 8.4 + Laravel 13 como API JSON, autenticação por token Bearer (Sanctum) e papéis `admin`/`viewer`. Roda em container no Google Cloud Run; a imagem é publicada manualmente (não há pipeline de backend neste repositório).
- **Banco de dados:** PostgreSQL (Supabase em produção, Postgres 16 no `docker-compose` local, SQLite em memória nos testes). Os blocos flexíveis do projeto (domínio, ficha, rotas, infraestrutura, saúde) ficam em colunas JSON.
- **Integrações:** PageSpeed Insights API, Google Analytics Data API (GA4) e consulta DNS TXT.
- **Infra:** Docker multi-stage (`php:8.4-cli-alpine`) e `docker-compose` com Postgres, API e Vite para desenvolvimento.

```mermaid
flowchart LR
    subgraph Navegador
        SPA["Painel interno<br/>React + Vite"]
        Portal["Portal do cliente<br/>?client_token=..."]
    end

    GHA["GitHub Actions"] -- "build + deploy" --> Firebase["Firebase Hosting"]
    Firebase -- "entrega a SPA" --> SPA
    Firebase -- "entrega a SPA" --> Portal

    SPA -- "REST + token Bearer" --> API
    Portal -- "GET /public/{token}" --> API

    subgraph CloudRun["Google Cloud Run"]
        API["API Laravel 13<br/>PHP 8.4"]
    end

    API --> DB[("PostgreSQL<br/>Supabase")]
    API -- "auditoria" --> Sites["Sites dos clientes<br/>HTML, robots.txt, sitemap"]
    API -- "TXT do GSC" --> DNS["DNS"]
    API --> PSI["PageSpeed Insights API"]
    API --> GA4["GA4 Data API"]
```

```text
sev-workspace/
├── backend/            # API Laravel (app/, routes/api.php, tests/)
├── frontend/           # SPA React + Vite (src/App.jsx, src/components/, src/lib/)
└── docker-compose.yml  # Postgres + API + Vite para desenvolvimento
docs/screenshots/       # imagens deste README
```

## 🛡️ Destaques de Engenharia

- **Docker multi-stage:** um estágio instala as dependências com Composer (`--no-dev`, autoloader otimizado) e a imagem final parte de `php:8.4-cli-alpine`, sem Composer nem headers `-dev`. O `.dockerignore` deixa `.env`, a service account do GA4 e caches locais fora da imagem, e a configuração de produção vem das variáveis do Cloud Run em runtime (sem `config:cache` no build). A imagem caiu de 857 MB para 247 MB.
- **Mitigação de SSRF nas diretivas `Sitemap:`:** URLs declaradas no `robots.txt` de um site só são consultadas se forem http(s) e do próprio domínio do projeto (atual ou futuro, com ou sem `www`), no máximo duas. Um `robots.txt` de terceiro não consegue apontar a auditoria para outros hosts.
- **Erros de APIs externas sanitizados:** falhas viram mensagens curtas em português por tipo (timeout, DNS, certificado, status HTTP). A mensagem crua do Guzzle, que traz a URL com a chave do PageSpeed, não é gravada no projeto e vai para o log com a chave redigida; o portal público não recebe datas, erros nem URLs técnicas.
- **Gravação que não desfaz auditoria:** os resultados de GA4, `robots.txt` e sitemap, as datas de verificação e os erros sempre vêm do valor salvo no banco, então salvar o projeto a partir de uma aba desatualizada não desfaz esses resultados. A auditoria, que pode levar cerca de um minuto, relê o projeto antes de gravar.
- **UI otimista com rollback:** marcar um item da ficha ou da infraestrutura como secreto (ou alternar Clarity e GSC) atualiza a tela na hora; se a API recusar, o campo volta ao estado anterior e o usuário é avisado.
- **Pendência derivada, estágio manual preservado:** a pendência é calculada a partir dos itens ligados e do último resultado, sem ser gravada, e a auditoria nunca altera o estágio definido à mão. As flags do formato antigo (`skipSeo`, `skipLighthouse`, `skipIndexing`) continuam sendo lidas e somem no próximo salvamento, sem migration.
- **Escrita controlada:** whitelist de campos graváveis, `id` gerado só no servidor e checagem de papel em toda rota de escrita.
- **Testes de regressão:** PHPUnit em SQLite em memória, com `Http::fake()`, `Http::preventStrayRequests()` e um resolvedor DNS falso. Cobrem a escrita de projetos, as regras de monitoramento e a auditoria (falha de rede, bloqueio 403, sitemap fora do domínio, chave do PageSpeed fora das mensagens, viewer sem permissão), sem rede, sem banco de produção e sem gastar cota do PageSpeed.

## 🚀 Como Rodar Localmente

Pré-requisitos: Docker com Compose, PHP 8.4+ com Composer e Node.js 20.19+ (ou 22.12+). O compose monta `backend/` e `frontend/` dentro dos containers, então `vendor/` e `node_modules/` são instalados na sua máquina.

```bash
git clone https://github.com/osmozeInc/Hub-sistemas.git
cd Hub-sistemas/sev-workspace

cp backend/.env.example backend/.env    # já aponta para o Postgres do compose
composer install --working-dir=backend
npm ci --prefix frontend

docker compose up -d --build            # Postgres :5440, API :8000, Vite :5173
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate

# Não há cadastro público: crie o primeiro admin
docker compose exec backend php artisan tinker --execute="App\Models\User::create(['name' => 'Admin', 'email' => 'admin@example.com', 'password' => 'troque-esta-senha', 'role' => 'admin']);"
```

Abra http://localhost:5173 e entre com esse usuário. A SPA lê a URL da API de `frontend/.env` (`VITE_API_URL`, terminada em `/`). A chave do PageSpeed e a service account do GA4 são opcionais e estão descritas no `backend/.env.example`.

### Testes

```bash
cd backend
composer test                                  # config:clear + php artisan test
docker compose exec backend php artisan test   # ou dentro do container
```

Os testes rodam em SQLite em memória (definido no `phpunit.xml`), com HTTP e DNS falsos: não tocam no Postgres nem na internet. Prefira `composer test`: com a configuração em cache (`config:cache`), o `php artisan test` puro usaria o banco do cache.

No frontend: `npm run lint` (oxlint) e `npm run build`.

## 🗺️ Roadmap / Próximas Evoluções

- [ ] **Resumo com IA no Portal do Cliente:** transformar as métricas do GA4 e as notas do Lighthouse num resumo em linguagem simples para o cliente.
- [ ] **Visualização inicial em grade:** opção de abrir o workspace com os projetos em grade.

## 📋 Histórico de Versões

Veja o [CHANGELOG.md](CHANGELOG.md) para acompanhar a evolução do sistema.
