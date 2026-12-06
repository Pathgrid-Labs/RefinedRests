FROM node:22

WORKDIR /app

COPY server/package*.json ./server/

RUN cd server && npm ci --omit=dev

COPY . .

WORKDIR /app/server

EXPOSE 3001

CMD ["npm", "start"]