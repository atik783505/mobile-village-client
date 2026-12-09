import Link from "next/link";
export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Terms of Service</h1>
        <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
          <li>Orders are Cash on Delivery only. Online payment is not available right now.</li>
          <li>Delivery charge is ৳60 inside Dhaka and ৳120 outside Dhaka, shown at checkout before you place the order.</li>
          <li>Pre-order items are confirmed by the shop when stock arrives.</li>
          <li>Trade-in estimates online are a rough range; the final price is confirmed after the shop checks your phone.</li>
          <li>Product prices and availability may change; the checkout total is the amount payable on delivery.</li>
        </ul>
        <p className="pt-2"><Link href="/allproduct" className="text-sm font-semibold text-emerald-600 hover:underline">← Browse products</Link></p>
      </div>
    </div>
  );
}
