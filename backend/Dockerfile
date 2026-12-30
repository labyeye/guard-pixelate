FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN mkdir -p uploads/parents uploads/students uploads/guards uploads/captures logs

EXPOSE 5000

CMD ["node", "src/server.js"]
