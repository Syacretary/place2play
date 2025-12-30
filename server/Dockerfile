FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

# Expose the port Hugging Face expects
EXPOSE 7860

CMD ["npm", "start"]