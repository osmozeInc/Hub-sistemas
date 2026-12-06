# Changelog

Mudanças relevantes do SevHub, das mais recentes para as mais antigas. O formato se inspira no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); o projeto ainda não usa versões numeradas.

## [Não lançado]

### Adicionado

- Monitoramento por item em cada projeto (`health.monitoring`): Lighthouse, GA4, Microsoft Clarity, `robots.txt`, sitemap XML e Google Search Console. A aba "4. Saúde & SEO" do editor agrupa os itens em Desempenho, Analytics e Indexação Técnica, com atalhos para ligar ou desligar tudo ou um grupo. Projeto novo começa com tudo ligado, menos o Clarity.
- Pendência calculada a partir dos itens ligados, sem ser gravada: aparece nos cards, no cabeçalho do projeto, no contador do painel de métricas e no filtro técnico "Com pendência".
- Auditoria parcial: roda só os itens ligados e não mexe nos desligados. Os sitemaps declarados no `robots.txt` são testados antes de `/sitemap.xml`; o GSC é detectado pela meta tag de verificação ou por um registro TXT no DNS, e o Clarity pela tag na página inicial.
- Data da última verificação e último erro de cada item no painel Saúde & SEO.
- Primeiros testes de feature e de unidade do projeto: escrita de projetos, auditoria e regras de monitoramento.

### Corrigido

- Um PATCH podia trocar a chave primária (`id`) do projeto, e um `id` repetido enviado no POST causava erro 500. Agora o `id` é sempre gerado no servidor.
- `last_audited_at` deixou de ser gravável pelo cliente: a SPA devolvia a data em UTC e o valor salvo avançava 3 horas a cada salvamento.
- Valores inválidos, como `domain: null`, retornam 422 em vez de 500.
- A auditoria não altera mais o estágio (`status`) do projeto. Falha de rede, 403 ou 5xx mantêm o resultado e a data anteriores e registram o motivo; já 404/410 contam como resposta definitiva.
- Alternar um item secreto da ficha ou da infraestrutura, ou o Clarity e o GSC, mostrava a mudança mesmo quando a API recusava (403, 422 ou 500). Agora o valor anterior volta e a mensagem da API aparece.
- O resumo do GA4 para WhatsApp (com "Sync GA4" e "Copiar") aparecia também na Visão 360°; agora fica só na aba Saúde & SEO.

### Segurança

- Criação e edição de projetos gravam só os campos validados em `projectRules()`; o `id` saiu do `$fillable`.
- Sitemaps declarados no `robots.txt` só são consultados se forem http(s) e do domínio do projeto, no máximo dois.
- Erros da auditoria são gravados como mensagens curtas. A mensagem crua do Guzzle, que levava a chave da PageSpeed API na URL, não vai mais para o banco, e o log registra a chave redigida.
- O link público do cliente recebe só os itens de monitoramento ligados, sem datas, erros ou URLs.
- O `.dockerignore` deixa `.env` e a service account do GA4 (`storage/app`) fora da imagem do backend; antes, o `COPY . .` levava esses arquivos para a imagem quando existiam na pasta.

### Infraestrutura

- Imagem do backend em multi-stage sobre `php:8.4-cli-alpine`: o Composer roda num estágio próprio e a imagem final sai sem Composer, pacotes de dev ou headers `-dev` (857 MB → 247 MB). O `package:discover` roda no build; o `config:cache` fica de fora, porque a configuração de produção vem das variáveis do Cloud Run.
- O `docker-compose` define `PORT=8000` para o backend: o container escutava na 8080 (padrão do Cloud Run) enquanto o compose publicava a 8000.
- O `.env.example` do backend aponta para o Postgres do compose e documenta `APP_TIMEZONE`, `PAGESPEED_API_KEY`, `GA4_CREDENTIALS_JSON` e `GA4_CREDENTIALS_PATH`.
- O `CLAUDE.md` virou arquivo local, fora do git, e os stubs do Laravel Boost (`backend/CLAUDE.md`, `backend/AGENTS.md`) foram removidos.

## Base do projeto (2026-10-31 a 2026-12-03)

Resumo do histórico anterior a este changelog, a partir dos commits da `main`.

### Adicionado

- API Laravel, SPA React e PostgreSQL com CRUD de projetos.
- Mapa de infraestrutura por projeto.
- Sincronização com o GA4 e, depois, integração com a GA4 Data API, resumo para WhatsApp e atalho para o Microsoft Clarity.
- Layout responsivo para celular e gerenciamento de usuários.
- Anotações por projeto, painel de ordenação e flags de SEO por projeto.
- Página do cliente reformulada para exibir informações mais úteis ao cliente.
- Módulo Leads & Clientes com captura rápida no celular.

### Segurança

- Login com Sanctum, papel `viewer` (somente leitura) e mascaramento de campos secretos.

### Infraestrutura

- Frontend publicado no Firebase Hosting pelo GitHub Actions; backend em container no Google Cloud Run.
