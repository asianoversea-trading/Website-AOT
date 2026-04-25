import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <h1 className="font-[family-name:var(--font-montserrat)] text-6xl font-black text-[var(--brand-primary)] md:text-8xl">
        404
      </h1>
      <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-2xl font-bold text-slate-800 md:text-4xl">
        Page Not Found
      </h2>
      <p className="mt-6 text-lg text-slate-600">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex min-w-[11rem] items-center justify-center rounded-md bg-[var(--brand-primary)] px-8 py-4 text-lg font-semibold text-white transition hover:opacity-90"
      >
        Go back home
      </Link>
    </div>
  );
}
