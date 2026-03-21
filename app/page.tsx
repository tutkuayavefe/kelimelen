export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-white text-black">
      <div className="max-w-2xl px-6 text-center">
        <h1 className="mb-4 text-5xl font-bold">My First Web App</h1>
        <p className="mb-8 text-lg text-gray-600">
          Built with Next.js, TypeScript and Tailwind CSS.
        </p>
        <button className="rounded-xl bg-black px-6 py-3 text-white hover:opacity-90">
          Get Started
        </button>
      </div>
    </main>
  );
}