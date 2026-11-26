FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production=false

COPY . .

EXPOSE 4000

CMD ["node", "--experimental-strip-types", "src/index.ts"]
