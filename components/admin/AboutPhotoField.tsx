"use client";

import { useEffect, useRef, useState } from "react";
import { processImageFile } from "@/lib/image-utils";
import { ABOUT_PHOTO_MAX_MB } from "@/lib/about-photo";

type Photo = { url: string; isDefault: boolean };

/**
 * Lets the admin change the portrait in the home page "About us" section.
 * The upload replaces the photo on the site straight away; "Use the original
 * photo" goes back to the one bundled with the site.
 */
export function AboutPhotoField() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/profile/photo")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setPhoto)
      .catch(() => setMessage({ kind: "error", text: "Could not load the current photo." }));
  }, []);

  async function send(init: RequestInit, okText: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/profile/photo", init);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setPhoto(body);
      setMessage({ kind: "ok", text: okText });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function upload(file: File) {
    let ready = file;
    try {
      // Turns iPhone HEIC photos into JPG and shrinks very large photos.
      ready = (await processImageFile(file, ABOUT_PHOTO_MAX_MB, true, 1200, 1500, 0.88)).file;
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "This file is not a photo we can use." });
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const form = new FormData();
    form.append("photo", ready);
    await send({ method: "POST", body: form }, "New photo saved. It now shows in the About us section.");
  }

  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30 p-4 sm:p-5">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">About photo</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        The photo of you in the &ldquo;About us&rdquo; section of the home page. A portrait photo works best.
      </p>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="h-32 w-28 shrink-0 overflow-hidden rounded-xl bg-gray-200 ring-1 ring-gray-900/5 dark:bg-gray-700 dark:ring-white/10">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo.url} alt="Current About photo" className="h-full w-full object-cover object-top" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="profile-about-photo"
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 ${
              busy ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {busy ? "Saving…" : "Upload a new photo"}
          </label>
          <input
            ref={inputRef}
            id="profile-about-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
            }}
          />
          {photo && !photo.isDefault && (
            <button
              type="button"
              disabled={busy}
              onClick={() => send({ method: "DELETE" }, "The original photo is back on the site.")}
              className="min-h-11 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Use the original photo
            </button>
          )}
          <p className="text-xs text-gray-500 dark:text-gray-400">JPG, PNG, WebP or iPhone photo, up to {ABOUT_PHOTO_MAX_MB} MB.</p>
        </div>
      </div>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`mt-3 text-sm ${message.kind === "error" ? "text-red-600 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
