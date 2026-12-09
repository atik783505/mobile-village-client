import Link from "next/link";
import { Truck, Wrench, RefreshCw } from "lucide-react";

const promises = [
  { icon: Truck, title: "Cash on Delivery", text: "Order online and pay when your phone reaches you. Delivery charge: ৳60 inside Dhaka, ৳120 outside Dhaka." },
  { icon: Wrench, title: "Repair Booking", text: "Screen, battery, charging or software problem? Book a repair online and the shop will confirm with you." },
  { icon: RefreshCw, title: "Exchange Your Phone", text: "Trade in your old phone towards a new one. Online estimates are a rough range — the final price is confirmed after the shop checks your phone." },
];

export function TestimonialsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-green-600">Why Mobile Village</p>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">One Shop, Everything Mobile</h2>
        <p className="mt-2 text-sm text-slate-500">Real customer reviews appear on each product page — only from customers whose order was delivered.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {promises.map((p) => (
          <div key={p.title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <p.icon className="h-6 w-6 text-emerald-600 mb-3" />
            <h3 className="font-bold text-slate-900">{p.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <Link href="/allproduct" className="text-sm font-semibold text-emerald-600 hover:underline">Browse phones →</Link>
      </div>
    </section>
  );
}
