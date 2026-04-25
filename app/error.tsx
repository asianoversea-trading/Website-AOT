"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-bold text-[var(--brand-primary)] md:text-5xl">
        Something went wrong!
      </h2>
      <p className="mt-6 text-lg text-slate-600">
        We apologize for the inconvenience. Our team has been notified.
      </p>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <button
          onClick={() => reset()}
          className="inline-flex min-w-[11rem] items-center justify-center rounded-md bg-[var(--brand-primary)] px-6 py-3 text-lg font-semibold text-white transition hover:opacity-90"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-[var(--brand-primary)] px-6 py-3 text-lg font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-primary)] hover:text-white"
        >
          Go back home
        </Link>
      </div>
    </div>
  );
}
