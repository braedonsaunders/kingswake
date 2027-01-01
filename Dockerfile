# syntax=docker/dockerfile:1
# Kingswake: one process, one port, one folder of saved lakes.
FROM node:24-slim AS deps
WORKDIR /src
COPY package.json package-lock.json ./
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund

# Pictures, sounds and the lake itself. Hundreds of megabytes that seldom
# change, in a layer of their own, so that an update is a small download.
FROM node:24-slim AS art
COPY tools/press.mjs /press.mjs
COPY public /dist
RUN DIST=/dist node /press.mjs

FROM deps AS game
COPY index.html vite.config.mjs ./
COPY tools/press.mjs tools/assetPlugin.mjs tools/packPlugin.mjs tools/streamPlugin.mjs tools/chartTables.mjs tools/voicePlugin.mjs tools/graphicsPlugin.mjs tools/solidPlugin.mjs tools/solids.mjs tools/solidBake.mjs tools/
COPY shared shared
COPY src src
# The bake that finds what is solid starts where the server does.
COPY server server
# Vite resolves the diagnostic route before dropping it from a release.
COPY tests/bench.js tests/
# The game names every picture and sound by its contents, so it is built with the
# art in sight. The art itself stays in its own layer.
RUN --mount=type=bind,from=art,source=/dist,target=/src/public ART_APART=1 npx vite build && DIST=/src/dist KNOWN=/src/public/.hashes.json node tools/press.mjs

FROM node:24-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080 KINGSWAKE_DATA=/data KINGSWAKE_PUBLIC=1
WORKDIR /app
COPY --from=art /dist ./dist
COPY --from=deps /src/node_modules/ws ./node_modules/ws
RUN ln -s dist public && mkdir -p /data && chown 1000:1000 /data
COPY package.json ./
COPY shared ./shared
COPY server ./server
COPY tools/evening.mjs ./tools/
COPY --from=game /src/dist ./dist
ARG RELEASE=local
ENV KINGSWAKE_RELEASE=$RELEASE
USER 1000:1000
EXPOSE 8080
VOLUME /data
CMD ["node","server/index.js"]
