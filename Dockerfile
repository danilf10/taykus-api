FROM node:20-alpine

WORKDIR /app

# Copiar package.json
COPY package*.json ./

# Instalar dependencias
RUN npm install --production

# Copiar código
COPY . .

# Puerto
EXPOSE 3000

# Iniciar
CMD ["node", "server.js"]
