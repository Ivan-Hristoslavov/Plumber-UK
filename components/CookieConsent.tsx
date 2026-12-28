"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Check if user has already made a choice
    const cookieConsent = localStorage.getItem("cookieConsent");
    if (!cookieConsent) {
      // Show banner after a short delay for better UX
      setTimeout(() => {
        setShowBanner(true);
      }, 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    localStorage.setItem("cookieConsentDate", new Date().toISOString());
    setShowBanner(false);
    // Trigger custom event so GoogleAnalytics can react
    window.dispatchEvent(new CustomEvent("cookieConsentChanged"));
    // Reload to ensure scripts load properly
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  const handleReject = () => {
    localStorage.setItem("cookieConsent", "rejected");
    localStorage.setItem("cookieConsentDate", new Date().toISOString());
    setShowBanner(false);
    // Trigger custom event
    window.dispatchEvent(new CustomEvent("cookieConsentChanged"));
    // Reload to ensure scripts don't load
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  // Don't render until mounted to avoid hydration issues
  if (!isMounted || !showBanner) {
    return null;
  }

  return (
    <div data-cookie-banner className="cookie" role="region" aria-label="Cookies">
      <div className="wrap cookie-in">
        <div style={{ maxWidth: 640 }}>
          <h2 className="h3">Cookies on this site</h2>
          <p className="txt" style={{ marginTop: 4, lineHeight: 1.5 }}>
            We use analytics cookies to see how the site is used, only if you agree.{" "}
            <Link href="/cookies" className="alink">
              Cookie Policy
            </Link>
          </p>
        </div>
        <div className="btns">
          <button type="button" onClick={handleReject} className="btn btn-line">
            Reject
          </button>
          <button type="button" onClick={handleAccept} className="btn btn-line">
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
