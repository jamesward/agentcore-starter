#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as path from 'path';

const app = new cdk.App();

const stack = new cdk.Stack(app, 'AgentCoreStarterStack');

const bucket = new s3.Bucket(stack, 'AgentCoreStarterBucket', {
  bucketName: `com.jamesward.agentcore-starter`,
  publicReadAccess: true,
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ACLS_ONLY,
  removalPolicy: cdk.RemovalPolicy.DESTROY,
  autoDeleteObjects: true,
});

bucket.addToResourcePolicy(new iam.PolicyStatement({
  sid: 'PublicReadGetObject',
  effect: iam.Effect.ALLOW,
  principals: [new iam.AnyPrincipal()],
  actions: ['s3:GetObject'],
  resources: [`${bucket.bucketArn}/*`],
}));

new s3deploy.BucketDeployment(stack, 'DeploySourceCode', {
  sources: [s3deploy.Source.asset(path.join(__dirname, 'src'))],
  destinationBucket: bucket,
  destinationKeyPrefix: '',
  prune: true,
  retainOnDelete: false,
});

new cdk.CfnOutput(stack, 'BucketWebsiteURL', {
  value: bucket.bucketWebsiteUrl,
  description: 'Website URL of the S3 bucket',
});

new cdk.CfnOutput(stack, 'BucketDomainName', {
  value: bucket.bucketDomainName,
  description: 'Domain name of the S3 bucket',
});
