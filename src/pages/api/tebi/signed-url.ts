// src/pages/api/tebi/signed-url.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

// .env.local
// TEBI_ENDPOINT=https://s3.tebi.io
// TEBI_BUCKET=printpazar-media
// TEBI_ACCESS_KEY=xxx
// TEBI_SECRET_KEY=yyy
// (opsiyonel) NEXT_PUBLIC_TEBI_PUBLIC_BASE=https://s3.tebi.io/printpazar-media  // veya https://s3.tebi.io

const s3 = new S3Client({
  region: "global",
  endpoint: process.env.TEBI_ENDPOINT,
  credentials: {
    accessKeyId: process.env.TEBI_ACCESS_KEY as string,
    secretAccessKey: process.env.TEBI_SECRET_KEY as string,
  },
  // Path-style URL: https://s3.tebi.io/<bucket>/<key>
  forcePathStyle: true,
});

type Ok = { signedUrl: string; key: string; publicUrl: string };
type Err = { error: string };

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

function extFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "image/avif":
      return "avif";
    default:
      return "";
  }
}

/** publicBase + bucket + key → public URL üretir (bucket'lı/bucketsız base her iki durumda da doğru çalışır) */
function buildPublicUrl(publicBaseEnv: string | undefined, bucket: string, key: string): string {
  const defaultBase = "https://s3.tebi.io";
  const base = (publicBaseEnv || defaultBase).replace(/\/+$/, "");
  const hasBucket = base.endsWith(`/${bucket}`);
  return hasBucket ? `${base}/${key}` : `${base}/${bucket}/${key}`;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Ok | Err>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { fileName, mimeType, uid } = req.body || {};
    if (!fileName || !mimeType) {
      return res.status(400).json({ error: "fileName ve mimeType gerekli" });
    }
    // uid göndermeye devam edebilirsin ama key üretiminde kullanılmıyor
    if (uid === undefined) {
      // geriye dönük kontrollü uyarı (zorunlu değil)
      // console.warn("upload: uid not provided; continuing with random key");
    }

    const endpoint = process.env.TEBI_ENDPOINT;
    const bucket = process.env.TEBI_BUCKET;
    const accessKey = process.env.TEBI_ACCESS_KEY;
    const secretKey = process.env.TEBI_SECRET_KEY;

    if (!endpoint || !bucket || !accessKey || !secretKey) {
      return res.status(500).json({ error: "TEBI env değişkenleri eksik" });
    }
    if (!ALLOWED_MIME.has(mimeType)) {
      return res.status(400).json({ error: `Desteklenmeyen MIME türü: ${mimeType}` });
    }

    // 🔐 Tamamen rastgele dosya adı (UID/tarih/klasör YOK)
    const ext = extFromMime(mimeType);
    const uuid = randomUUID().replace(/-/g, "");
    // İstersen sabit bir prefix kullan (ör. "pub/"); gizliliği bozmaz:
    // const key = ext ? `pub/${uuid}.${ext}` : `pub/${uuid}`;
    const key = ext ? `${uuid}.${ext}` : uuid;

    const cmd = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: mimeType,
      // Eğer Tebi'de S3 Default ACL = Public DEĞİLSE aşağıyı aç:
      // ACL: "public-read",
    });

    const signedUrl = await getSignedUrl(s3, cmd, { expiresIn: 60 });
    const publicUrl = buildPublicUrl(process.env.NEXT_PUBLIC_TEBI_PUBLIC_BASE, bucket, key);

    return res.status(200).json({ signedUrl, key, publicUrl });
  } catch (e: any) {
    console.error("signed-url error:", e);
    return res.status(500).json({ error: e?.message || "Internal server error" });
  }
}
