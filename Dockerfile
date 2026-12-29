# ==========================================
# FRONTEND BUILDER
# ==========================================
FROM node:22-alpine AS frontend-builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

RUN npm run build


# ==========================================
# COMPOSER DEPENDENCIES
# ==========================================
FROM composer:2 AS composer-builder

WORKDIR /app

COPY composer.json composer.lock ./

RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts \
    --ignore-platform-req=ext-*


# ==========================================
# LARAVEL PHP-FPM
# ==========================================
FROM php:8.4-fpm-alpine AS app

RUN apk add --no-cache \
    postgresql-libs \
    libzip \
    libpng \
    libjpeg-turbo \
    libwebp \
    freetype \
    icu-libs

RUN apk add --no-cache --virtual .build-deps \
    $PHPIZE_DEPS \
    postgresql-dev \
    libzip-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev \
    freetype-dev \
    icu-dev \
    && docker-php-ext-configure gd \
        --with-freetype \
        --with-jpeg \
        --with-webp \
    && docker-php-ext-install -j2 \
        pdo_pgsql \
        bcmath \
        intl \
        zip \
        gd \
        opcache \
        pcntl \
    && apk del .build-deps

RUN { \
    echo 'memory_limit=128M'; \
    echo 'upload_max_filesize=20M'; \
    echo 'post_max_size=20M'; \
    echo 'max_execution_time=120'; \
    echo 'expose_php=Off'; \
    echo 'opcache.enable=1'; \
    echo 'opcache.memory_consumption=64'; \
    echo 'opcache.max_accelerated_files=10000'; \
    echo 'opcache.validate_timestamps=0'; \
} > /usr/local/etc/php/conf.d/production.ini

WORKDIR /var/www/html

COPY . .

COPY --from=composer-builder /app/vendor ./vendor

COPY --from=frontend-builder \
    /app/public/build ./public/build

COPY docker/php/zz-docker.conf \
    /usr/local/etc/php-fpm.d/zz-docker.conf

RUN mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    storage/app/public \
    bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache \
    && php artisan package:discover --ansi

EXPOSE 9000

CMD ["php-fpm", "-F"]


# ==========================================
# NGINX WEB SERVER
# ==========================================
FROM nginx:1.27-alpine AS web

COPY docker/nginx/default.conf \
    /etc/nginx/conf.d/default.conf

WORKDIR /var/www/html

COPY --from=app /var/www/html/public ./public

RUN mkdir -p /var/www/html/storage/app/public

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
