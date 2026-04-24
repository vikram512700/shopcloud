FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY src ./src

ENV PORT=8003

EXPOSE 8003

CMD ["npm", "run", "start"]

