import { getProgressSummary, getWeakTopics } from '../../lib/api'
import type { ProgressSummary, WeakTopic } from '../../lib/api'

async function loadData (): Promise<{ summary: ProgressSummary, weak: WeakTopic[] }> {
  const [summary, weak] = await Promise.all([
    getProgressSummary(),
    getWeakTopics()
  ])

  return { summary, weak: weak.weakTopics }
}

export default async function DashboardPage (): Promise<JSX.Element> {
  const { summary, weak } = await loadData()

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
          <h2 className="text-sm uppercase text-slate-400 mb-2">Due Flashcards</h2>
          <div className="text-3xl font-semibold">{summary.dueCount}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 md:col-span-2">
          <h2 className="text-sm uppercase text-slate-400 mb-2">Last 7 Days</h2>
          <div className="flex items-end gap-2 h-40">
            {summary.lastSevenDays.map(day => (
              <div key={day.date} className="flex-1 flex flex-col items-center">
                <div className="text-sm text-slate-300 mb-1">{day.count}</div>
                <div className="w-full bg-blue-500/60 rounded-t" style={{ height: `${day.count * 12}px` }}></div>
                <span className="text-xs text-slate-500 mt-2">{new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Weak Topics</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {weak.map(topic => (
            <div key={topic.name} className="border border-slate-700 rounded-lg p-4">
              <div className="text-sm font-medium mb-2">{topic.name}</div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Accuracy: {topic.accuracy}%</span>
                <span>Lapses: {topic.lapses}</span>
                <span>Reviews: {topic.totalReviews}</span>
              </div>
            </div>
          ))}
          {weak.length === 0 && <p className="text-sm text-slate-500">No weak topics yet.</p>}
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Topic Accuracy</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {summary.topics.map(topic => (
            <div key={topic.name} className="border border-slate-700 rounded-lg p-4">
              <div className="text-sm font-medium mb-2">{topic.name}</div>
              <div className="text-xs text-slate-400">Due: {topic.due}</div>
              <div className="text-xs text-slate-400">Accuracy: {topic.accuracy}%</div>
            </div>
          ))}
          {summary.topics.length === 0 && <p className="text-sm text-slate-500">No topic data yet.</p>}
        </div>
      </section>
    </div>
  )
}
