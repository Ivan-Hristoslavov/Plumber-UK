import Link from "next/link";

export default function NotFound() {
  return (
    <section className="full-deep on-deep">
      <div className="wrap">
        <div className="full-deep-in">
          <h1 className="h1s" style={{ color: "#fff" }}>
            We could not find that page
          </h1>
          <p className="lead">It may have moved. Try one of these instead.</p>
          <div className="btns">
            <Link href="/" className="btn btn-white">
              Go to home
            </Link>
            <Link href="/services" className="btn btn-ghost">
              See our services
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
