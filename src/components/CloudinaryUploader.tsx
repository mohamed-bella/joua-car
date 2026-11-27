"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, Upload } from "lucide-react";
import Image from "next/image";

type CloudinaryAsset = { secure_url: string; public_id: string };

export function CloudinaryUploader({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    setBusy(true);
    const selected = Array.from(files);
    let currentImages = images;
    try {
      for (const [index, file] of selected.entries()) {
        if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image.`);
        if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name} is over the 8 MB limit.`);
        setProgress(`Uploading ${index + 1} of ${selected.length}…`);
        const signatureResponse = await fetch("/api/admin/cloudinary-signature", { method: "POST" });
        const signature = await signatureResponse.json();
        if (!signatureResponse.ok) throw new Error(signature.error || "Cloudinary is not configured.");
        const form = new FormData();
        form.append("file", file);
        form.append("api_key", signature.apiKey);
        form.append("timestamp", String(signature.timestamp));
        form.append("folder", signature.folder);
        form.append("signature", signature.signature);
        const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, { method: "POST", body: form });
        const asset = await uploadResponse.json() as CloudinaryAsset & { error?: { message?: string } };
        if (!uploadResponse.ok || !asset.secure_url) throw new Error(asset.error?.message || "Cloudinary upload failed.");
        const optimizedUrl = asset.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
        currentImages = [...currentImages, optimizedUrl];
        onChange(currentImages);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not upload these images.");
    } finally {
      setBusy(false);
      setProgress("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return <div className="uploader-block">
    <div className="uploader-toolbar"><div><strong>Car photos</strong><p>Upload up to 8 MB per photo. Images are sent directly to Cloudinary.</p></div><button className="button button-outline" type="button" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? <LoaderCircle size={17} className="spin" /> : <Upload size={17} />}{busy ? progress : "Upload photos"}</button></div>
    <input ref={inputRef} className="sr-only" type="file" accept="image/*" multiple onChange={(event) => void uploadFiles(event.target.files)} />
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {images.length ? <div className="admin-image-grid">{images.map((image, index) => <div className="admin-image-tile" key={`${image}-${index}`}><Image src={image} alt={`Car photo ${index + 1}`} fill sizes="(max-width: 640px) 50vw, 180px" unoptimized /><button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => onChange(images.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={16} /></button></div>)}</div> : <div className="uploader-empty"><ImagePlus size={22} /><span>No photos selected yet</span></div>}
  </div>;
}
