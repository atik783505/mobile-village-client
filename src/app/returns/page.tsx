import Link from "next/link";
export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Return Policy</h1>
        <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
          <li>Check your phone at delivery. If it is damaged or the wrong item, tell the delivery person and contact the shop the same day.</li>
          <li>Warranty, where applicable, follows the brand/shop warranty terms given with the product.</li>
          <li>Change-of-mind returns are accepted only if the shop agrees and the product is unused with all accessories and packaging.</li>
        </ul>
        <p className="pt-2"><Link href="/allproduct" className="text-sm font-semibold text-emerald-600 hover:underline">← Browse products</Link></p>
      </div>
    </div>
  );
}
