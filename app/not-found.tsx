import Link from "next/link";

import { Icon } from "@/components/site/Icons";
import { PageTop } from "@/components/site/PageTop";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Our services", href: "/services" },
  { label: "Contact us", href: "/contact" },
];

export default function NotFound() {
  return (
    <PageTop title="We could not find that page" text="It may have moved. Try one of these instead.">
      <div style={{ marginTop: 20 }}>
        {LINKS.map((item) => (
          <div key={item.href}>
            <Link href={item.href} className="link">
              {item.label} <Icon name="arrow" size={19} />
            </Link>
          </div>
        ))}
      </div>
    </PageTop>
  );
}
