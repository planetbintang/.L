# PlanetBintang REIC desktop container
# Target: linux/amd64 (x86_64)
FROM nginx:1.27-alpine

LABEL org.opencontainers.image.title="PlanetBintang REIC Desktop"
LABEL org.opencontainers.image.description="Static VMDESKTOPREIC desktop runtime"
LABEL org.opencontainers.image.architecture="x86_64"

COPY container/desktop-x86_64/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html

RUN mkdir -p /var/cache/nginx /var/run \
    && chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/run

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
