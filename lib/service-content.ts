/**
 * Longer copy for the service pages, keyed by the service slug (from the
 * admin's service name). Written around what people actually search for in
 * Search Console ("leak detection <area>", "leak repair", "emergency leak
 * repair", "bathroom leak repair") and limited to work the business lists on
 * the site. Services without an entry keep the short admin description only.
 */

export type ServiceContent = {
  /** Replaces "<name> South West London" in the page title when set. */
  title?: string;
  covers: string[];
  faqs: { question: string; answer: string }[];
};

const CONTENT: Record<string, ServiceContent> = {
  "leak-detection": {
    title: "Leak Detection & Leak Repair South West London",
    covers: [
      "Leaks under floors and behind walls",
      "Water coming through the ceiling from the flat or bathroom above",
      "Bathroom and shower leaks, including around trays and seals",
      "Leaking pipes, joints, valves and stopcocks",
      "Leaks from toilets, cisterns, taps and appliances",
      "Hot water cylinder and pipework leaks",
    ],
    faqs: [
      {
        question: "How do I know if I have a hidden leak?",
        answer:
          "Common signs are a damp patch or stain, peeling paint, a musty smell, water through the ceiling below a bathroom, low water pressure, or a water meter that keeps moving when nothing is running.",
      },
      {
        question: "Do you have to rip up floors to find a leak?",
        answer:
          "No. We trace the leak first so only the spot that needs it is opened up, which keeps the repair smaller and cheaper.",
      },
      {
        question: "Can you repair the leak on the same visit?",
        answer:
          "Where we can, yes. Most pipe, joint, valve and fitting repairs are done once the leak is found. If a part has to be ordered we make the area safe and come back.",
      },
      {
        question: "Water is coming through my ceiling. What should I do now?",
        answer:
          "Turn off the water at the stopcock, switch off electrics near the leak if it is safe to do so, catch the water and call us. We treat it as urgent.",
      },
    ],
  },
};

export function getServiceContent(slug: string): ServiceContent | null {
  return CONTENT[slug] ?? null;
}
