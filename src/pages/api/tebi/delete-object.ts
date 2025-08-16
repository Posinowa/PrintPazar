import type { NextApiRequest, NextApiResponse } from "next";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "global",
  endpoint: process.env.TEBI_ENDPOINT,
  credentials: {
    accessKeyId: process.env.TEBI_ACCESS_KEY!,
    secretAccessKey: process.env.TEBI_SECRET_KEY!,
  },
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const { key } = req.body || {};
  if (!key) return res.status(400).json({ error: "key gerekli" });

  await s3.send(new DeleteObjectCommand({
    Bucket: process.env.TEBI_BUCKET!,
    Key: key,
  }));
  res.status(204).end();
}
