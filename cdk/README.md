# Base Layer Capital Infrastructure

CDK stack for the static Base Layer Capital website.

Resources:

- Private S3 bucket
- CloudFront distribution with Origin Access Control
- Route 53 alias record
- ACM certificate reference

The stack intentionally does not deploy application APIs, scheduled jobs, DynamoDB
tables, queues, or Lambda functions.

## Setup

```sh
cp .env.example .env.dev
cp .env.example .env.prd
npm install
```

Set real values in the local `.env.*` files.

## Commands

```sh
npm run build
npm run cdk -- diff
npm run deploy
npm run deploy:prod
```
