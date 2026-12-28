import Link from "next/link";

/** A London street sign: the area name with its postcode in red. */
export function AreaPlate({ name, postcode, href }: { name: string; postcode: string; href?: string }) {
  const sign = (
    <span>
      {name} <b>{postcode}</b>
    </span>
  );
  return href ? (
    <Link href={href} className="plate">
      {sign}
    </Link>
  ) : (
    <div className="plate">{sign}</div>
  );
}
