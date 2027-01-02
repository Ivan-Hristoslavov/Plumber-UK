import Image from "next/image";

export type TopPhoto = { src: string; alt: string; position?: string };

/** Heading shared by every inner page, with an optional photo beside it. */
export function PageTop({ title, text, photo, children }: { title: string; text?: string; photo?: TopPhoto; children?: React.ReactNode }) {
  const heading = (
    <div>
      <h1 className="h1">{title}</h1>
      {text && <p className="lead">{text}</p>}
      {children}
    </div>
  );
  return (
    <div className="top">
      {photo ? (
        <div className="wrap">
          <div className="split">
            {heading}
            <div className="pic">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 52vw, 100vw" style={{ objectPosition: photo.position }} priority />
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap">{heading}</div>
      )}
    </div>
  );
}
