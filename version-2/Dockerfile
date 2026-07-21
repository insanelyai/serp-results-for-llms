FROM node:22-bookworm-slim AS base

WORKDIR /app

# System deps for `npx playwright install --with-deps`
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

# Install Chromium + Firefox (both engines used by src/scraper/search.ts)
# along with their OS-level dependencies.
RUN npx playwright install --with-deps chromium firefox

COPY tsconfig.json ./
COPY src ./src

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npx", "tsx", "src/server.ts"]
