import { cache } from "react";

import { ABOUT_PHOTO_KEY, DEFAULT_ABOUT_PHOTO, parseAboutPhotoValue } from "@/lib/about-photo";
import { getAdminProfile } from "@/lib/admin-profile";
import { DEFAULT_EMAIL, DEFAULT_PHONE, type Job, type SiteFacts, type SiteService } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { formatHours } from "@/lib/working-hours";

/** Settings are stored as JSON text; a value can also arrive plain. */
function readSetting(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/**
 * The public facts every page repeats: phone, email, hours, rate. Picked field
 * by field on purpose. The profile row also holds bank details and the admin
 * password hash, so the row itself must never be passed to a client component.
 */
export const getSiteFacts = cache(async (): Promise<SiteFacts> => {
  const settings = async () => {
    try {
      const { data } = await createClient()
        .from("admin_settings")
        .select("key, value")
        .in("key", ["workingDays", "workingHoursStart", "workingHoursEnd", "standardRate", "fullyInsured"]);
      return Object.fromEntries((data || []).map((row: { key: string; value: unknown }) => [row.key, readSetting(row.value)]));
    } catch {
      return {} as Record<string, unknown>;
    }
  };
  const [profile, map] = await Promise.all([getAdminProfile(), settings()]);
  const rate = Number(map.standardRate);

  return {
    phone: profile?.phone?.trim() || DEFAULT_PHONE,
    email: profile?.business_email?.trim() || DEFAULT_EMAIL,
    address: profile?.company_address?.replace(/\s+/g, " ").replace(/\s+,/g, ",").trim() || "",
    hours: formatHours(
      Array.isArray(map.workingDays) ? (map.workingDays as string[]) : undefined,
      map.workingHoursStart as string | undefined,
      map.workingHoursEnd as string | undefined,
    ),
    rate: Number.isFinite(rate) && rate > 0 ? rate : 80,
    insured: map.fullyInsured === true || map.fullyInsured === "true",
  };
});

/**
 * Clearer titles for the jobs already in the gallery, several of which were
 * uploaded without one. Jobs added later in the admin show their own text.
 */
const JOB_TEXT: Record<string, Pick<Job, "title" | "place" | "text"> | undefined> = {
  "8f22b077-4d41-4947-86ce-15409d1eb988": { title: "Kitchen sink and tap", place: "Chelsea", text: "New sink and tap fitted." },
  "7070d96a-fca5-4831-ad66-e6ae651b9575": { title: "Concealed shower", place: "Clapham", text: "Valve and handset fitted over the bath, set out with a laser." },
  "ce91850a-3d5f-4627-950c-414f8128506a": { title: "Waste pipe replacement", place: "", text: "Old joint dug out and new pipework laid." },
  "7b972d3d-f829-4de7-964d-5b3e955209ef": { title: "Radiator pipe and valve", place: "Brixton SW2", text: "Short, corroded copper pipe measured and replaced." },
  "8ee63c4d-cc88-4fb4-87ed-46761d588074": { title: "Shower mixer repair", place: "Clapham", text: "Damaged control repaired and working again." },
  "1c065ad2-4de2-457a-b366-dd3e7485f443": { title: "Kitchen tap replacement", place: "Wimbledon SW19", text: "New Hansgrohe tap, tested and checked under the sink." },
  "1bc257e6-7bee-4af1-bf56-43fd9bab1cde": { title: "Leaking radiator valve", place: "Chelsea", text: "The valve was leaking." },
  "cd7b8634-bd03-4474-8502-dbc756cf5b7a": { title: "New kitchen tap", place: "Balham", text: "" },
  "359e6caf-f924-4efa-9ecf-566d486a0ec8": { title: "Towel rail", place: "", text: "Leaking joint repaired." },
  "27ff59a3-aec6-40cf-839a-42fceb0cf7ab": { title: "Shower drain", place: "", text: "" },
};
const JOB_ORDER = Object.keys(JOB_TEXT);

type GalleryRow = {
  id: string;
  title: string | null;
  description: string | null;
  location: string | null;
  before_image_url: string | null;
  after_image_url: string | null;
  completion_date: string | null;
};

const clean = (value: string | null) => (value || "").replace(/\s+/g, " ").trim();

/** Every active job with both photos. Newly added jobs come first. */
export const getJobs = cache(async (): Promise<Job[]> => {
  try {
    const { data, error } = await createClient()
      .from("gallery")
      .select("id, title, description, location, before_image_url, after_image_url, completion_date")
      .eq("is_active", true)
      .order("completion_date", { ascending: false });
    if (error) return [];

    return ((data || []) as GalleryRow[])
      .filter((row) => row.before_image_url && row.after_image_url)
      .map((row) => ({
        id: row.id,
        title: clean(row.title) || clean(row.description) || "Plumbing job",
        place: clean(row.location),
        text: clean(row.title) ? clean(row.description) : "",
        before: row.before_image_url as string,
        after: row.after_image_url as string,
        ...JOB_TEXT[row.id],
      }))
      .sort((a, b) => JOB_ORDER.indexOf(a.id) - JOB_ORDER.indexOf(b.id));
  } catch {
    return [];
  }
});

export const getAboutPhoto = cache(async (): Promise<string> => {
  try {
    const { data } = await createClient().from("admin_settings").select("value").eq("key", ABOUT_PHOTO_KEY).maybeSingle();
    return parseAboutPhotoValue(data?.value) ?? DEFAULT_ABOUT_PHOTO;
  } catch {
    return DEFAULT_ABOUT_PHOTO;
  }
});

export type SiteReview = { id: string; name: string; rating: number; text: string; date: string };

/** Reviews quoted on the site: a short excerpt, word for word, of each one. */
const REVIEW_EXCERPTS: Record<string, string> = {
  "2ccdc78d-b71f-4ea4-aee4-6b5a230abec5":
    "I’m extremely happy with the service from FixMyLeak. They were professional, precise, and thorough from start to finish. Everything was done quickly and efficiently, with great attention to detail and no fuss.",
  "340369ac-c53c-482d-8d78-e34b61947080":
    "Great service! FixMyLeak was professional, punctual, and explained everything clearly. The work was done efficiently and to a very high standard.",
  "5971b5ae-5f34-4bc9-a505-ffda2ca7b452":
    "The booking system was very easy to use, with clear pricing shown upfront, which gave me peace of mind. The plumber came the same day, cleared the blockage quickly, and checked everything to make sure it was working properly before leaving.",
  "1d3f36ce-4ef7-4469-9bb4-ec38738e9f82":
    "I had a leak that no one could fix—after three failed attempts from different plumbers, he was the one who finally solved the problem.",
};
/** The one review quoted on the home page. */
export const HOME_REVIEW = Object.keys(REVIEW_EXCERPTS)[1];
export const LEAK_REVIEW = Object.keys(REVIEW_EXCERPTS)[3];

/** Approved reviews left on this site: the rating summary and the quoted ones. */
export const getSiteReviews = cache(async (): Promise<{ average: number | null; count: number; quoted: SiteReview[] }> => {
  try {
    const { data, error } = await createClient()
      .from("reviews")
      .select("id, customer_name, rating, comment, created_at")
      .eq("is_approved", true);
    if (error || !data) return { average: null, count: 0, quoted: [] };

    const ratings = data.map((row) => Number(row.rating)).filter((n) => Number.isFinite(n) && n > 0);
    const quoted = Object.keys(REVIEW_EXCERPTS)
      .map((id) => data.find((row) => row.id === id))
      .filter((row): row is (typeof data)[number] => !!row)
      .map((row) => ({
        id: row.id as string,
        name: clean(row.customer_name),
        rating: Number(row.rating),
        text: REVIEW_EXCERPTS[row.id] || clean(row.comment),
        date: String(row.created_at || "").slice(0, 10),
      }));
    return {
      average: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
      count: ratings.length,
      quoted,
    };
  } catch {
    return { average: null, count: 0, quoted: [] };
  }
});

/** The photo that stands for a service in a list. */
export function servicePhoto(service: SiteService, jobs: Job[]) {
  const { jobId, which, position } = service.photo ?? { jobId: service.jobId, which: "after" as const, position: undefined };
  const job = jobs.find((item) => item.id === jobId);
  return job ? { src: job[which], position } : undefined;
}

/** Photo for a page heading, taken from a finished job. */
export async function getTopPhoto(jobId: string, alt: string, position: string, which: "before" | "after" = "after") {
  const job = (await getJobs()).find((item) => item.id === jobId);
  return job ? { src: job[which], alt, position } : undefined;
}
