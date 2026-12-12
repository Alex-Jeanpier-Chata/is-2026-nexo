FROM node:24.11.1-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --chown=node:node src ./src
COPY --chown=node:node scripts/migrar.js ./scripts/migrar.js
USER node
EXPOSE 3000
STOPSIGNAL SIGTERM
CMD ["node", "src/backend/servidor.js"]
