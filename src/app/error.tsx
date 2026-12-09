"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-extrabold text-gray-900">Something went wrong</h1>
      <p className="mt-2 text-sm text-gray-500">Please try again. If it keeps happening, contact the shop.</p>
      <button onClick={reset} className="mt-6 px-6 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700">Try Again</button>
    </div>
  );
}
