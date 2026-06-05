# Base Layer Capital Website

Static website for Base Layer Capital.

## Commands

```sh
npm install
npm run dev
npm run build
npm run deploy
npm run preview
```

The production build is emitted to `dist/` and is designed to be deployed to S3 behind
CloudFront.

```sh
ENV_NAME=dev BASE_DOMAIN=baselayercapital.com npm run deploy
```
