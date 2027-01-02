"use client";

import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || 'G-QPF9F5SRFG';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || 'y1fa7es4u6';

// Google Ads Conversion ID from environment variables
const GOOGLE_ADS_CONVERSION_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID;

// Check if cookies are accepted
function hasCookieConsent(): boolean {
  if (typeof window === "undefined") return false;
  const consent = localStorage.getItem("cookieConsent");
  return consent === "accepted";
}

/**
 * Every analytics script on the site, loaded only after the visitor accepts
 * cookies: Google Analytics, Tag Manager and Microsoft Clarity.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const [hasConsent, setHasConsent] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Check consent on mount
    setHasConsent(hasCookieConsent());

    // Listen for storage changes (when user accepts/rejects)
    const handleStorageChange = () => {
      setHasConsent(hasCookieConsent());
    };

    // Listen for custom event from CookieConsent
    const handleConsentChange = () => {
      setHasConsent(hasCookieConsent());
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cookieConsentChanged", handleConsentChange);
    
    // Also check periodically in case consent was set in same window
    const interval = setInterval(() => {
      const currentConsent = hasCookieConsent();
      if (currentConsent !== hasConsent) {
        setHasConsent(currentConsent);
      }
    }, 500);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cookieConsentChanged", handleConsentChange);
      clearInterval(interval);
    };
  }, [hasConsent]);

  useEffect(() => {
    if (hasConsent && isMounted && GA_MEASUREMENT_ID) {
      // Track page view when pathname changes
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("config", GA_MEASUREMENT_ID, {
          page_path: pathname,
        });
      }
    }
  }, [pathname, hasConsent, isMounted]);

  // Don't render until mounted to avoid hydration issues
  if (!isMounted || !GA_MEASUREMENT_ID || !hasConsent) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            page_title: document.title,
            page_location: window.location.href,
            anonymize_ip: true,
            cookie_flags: 'SameSite=None;Secure'
          });
        `}
      </Script>
      {CLARITY_PROJECT_ID && (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
          `}
        </Script>
      )}
      {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
    </>
  );
}

// Utility function to track custom events
export function trackEvent(eventName: string, parameters?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.gtag && hasCookieConsent()) {
    window.gtag("event", eventName, parameters);
  }
}

// Utility function to track form submissions
export function trackFormSubmission(formName: string, success: boolean) {
  trackEvent("form_submit", {
    form_name: formName,
    success: success,
    event_category: "engagement",
    event_label: formName
  });
}

// Utility function to track button clicks
export function trackButtonClick(buttonName: string, location?: string) {
  trackEvent("button_click", {
    button_name: buttonName,
    location: location || "unknown",
    event_category: "engagement",
    event_label: buttonName
  });
}

// Utility function to track scroll depth
export function trackScrollDepth(depth: number) {
  trackEvent("scroll_depth", {
    depth: depth,
    event_category: "engagement",
    event_label: `${depth}%`
  });
}

// Utility function to track phone calls (CRITICAL for conversion tracking)
export function trackPhoneCall(location: string) {
  trackEvent("phone_call", {
    event_category: "conversion",
    event_label: location,
    value: 1
  });
  
  // Also track as Google Ads conversion
  if (typeof window !== 'undefined' && window.gtag && GOOGLE_ADS_CONVERSION_ID) {
    window.gtag('event', 'conversion', {
      'send_to': GOOGLE_ADS_CONVERSION_ID,
      'value': 1.0,
      'currency': 'GBP'
    });
  }
}

// Declare gtag on window object
declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js",
      targetId: string,
      config?: Record<string, unknown>
    ) => void;
  }
}