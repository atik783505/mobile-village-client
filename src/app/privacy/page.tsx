import Link from "next/link";
export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Privacy Policy</h1>
        <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
          <li>We collect your name, phone and shipping address only to deliver your order and contact you about it.</li>
          <li>Account information is used to show your orders, wishlist and reviews.</li>
          <li>We do not sell your personal information.</li>
          <li>For any privacy question, contact the shop directly.</li>
        </ul>
        <p className="pt-2"><Link href="/allproduct" className="text-sm font-semibold text-emerald-600 hover:underline">← Browse products</Link></p>
      </div>
    </div>
  );
}
