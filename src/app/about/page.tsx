import Link from "next/link";
export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">About Mobile Village</h1>
        <p className="text-gray-600 leading-relaxed">Mobile Village is a single mobile phone shop — online and in-store. We sell smartphones and accessories, help you repair the phone you have, and let you exchange your old phone for a new one.</p>
        <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
          <li>Cash on Delivery — pay only when you receive your order.</li>
          <li>Delivery charge: ৳60 inside Dhaka, ৳120 outside Dhaka.</li>
          <li>Clear prices — the price you see at checkout is the price you pay.</li>
        </ul>
        <p className="text-sm text-gray-500">Shop address and phone number will be added here by the shop owner.</p>
        <p className="pt-2"><Link href="/allproduct" className="text-sm font-semibold text-emerald-600 hover:underline">← Browse products</Link></p>
      </div>
    </div>
  );
}
