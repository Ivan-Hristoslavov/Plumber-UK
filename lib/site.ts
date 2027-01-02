/**
 * Facts and links the whole public site shares. Safe for the browser: no
 * database access here (see lib/site-data.ts for that).
 */
export const NAV = [
  { label: "Services", href: "/services" },
  { label: "Areas", href: "/areas" },
  { label: "Our work", href: "/work" },
  { label: "Founding 100", href: "/founding-100" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const BOOK_HREF = "/book";

/** The one list of areas shown everywhere on the site, in this order. */
export const CORE_AREAS = [
  { slug: "streatham", name: "Streatham", postcode: "SW16" },
  { slug: "balham", name: "Balham", postcode: "SW12" },
  { slug: "clapham", name: "Clapham", postcode: "SW4" },
  { slug: "battersea", name: "Battersea", postcode: "SW8" },
  { slug: "chelsea", name: "Chelsea", postcode: "SW3" },
  { slug: "wandsworth", name: "Wandsworth", postcode: "SW18" },
] as const;

/** "Streatham, Balham, ... and Wandsworth" */
export const AREAS_SENTENCE = `${CORE_AREAS.slice(0, -1).map((a) => a.name).join(", ")} and ${CORE_AREAS[CORE_AREAS.length - 1].name}`;

export type SiteService = {
  id: string;
  name: string;
  text: string;
  /** Page with more detail, when there is one. */
  href?: string;
  /** The gallery job shown on this service's own page (gallery row id). */
  jobId: string;
  /** The photo shown in lists; the finished job unless it says otherwise. */
  photo?: { jobId: string; which: "before" | "after"; position?: string };
};

/** The eight kinds of work we take on. */
export const SERVICES: SiteService[] = [
  { id: "leaks", name: "Leak detection and repair", text: "We trace the leak to its source, explain the repair and fix it.", href: "/services/leak-detection", jobId: "1bc257e6-7bee-4af1-bf56-43fd9bab1cde", photo: { jobId: "359e6caf-f924-4efa-9ecf-566d486a0ec8", which: "before", position: "50% 60%" } },
  { id: "drains", name: "Blocked drains", text: "Sinks, baths, showers and toilets that drain slowly or not at all.", jobId: "27ff59a3-aec6-40cf-839a-42fceb0cf7ab" },
  { id: "taps", name: "Taps", text: "Dripping, stiff or broken taps repaired or replaced.", jobId: "1c065ad2-4de2-457a-b366-dd3e7485f443", photo: { jobId: "cd7b8634-bd03-4474-8502-dbc756cf5b7a", which: "before", position: "50% 62%" } },
  { id: "showers", name: "Showers", text: "Repairs, new mixers and full shower installation.", jobId: "7070d96a-fca5-4831-ad66-e6ae651b9575", photo: { jobId: "8ee63c4d-cc88-4fb4-87ed-46761d588074", which: "before", position: "62% 50%" } },
  { id: "toilets", name: "Toilets", text: "Running, leaking or blocked toilets.", jobId: "ce91850a-3d5f-4627-950c-414f8128506a" },
  { id: "pressure", name: "Water pressure", text: "Low pressure or weak flow, traced and put right.", jobId: "1c065ad2-4de2-457a-b366-dd3e7485f443" },
  { id: "general", name: "General plumbing", text: "Radiators, valves, pipes and small jobs around the property.", jobId: "7b972d3d-f829-4de7-964d-5b3e955209ef" },
  { id: "appliances", name: "Washing machine and dishwasher installation", text: "Plumbed in, connected and checked for leaks.", jobId: "8f22b077-4d41-4947-86ce-15409d1eb988" },
];

export const DEFAULT_PHONE = "07541777225";
export const DEFAULT_EMAIL = "info@fixmyleak.co.uk";

/** "07541777225" or "+44 7541777225" -> "07541 777225" */
export function displayPhone(phone: string): string {
  const digits = phone.replace(/^\+44\s?/, "0").replace(/\s/g, "");
  return digits.length === 11 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
}

export type SiteFacts = {
  phone: string;
  email: string;
  address: string;
  /** "Mon–Sun 8am–5pm" */
  hours: string;
  /** Pounds per hour. */
  rate: number;
  insured: boolean;
};

export type Job = {
  id: string;
  title: string;
  place: string;
  text: string;
  before: string;
  after: string;
};

/** "Concealed shower, Clapham" */
export const jobName = (job: Job) => (job.place ? `${job.title}, ${job.place}` : job.title);

/** Short answers shown on the contact page. */
export const buildFaq = (rate: number) => [
  { q: "Can you come the same day?", a: "Often, yes. Message us before midday and we will do our best to see you the same day, within our working hours." },
  { q: "Can you give a quote over the phone?", a: "We can usually give an approximate one. We confirm the exact price once we have seen the job." },
  { q: "What if more work is needed?", a: "We tell you first and send a revised estimate. Extra work goes ahead only with your approval." },
  { q: "How can I pay?", a: "Bank transfer, debit or credit card, or cash. Payment is due when the work is done, unless we agree otherwise." },
  { q: "Do you charge a call-out fee?", a: `No. Labour is £${rate} per hour, the final price with no VAT added, and we explain it before any work starts.` },
];

export const COMPANY_NUMBER = "13525856";
export const COMPANY_LINE = `Registered in England and Wales, ${COMPANY_NUMBER}.`;

/** Large London projects named on the home page. */
export const PROJECTS = ["Claridge’s Hotel", "Battersea Power Station", "New Zealand House", "Elephant & Castle", "Stratford"];

export type Area = (typeof CORE_AREAS)[number];
