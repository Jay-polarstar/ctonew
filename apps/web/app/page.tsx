import Link from 'next/link'

export default function HomePage (): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h1 className="text-5xl font-bold mb-4">
        Exam Cram MVP
      </h1>
      <p className="text-xl text-slate-300 mb-8 text-center max-w-2xl">
        Turn uploaded study materials into key points and flashcards.
        Focus on weak chapters with spaced repetition.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 w-full max-w-3xl">
        <Link
          href="/admin/upload"
          className="p-6 border border-slate-700 rounded-lg hover:border-blue-500 transition-all"
        >
          <h3 className="text-2xl font-semibold mb-2">Upload</h3>
          <p className="text-slate-400">Import documents and generate materials</p>
        </Link>

        <Link
          href="/practice"
          className="p-6 border border-slate-700 rounded-lg hover:border-blue-500 transition-all"
        >
          <h3 className="text-2xl font-semibold mb-2">Practice</h3>
          <p className="text-slate-400">Study due flashcards and track progress</p>
        </Link>

        <Link
          href="/dashboard"
          className="p-6 border border-slate-700 rounded-lg hover:border-blue-500 transition-all"
        >
          <h3 className="text-2xl font-semibold mb-2">Dashboard</h3>
          <p className="text-slate-400">View weak topics and study stats</p>
        </Link>
      </div>
    </div>
  )
}
