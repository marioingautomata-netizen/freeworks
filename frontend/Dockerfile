
# Etapa 1: compilar Angular
FROM node:26-alpine AS build

WORKDIR /app

# Instalar las dependencias del frontend
COPY package*.json ./
RUN npm ci

# Copiar el proyecto y compilar
COPY . .
RUN npm run build

# Etapa 2: servir Angular con Nginx
FROM nginx:alpine

# Copiar archivos compilados de Angular
COPY --from=build /app/dist/frontend/browser/ /usr/share/nginx/html/

# Configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
