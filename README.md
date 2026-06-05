# Base Layer Capital

Static website and AWS infrastructure for Base Layer Capital.

## Structure

- `frontend/` - static Vite site for the public BLC website.
- `cdk/` - S3 + CloudFront + Route 53 infrastructure stack.
- `scripts/` - static asset deployment helper.

## Local Development

```sh
cd frontend
npm install
npm run dev
```

## Build

```sh
cd frontend
npm run build
```

The generated site is written to `frontend/dist/`.

## Infrastructure

Create local CDK environment files from `cdk/.env.example`:

```sh
cp cdk/.env.example cdk/.env.dev
cp cdk/.env.example cdk/.env.prd
```

Then set the real account, profile, domain, and ACM certificate ARN values.

```sh
cd cdk
npm install
npm run deploy
```

The production infrastructure deploy script uses `.env.prd`:

```sh
npm run deploy:prod
```

## Site Deploy

The CDK stack creates the bucket, CloudFront distribution, and DNS record. Static files
are deployed separately with the AWS CLI so the CloudFormation stack does not need Lambda
custom resources.

```sh
cd frontend
ENV_NAME=dev BASE_DOMAIN=baselayercapital.com npm run deploy
```

For production:

```sh
cd frontend
ENV_NAME=prd BASE_DOMAIN=baselayercapital.com npm run deploy
```
