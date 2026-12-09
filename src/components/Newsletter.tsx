import Link from "next/link";

export function NewsletterSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-center sm:px-14">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-green-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-green-600/10 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-400">Flash Sale</p>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">Check Today&apos;s Deals</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
            Discounted phones appear in the flash sale on the home page while their sale is running. No sign-up needed to browse.
          </p>
          <Link href="/allproduct" className="mt-8 inline-block rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-500">
            Shop Phones
          </Link>
        </div>
      </div>
    </section>
  );
}
