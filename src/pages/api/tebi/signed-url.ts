import type { NextApiRequest, NextApiResponse } from "next";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

    const { fileName, mimeType, uid } = req.body || {};
    if (!fileName || !mimeType || !uid) {
        return res.status(400).json({ error: "fileName, mimeType, uid gerekli" });
    }

    const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
    if (!ALLOWED.includes(mimeType)) {
        return res.status(415).json({ error: "Desteklenmeyen dosya türü" });
    }

    const key = `${uid}/${Date.now()}-${fileName}`;
    const cmd = new PutObjectCommand({
        Bucket: process.env.TEBI_BUCKET!,
        Key: key,
        ContentType: mimeType,
        ACL: "public-read", // public görüntüleme için
    });

    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 60 });
    const publicUrl = `${process.env.TEBI_ENDPOINT}/${process.env.TEBI_BUCKET}/${encodeURIComponent(key)}`;

    res.status(200).json({ uploadUrl, publicUrl });
}
