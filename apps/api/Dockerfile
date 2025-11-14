FROM node:20-alpine

WORKDIR /usr/app

RUN apk add --no-cache poppler-utils

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 4000

CMD ["npm", "run", "dev"]
