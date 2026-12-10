import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { requireAdminAuth } from "@/lib/api-auth";
import {
  ABOUT_PHOTO_KEY,
  ABOUT_PHOTO_MAX_MB,
  ABOUT_PHOTO_TYPES,
  DEFAULT_ABOUT_PHOTO,
  parseAboutPhotoValue,
} from "@/lib/about-photo";

export const dynamic = "force-dynamic";

const BUCKET = "gallery";
const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return createClient(url, key);
}

async function readSetting(supabase: ReturnType<typeof adminClient>) {
  const { data, error } = await supabase
    .from("admin_settings")
    .select("id, value")
    .eq("key", ABOUT_PHOTO_KEY)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Saves the photo URL (or "" for the default photo) as the setting value. */
async function saveSetting(supabase: ReturnType<typeof adminClient>, url: string) {
  const value = JSON.stringify(url);
  const existing = await readSetting(supabase);
  const { error } = existing
    ? await supabase.from("admin_settings").update({ value, updated_at: new Date().toISOString() }).eq("id", existing.id)
    : await supabase.from("admin_settings").insert({ key: ABOUT_PHOTO_KEY, value });
  if (error) throw error;
  revalidatePath("/");
}

// GET - the photo the About section shows now
export async function GET() {
  const authError = await requireAdminAuth();
  if (authError) return authError;
  try {
    const setting = await readSetting(adminClient());
    const url = parseAboutPhotoValue(setting?.value);
    return NextResponse.json({ url: url ?? DEFAULT_ABOUT_PHOTO, isDefault: !url });
  } catch (error) {
    console.error("Error reading the About photo:", error);
    return NextResponse.json({ error: "Could not load the photo" }, { status: 500 });
  }
}

// POST - upload a new photo (form field "photo") and show it on the site
export async function POST(request: NextRequest) {
  const authError = await requireAdminAuth();
  if (authError) return authError;
  try {
    const form = await request.formData();
    const photo = form.get("photo");
    if (!(photo instanceof File) || photo.size === 0) {
      return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
    }
    if (!ABOUT_PHOTO_TYPES.includes(photo.type)) {
      return NextResponse.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
    }
    if (photo.size > ABOUT_PHOTO_MAX_MB * 1024 * 1024) {
      return NextResponse.json({ error: `The photo must be under ${ABOUT_PHOTO_MAX_MB} MB.` }, { status: 400 });
    }

    const supabase = adminClient();
    const path = `about/about_${Date.now()}.${EXTENSIONS[photo.type]}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, Buffer.from(await photo.arrayBuffer()), { contentType: photo.type, upsert: false });
    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    await saveSetting(supabase, data.publicUrl);
    return NextResponse.json({ url: data.publicUrl, isDefault: false });
  } catch (error) {
    console.error("Error uploading the About photo:", error);
    return NextResponse.json({ error: "Could not upload the photo. Please try again." }, { status: 500 });
  }
}

// DELETE - go back to the photo bundled with the site
export async function DELETE() {
  const authError = await requireAdminAuth();
  if (authError) return authError;
  try {
    await saveSetting(adminClient(), "");
    return NextResponse.json({ url: DEFAULT_ABOUT_PHOTO, isDefault: true });
  } catch (error) {
    console.error("Error resetting the About photo:", error);
    return NextResponse.json({ error: "Could not reset the photo" }, { status: 500 });
  }
}
