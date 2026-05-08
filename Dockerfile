FROM node:18-bullseye

WORKDIR /app

# Python runtime for ml_service (sklearn/pandas)
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-pip python-is-python3 \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY web-app/server/package.json web-app/server/package-lock.json ./web-app/server/
COPY web-app/client/package.json web-app/client/package-lock.json ./web-app/client/

RUN npm ci

COPY . .

RUN python -m pip install --no-cache-dir -r requirements.txt

# Build client (served by the Node API in production mode)
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3847

CMD ["npm","start"]
