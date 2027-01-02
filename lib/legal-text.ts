export type LegalBlock = { type: "p" | "h"; text: string } | { type: "ul"; items: string[] };
export type LegalSection = { title: string; blocks: LegalBlock[] };
export type LegalText = { updated: string | null; sections: LegalSection[] };

const BULLET = /^\s*(?:[-*•]|\t•\t)\s*/;

function formatUpdated(value: string): string {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!iso) return value;
  return new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3])).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Splits a policy written in the admin into titled sections. The four texts
 * come in different shapes (plain "2. Title" lines, Markdown "## 2. Title",
 * "⸻" dividers pasted from a document), so a numbered line on its own is a
 * title everywhere, and nothing of the wording is dropped except the document
 * heading, the divider lines and the "last updated" line, which is returned.
 */
export function parseLegalText(content: string, documentTitle: string): LegalText {
  let updated: string | null = null;
  const sections: LegalSection[] = [];
  const intro: LegalSection = { title: "Introduction", blocks: [] };
  let current = intro;
  let afterDivider = false;
  const lines = content.replace(/[\u2028\u2029\r]/g, "\n").split("\n");
  const plain = (text: string) => text.replace(/[^a-z]/gi, "").toLowerCase();

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    if (/^[⸻—-]{1,3}$/.test(line)) {
      afterDivider = true;
      return;
    }
    const date = /^\*?last updated:?\s*(.+?)\*?$/i.exec(line);
    if (date) {
      updated = formatUpdated(date[1]);
      return;
    }
    // The document's own name, repeated at the top or left over between pages.
    if (/^#\s/.test(line) || plain(line) === plain(documentTitle) || (index === 0 && line === line.toUpperCase().replace("FIXMYLEAK", "FixMyLeak")) || (index === 0 && /–/.test(line))) return;

    const numbered = /^(?:#{2,3}\s*)?\d{1,2}\.\s+(.{2,80})$/.exec(line);
    const markdown = /^#{2,3}\s+(.+)$/.exec(line);
    const unnumbered = afterDivider && sections.length === 0 && line.length < 60 && !/[.:]$/.test(line);
    const signature = afterDivider && !numbered && /Ltd\b/.test(line) && line.length < 60;
    afterDivider = false;

    if (numbered || markdown || unnumbered) {
      current = { title: (numbered?.[1] ?? markdown?.[1] ?? line).replace(/[.:]$/, ""), blocks: [] };
      sections.push(current);
      return;
    }
    if (signature) {
      current = { title: "Company details", blocks: [] };
      sections.push(current);
    }
    if (BULLET.test(raw)) {
      const item = raw.replace(BULLET, "").trim();
      const last = current.blocks[current.blocks.length - 1];
      if (last?.type === "ul") last.items.push(item);
      else current.blocks.push({ type: "ul", items: [item] });
      return;
    }
    current.blocks.push({ type: "p", text: line });
  });

  return { updated, sections: intro.blocks.length ? [intro, ...sections] : sections };
}
