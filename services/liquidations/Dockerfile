FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

RUN npm install --no-save --omit=dev pg@^8.13.1

COPY --chown=node:node services/liquidations ./services/liquidations

USER node
CMD ["node", "services/liquidations/worker.mjs"]
