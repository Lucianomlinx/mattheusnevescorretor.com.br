/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  R2_BUCKET: R2Bucket;
  R2_PUBLIC_URL: string;
  ASSETS: Fetcher;
}
