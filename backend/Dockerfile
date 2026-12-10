FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

RUN if [ -d src/views ]; then cp -r src/views dist/views; fi

CMD ["npm", "start"]