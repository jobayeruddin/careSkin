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
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="panel panel-pad max-w-lg text-center">
        <p className="eyebrow">Unexpected error</p>
        <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em]">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          The page could not be rendered. Try again, or reload the workspace if
          the problem continues.
        </p>
        <button className="btn-primary mt-6" type="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
