FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY src ./src
RUN mkdir /data && chown node /data
ENV DATA_FILE=/data/data.json
USER node
CMD ["node", "src/index.ts"]
