FROM node:26-alpine AS builder
RUN npm install -g --ignore-scripts pnpm@10.32.1
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm turbo run build --filter=@erdify/api...
RUN pnpm --filter @erdify/api deploy --prod /deploy --legacy

FROM node:26-alpine AS runner
RUN apk add --no-cache su-exec
WORKDIR /app
COPY --from=builder /deploy .
COPY apps/api/docker-entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
EXPOSE 4000
HEALTHCHECK --interval=10s --timeout=5s --start-period=90s --retries=3 \
  CMD wget -q -O /dev/null http://localhost:4000/api/health || exit 1
ENTRYPOINT ["/entrypoint.sh"]
