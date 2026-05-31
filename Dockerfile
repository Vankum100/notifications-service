FROM node:lts-alpine AS building

WORKDIR /home/node/app

COPY package.json package-lock.json* lerna.json tsconfig.json ./
COPY packages/common packages/common
COPY packages/config packages/config
COPY packages/interfaces packages/interfaces
COPY packages/domain packages/domain
COPY packages/database packages/database
COPY packages/application packages/application

RUN npm install
RUN npm run rebuild

FROM node:lts-alpine AS production

WORKDIR /home/node/app/packages/application

COPY --from=building /home/node/app /home/node/app

EXPOSE 3000

CMD ["npm", "run", "start"]
