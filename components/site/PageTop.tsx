import Image from "next/image";

export type TopPhoto = { src: string; alt: string; position?: string };

/** Heading band shared by every inner page. The photo shows from tablet up. */
export function PageTop({ title, text, photo, children }: { title: string; text?: string; photo?: TopPhoto; children?: React.ReactNode }) {
  return (
    <div className={`top ${photo ? "pic-on" : "plain"}`}>
      {photo && (
        <div className="top-pic">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 44vw, 1px" style={{ objectPosition: photo.position }} priority />
        </div>
      )}
      <div className="wrap top-in">
        <div className="top-txt">
          <h1 className="h1s">{title}</h1>
          {text && <p className="lead">{text}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
