import * as cdk from 'aws-cdk-lib'
import * as certificatemanager from 'aws-cdk-lib/aws-certificatemanager'
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront'
import * as route53 from 'aws-cdk-lib/aws-route53'
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets'
import * as s3 from 'aws-cdk-lib/aws-s3'
import { Construct } from 'constructs'
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins'

interface FrontendStackProps extends cdk.StackProps {
  env: {
    account: string
    region: string
  }
  ENV_NAME: string
  domainNameStr: string
  baseDomain: string
  isProd: boolean
  certificateArn: string
}

export class FrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FrontendStackProps) {
    super(scope, id, props)

    const { ENV_NAME, domainNameStr, baseDomain, isProd, certificateArn } = props
    const bucketName = `${ENV_NAME}.${baseDomain}`

    const bucket = new s3.Bucket(this, `${ENV_NAME}-WebsiteBucket`, {
      bucketName,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: isProd ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
      enforceSSL: true,
    })

    const certificate = certificatemanager.Certificate.fromCertificateArn(
      this,
      `${ENV_NAME}-Certificate`,
      certificateArn,
    )

    const distribution = new cloudfront.Distribution(this, `${ENV_NAME}-Distribution`, {
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        compress: true,
      },
      domainNames: [domainNameStr],
      certificate,
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 404,
          responsePagePath: '/404.html',
          ttl: cdk.Duration.minutes(5),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 404,
          responsePagePath: '/404.html',
          ttl: cdk.Duration.minutes(5),
        },
      ],
    })

    const zone = route53.HostedZone.fromLookup(this, `${ENV_NAME}-HostedZone`, {
      domainName: baseDomain,
    })

    new route53.ARecord(this, `${ENV_NAME}-AliasRecord`, {
      zone,
      recordName: isProd ? '' : ENV_NAME,
      target: route53.RecordTarget.fromAlias(new route53Targets.CloudFrontTarget(distribution)),
    })

    new cdk.CfnOutput(this, 'WebsiteBucketName', {
      value: bucket.bucketName,
    })

    new cdk.CfnOutput(this, 'CloudFrontDistributionId', {
      value: distribution.distributionId,
    })

    new cdk.CfnOutput(this, 'WebsiteUrl', {
      value: `https://${domainNameStr}`,
    })
  }
}
