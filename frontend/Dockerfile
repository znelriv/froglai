FROM node:25 AS build-stage

WORKDIR /app

COPY package*.json /app/

RUN npm install

COPY ./ /app/

RUN npm run build

FROM alpine/mkcert AS cert-stage

WORKDIR /certs
RUN mkcert -cert-file froglai.crt -key-file froglai.key localhost 127.0.0.1 web-service ::1

FROM nginx:1

COPY --from=build-stage /app/dist /usr/share/nginx/html

RUN mkdir -p /etc/nginx/ssl
COPY --from=cert-stage /certs/froglai.crt /etc/nginx/ssl/froglai.crt
COPY --from=cert-stage /certs/froglai.key /etc/nginx/ssl/froglai.key

COPY ./nginx.conf /etc/nginx/templates/default.conf.template