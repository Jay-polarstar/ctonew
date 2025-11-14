"use client"

import { useEffect, useState } from 'react'
import { getDueFlashcards, reviewFlashcard } from '../../lib/api'
import type { Flashcard } from '../../lib/api'

export default function PracticePage (): JSX.Element {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDue (): Promise<void> {
      setLoading(true)
      try {
        const result = await getDueFlashcards(undefined, 20)
        setFlashcards(result.flashcards)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    loadDue().catch(console.error)
  }, [])

  const handleGrade = async (grade: number): Promise<void> => {
    const card = flashcards[currentIndex]
    if (!card) return

    try {
      await reviewFlashcard(card.id, grade)
      if (currentIndex + 1 < flashcards.length) {
        setCurrentIndex(currentIndex + 1)
        setShowAnswer(false)
      } else {
        setFlashcards([])
        setCurrentIndex(0)
        setShowAnswer(false)
      }
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading flashcards...</div>
  }

  if (flashcards.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <h1 className="text-2xl font-bold mb-4">All caught up!</h1>
        <p className="text-slate-400">No flashcards due right now. Check back later.</p>
      </div>
    )
  }

  const current = flashcards[currentIndex]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Practice Session</h1>
        <div className="text-sm text-slate-400">
          {currentIndex + 1} / {flashcards.length}
        </div>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 min-h-[24rem] flex flex-col items-center justify-center text-center">
        <div className="text-lg mb-8">{current.front}</div>

        {showAnswer && (
          <div className="text-slate-300 mb-8 border-t border-slate-700 pt-6 mt-4">
            {current.back}
          </div>
        )}

        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            className="bg-blue-500 hover:bg-blue-600 transition text-white font-semibold px-6 py-3 rounded"
          >
            Show Answer
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => handleGrade(1)}
              className="bg-red-500 hover:bg-red-600 transition text-white font-medium px-4 py-2 rounded text-sm"
            >
              Again
            </button>
            <button
              onClick={() => handleGrade(2)}
              className="bg-orange-500 hover:bg-orange-600 transition text-white font-medium px-4 py-2 rounded text-sm"
            >
              Hard
            </button>
            <button
              onClick={() => handleGrade(3)}
              className="bg-yellow-500 hover:bg-yellow-600 transition text-white font-medium px-4 py-2 rounded text-sm"
            >
              Good
            </button>
            <button
              onClick={() => handleGrade(4)}
              className="bg-green-500 hover:bg-green-600 transition text-white font-medium px-4 py-2 rounded text-sm"
            >
              Easy
            </button>
          </div>
        )}
      </div>

      {current.topics && current.topics.length > 0 && (
        <div className="mt-4 text-sm text-slate-400 text-center">
          Topics: {current.topics.join(', ')}
        </div>
      )}
    </div>
  )
}
