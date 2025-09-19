FROM alpine:3.20 AS webbuilder
WORKDIR /src
COPY web/ ./web
RUN mkdir -p /dist && cp -r web/* /dist/

FROM nginx:1.27-alpine
RUN apk add --no-cache wget
COPY --from=webbuilder /dist/ /usr/share/nginx/html/
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q --spider http://localhost/ || exit 1
