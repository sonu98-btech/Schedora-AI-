FROM node:22-alpine AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 3000
CMD ["npm", "start"]

FROM python:3.12-slim AS worker
WORKDIR /app/ai-engine
COPY ai-engine/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ai-engine/ .
CMD ["python", "-m", "app.worker"]
