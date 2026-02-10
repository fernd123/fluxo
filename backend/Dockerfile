FROM node:12.22.0-buster

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8666

CMD ["npm", "run", "start"]
