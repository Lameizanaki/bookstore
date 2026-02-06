FROM node:20-bullseye

WORKDIR /app

# Install deps
COPY package*.json ./
RUN npm ci

# Prisma generate (needs schema)
COPY prisma ./prisma
RUN npx prisma generate

# Build app
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "run", "start"]