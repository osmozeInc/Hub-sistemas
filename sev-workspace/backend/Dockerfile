# --- Base: PHP 8.4 + extensões, compartilhada pelo build e pela imagem final ---
FROM php:8.4-cli-alpine AS base

# Mantém só as bibliotecas de runtime; os pacotes -dev saem logo após a compilação.
# bcmath: o google/protobuf (cliente do GA4) precisa dela para decodificar JSON.
RUN apk add --no-cache libpq libzip \
    && apk add --no-cache --virtual .build-deps postgresql-dev libzip-dev \
    && docker-php-ext-install pdo_pgsql zip bcmath \
    && apk del .build-deps

WORKDIR /var/www/html


# --- Estágio 1: dependências do Composer, com o mesmo PHP e extensões da produção ---
FROM base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
ENV COMPOSER_ALLOW_SUPERUSER=1

WORKDIR /app

# Só os manifestos primeiro: esta camada fica em cache até o composer.lock mudar
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

# Código + autoloader otimizado; os scripts do Composer rodam no estágio final
COPY . .
RUN composer dump-autoload --optimize --no-dev --no-scripts


# --- Estágio 2: imagem final (sem Composer, sem pacotes de dev, sem headers -dev) ---
FROM base

COPY . .
COPY --from=vendor /app/vendor ./vendor

# Gera bootstrap/cache/packages.php só com os pacotes de produção.
# Não rode config:cache no build: a config de produção vem das variáveis do Cloud Run em runtime.
RUN php artisan package:discover --ansi

# O Cloud Run injeta $PORT; o docker-compose define 8000.
# Forma shell (sem colchetes) para expandir a variável.
CMD php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
