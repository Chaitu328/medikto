import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FBFBF9] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-200 text-[#006591] flex items-center justify-center mb-6">
        <SearchX className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 className="text-4xl font-extrabold text-[#0F172A] mb-2">404 — Page Not Found</h1>
      <p className="text-[#475569] mb-8 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#006591] text-white font-semibold text-sm hover:bg-[#004E70] transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
