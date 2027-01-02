"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    /* eslint-disable no-console */
    console.error(error);
  }, [error]);

  return (
    <div className="top">
      <div className="wrap">
        <h1 className="h1">Something went wrong</h1>
        <p className="lead">Please try again. If it keeps happening, call us.</p>
        <div className="btns">
          <button type="button" className="btn solid" onClick={() => reset()}>
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
