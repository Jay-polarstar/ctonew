import Link from 'next/link'

export function Navbar (): JSX.Element {
  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-400 hover:text-blue-300 transition">
          Exam Cram
        </Link>

        <div className="flex gap-4 items-center">
          <Link href="/admin/upload" className="text-slate-300 hover:text-white transition">
            Upload
          </Link>
          <Link href="/practice" className="text-slate-300 hover:text-white transition">
            Practice
          </Link>
          <Link href="/dashboard" className="text-slate-300 hover:text-white transition">
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  )
}
