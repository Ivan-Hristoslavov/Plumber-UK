"use client";

import Link from "next/link";
import { useState } from "react";

import { Tick } from "@/components/site/Icons";
import { PageTop } from "@/components/site/PageTop";
import {
  FOUNDING_HREF,
  FOUNDING_TERMS_VERSION,
  type FoundingPlan,
  type FoundingPlanId,
  findFoundingPlan,
  formatRate,
  shortPlanPrice,
} from "@/lib/founding";

type Status = "idle" | "submitting" | "done";

export default function FoundingJoinForm({ plans, initialPlan }: { plans: FoundingPlan[]; initialPlan: FoundingPlanId }) {
  const [plan, setPlan] = useState<FoundingPlanId>(initialPlan);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const selected = findFoundingPlan(plans, plan)!;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const form = new FormData(event.currentTarget);
    setStatus("submitting");
    setError(null);

    try {
      const response = await fetch("/api/founding/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          fullName: form.get("fullName"),
          email: form.get("email"),
          phone: form.get("phone"),
          address: form.get("address"),
          postcode: form.get("postcode"),
          acceptTerms: form.get("acceptTerms") === "on",
          marketingOptIn: form.get("marketingOptIn") === "on",
          termsVersion: FOUNDING_TERMS_VERSION,
          website: form.get("website"),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again or call us.");
        setStatus("idle");
        return;
      }

      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("We could not reach the server. Please check your connection and try again.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <section className="full-deep on-deep">
        <div className="wrap">
          <div className="full-deep-in">
            <h1 className="h1s" style={{ color: "#fff" }}>
              We have your application
            </h1>
            <p className="lead">Thank you for applying for the {selected.name} plan. We have not taken any payment.</p>
            <ul className="checks" style={{ margin: "24px 0 30px" }}>
              {["We call you to talk it through.", "Then we confirm your place, start date and payment method in writing."].map((line) => (
                <li key={line}>
                  <Tick />
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/" className="btn btn-white">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageTop title="Apply for membership" />
      <form onSubmit={handleSubmit} className="sec">
        <div className="wrap two" style={{ alignItems: "start" }}>
          <div>
            <fieldset style={{ display: "grid", gap: 10 }}>
              <legend className="h2 s" style={{ marginBottom: 16 }}>
                Your plan
              </legend>
              {plans.map((option) => (
                <label key={option.id} className="radio">
                  <input
                    type="radio"
                    name="plan"
                    value={option.id}
                    checked={plan === option.id}
                    disabled={option.comingSoon}
                    onChange={() => setPlan(option.id)}
                  />
                  <span>
                    <b>{option.name}</b>
                    <br />
                    {option.comingSoon ? "Not open yet" : `${formatRate(option.labourRate)}/hr labour`}
                  </span>
                  <span className="r">{shortPlanPrice(option.price)}/month</span>
                </label>
              ))}
            </fieldset>
            <p className="txt stone" style={{ marginTop: 14, padding: "16px 18px", borderRadius: 8 }}>
              We take no payment now. We call you, then confirm your place, start date and how payment works in writing. Materials and parking
              are charged separately, and you can cancel at any time.
            </p>
          </div>

          <div>
            <h2 className="h2 s" style={{ marginBottom: 16 }}>
              You and your home
            </h2>
            <div className="form-grid">
              <div className="w">
                <label className="label" htmlFor="fullName">
                  Full name
                </label>
                <input className="field" id="fullName" name="fullName" type="text" autoComplete="name" required minLength={2} maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input className="field" id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
              </div>
              <div>
                <label className="label" htmlFor="phone">
                  Phone
                </label>
                <input className="field" id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} />
              </div>
              <div>
                <label className="label" htmlFor="address">
                  Property address
                </label>
                <input className="field" id="address" name="address" type="text" autoComplete="street-address" required minLength={5} maxLength={300} />
              </div>
              <div>
                <label className="label" htmlFor="postcode">
                  Postcode
                </label>
                <input className="field" id="postcode" name="postcode" type="text" autoComplete="postal-code" required maxLength={12} />
              </div>
            </div>

            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 0, height: 0, overflow: "hidden" }}>
              <label htmlFor="website">Website</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div style={{ display: "grid", gap: 14, margin: "22px 0" }}>
              <label className="tick">
                <input type="checkbox" name="acceptTerms" required />
                <span>
                  I have read and accept the{" "}
                  <Link href={`${FOUNDING_HREF}/terms`} target="_blank" className="alink">
                    membership terms
                  </Link>
                </span>
              </label>
              <label className="tick">
                <input type="checkbox" name="marketingOptIn" />
                <span className="txt">Send me occasional news and offers by email (optional)</span>
              </label>
            </div>

            {error && (
              <p role="alert" className="errbox" style={{ marginBottom: 16 }}>
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-blue" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending…" : "Send application"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
