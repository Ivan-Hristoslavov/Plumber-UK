import { parseLegalText } from "@/lib/legal-text";
import { createClient } from "@/lib/supabase/server";

import { LegalView } from "./LegalView";
import { PageTop } from "./PageTop";
import { PhoneLink } from "./SiteFacts";

type LegalTable = "terms" | "privacy_policy" | "cookies_policy" | "gdpr_policy";

async function getContent(table: LegalTable): Promise<string> {
  try {
    const { data } = await createClient().from(table).select("content").order("updated_at", { ascending: false }).limit(1).maybeSingle();
    return data?.content ?? "";
  } catch {
    return "";
  }
}

/** A policy whose text is edited in the admin. */
export async function LegalPage({ table, title }: { table: LegalTable; title: string }) {
  const { updated, sections } = parseLegalText(await getContent(table), title);
  return (
    <>
      <PageTop title={title} text={updated ? `Last updated ${updated}` : undefined} />
      {sections.length > 0 ? (
        <LegalView
          items={sections.map((section) => ({
            title: section.title,
            body: section.blocks.map((block, index) =>
              block.type === "ul" ? (
                <ul key={index}>
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p key={index}>{block.text}</p>
              ),
            ),
          }))}
        />
      ) : (
        <section className="sec flush">
          <p className="wrap txt">
            We could not load this text. Please try again, or call <PhoneLink from="legal" className="alink" /> and we will send it to you.
          </p>
        </section>
      )}
    </>
  );
}
