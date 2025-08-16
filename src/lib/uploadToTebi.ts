// src/lib/uploadToTebi.ts
export type UploadResult = { url: string; key: string };

export async function uploadToTebi(file: File, uid: string): Promise<UploadResult> {
  // 1) Signed URL al
  const res = await fetch("/api/tebi/signed-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName: file.name, mimeType: file.type, uid }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Signed URL alınamadı (${res.status}): ${errText}`);
  }

  const { signedUrl, key, publicUrl } = await res.json();

  // 2) PUT ile dosyayı yükle (yalnız Content-Type gönder)
  const put = await fetch(signedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!put.ok) {
    const errText = await put.text().catch(() => "");
    throw new Error(`Upload başarısız (${put.status}): ${errText}`);
  }

  // 3) URL + key döndür
  return { url: publicUrl, key };
}
