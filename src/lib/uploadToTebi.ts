// src/lib/uploadToTebi.ts
// DİKKAT: Burada hiçbir yerden "File" import ETME (özellikle formidable'dan).
// Tarayıcıdaki global File tipini kullanıyoruz.

import { auth } from "@/lib/firebase/firebase";

export type UploadResult = { key: string; url?: string };

// File veya FileList'ten ilk dosyayı seç
function pickFile(input: File | FileList | null | undefined): File | undefined {
    if (!input) return undefined;
    if (typeof File !== "undefined" && input instanceof File) return input;

    if (typeof FileList !== "undefined") {
        const list = input as FileList;
        if (list.length > 0) return list[0];
    }
    return undefined;
}

// DEFAULT EXPORT ✅ (Signed URL ile Tebi'ye doğrudan yükleme)
export default async function uploadToTebi(
    input: File | FileList | null | undefined
): Promise<UploadResult> {
    const file = pickFile(input);
    if (!file) throw new Error("Dosya seçilmedi.");

    const user = auth.currentUser;
    if (!user) throw new Error("Giriş gerekli.");

    const mimeType = file.type || "application/octet-stream";

    // 1) Sunucudan presigned PUT URL al
    let signedRes, signedData;
    try {
        signedRes = await fetch("/api/tebi/signed-url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName: file.name, mimeType, uid: user.uid }),
        });
        signedData = await signedRes.json();
    } catch (err) {
        throw new Error("Sunucuya bağlanırken hata: " + (err instanceof Error ? err.message : String(err)));
    }
    if (!signedRes.ok) {
        throw new Error(signedData?.error || "Signed URL alınamadı");
    }
    const { uploadUrl, key, publicUrl } = signedData as {
        uploadUrl: string;
        key: string;
        publicUrl?: string;
    };
    if (!uploadUrl || !key) {
        throw new Error("Signed URL veya anahtar eksik döndü.");
    }

    // 2) Dosyayı Tebi'ye PUT et
    let putRes;
    try {
        putRes = await fetch(uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": mimeType },
            body: file,
        });
    } catch (err) {
        throw new Error("Tebi.io'ya erişilemiyor veya CORS/preflight hatası: " + (err instanceof Error ? err.message : String(err)));
    }
    if (!putRes.ok) {
        let text = "";
        try {
            text = await putRes.text();
        } catch {}
        if (putRes.status === 403) {
            throw new Error("Tebi.io 403 Forbidden: İmza/geçerlilik veya CORS problemi. CORS ayarlarını ve signed-url süresini kontrol edin. Detay: " + text);
        }
        throw new Error("Tebi yükleme başarısız (" + putRes.status + "): " + text);
    }
    if (!publicUrl) {
        throw new Error("Yükleme başarılı ancak publicUrl dönmedi. Sunucu kodunu kontrol edin.");
    }
    return { key, url: publicUrl };
}

