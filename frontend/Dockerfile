# ---- Build Angular ----
FROM node:12.22.0-buster AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# ---- Nginx ----
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/fluxo-frontend /usr/share/nginx/html

EXPOSE 80
