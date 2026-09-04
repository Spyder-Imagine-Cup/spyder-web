import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900">
      <h1 className="text-4xl font-bold mb-4 font-[family-name:var(--font-almendra)]">Welcome to Spyder Platform</h1>
      <p className="text-xl mb-8">This is the dashboard home.</p>
      <Link href="/" className="text-blue-600 hover:underline">
        &larr; Back to Landing
      </Link>
    </div>
  );
}
