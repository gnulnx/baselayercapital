#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib'
import { FrontendStack } from '../lib/front-end-stack'

const ENV_NAME = process.env.ENV_NAME || 'dev'
const ACCOUNT = process.env.AWS_ACCOUNT_ID
const REGION = process.env.AWS_REGION || 'us-east-1'
const BASE_DOMAIN = process.env.BASE_DOMAIN || 'baselayercapital.com'
const CERTIFICATE_ARN = process.env.CERTIFICATE_ARN

if (!ACCOUNT) {
  throw new Error('Missing AWS_ACCOUNT_ID')
}

if (!CERTIFICATE_ARN) {
  throw new Error('Missing CERTIFICATE_ARN')
}

const isProd = ENV_NAME === 'prd'
const domainNameStr = isProd ? BASE_DOMAIN : `${ENV_NAME}.${BASE_DOMAIN}`

const app = new cdk.App()

new FrontendStack(app, `${ENV_NAME}-WebsiteStack`, {
  env: { account: ACCOUNT, region: REGION },
  ENV_NAME,
  domainNameStr,
  baseDomain: BASE_DOMAIN,
  isProd,
  certificateArn: CERTIFICATE_ARN,
})
