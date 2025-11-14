"use client"

import { useEffect, useState } from 'react'
import { AdminTokenGate } from '../../../components/AdminTokenGate'
import { useAdminToken } from '../../../hooks/useAdminToken'
import { listDocuments, getWeakTopics, generateKeypoints, generateFlashcards } from '../../../lib/api'
import type { Document, WeakTopic, KeyPoint, Flashcard } from '../../../lib/api'

export default function GeneratePage (): JSX.Element {
  return (
    <AdminTokenGate>
      <GenerateInner />
    </AdminTokenGate>
  )
}

function GenerateInner (): JSX.Element {
  const [token] = useAdminToken()
  const [documents, setDocuments] = useState<Document[]>([])
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([])
  const [selectedDocument, setSelectedDocument] = useState('')
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [keypoints, setKeypoints] = useState<KeyPoint[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData (): Promise<void> {
      try {
        const [docRes, weakRes] = await Promise.all([
          listDocuments(token),
          getWeakTopics()
        ])
        setDocuments(docRes.documents)
        setWeakTopics(weakRes.weakTopics)
      } catch (err) {
        setError((err as Error).message)
      }
    }

    loadData().catch(console.error)
  }, [token])

  const toggleTopic = (topic: string): void => {
    setSelectedTopics(prev => {
      if (prev.includes(topic)) {
        return prev.filter(t => t !== topic)
      }
      return [...prev, topic]
    })
  }

  const handleGenerateKeypoints = async (): Promise<void> => {
    if (!selectedDocument) {
      setError('Select a document first')
      return
    }

    setLoading(true)
    setError('')
    setFlashcards([])

    try {
      const response = await generateKeypoints(selectedDocument, selectedTopics, 10, token)
      setKeypoints(response.keyPoints)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateFlashcards = async (style: 'qna' | 'cloze'): Promise<void> => {
    if (!selectedDocument) {
      setError('Select a document first')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await generateFlashcards(selectedDocument, selectedTopics, style, token)
      setFlashcards(response.flashcards)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Generate Study Materials</h1>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="md:col-span-1 bg-slate-900 border border-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-3">Documents</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
            {documents.map(doc => (
              <button
                key={doc.id}
                onClick={() => setSelectedDocument(doc.id)}
                className={`w-full text-left px-3 py-2 rounded border ${selectedDocument === doc.id ? 'border-blue-500 bg-blue-500/10' : 'border-slate-800 hover:border-slate-600'}`}
              >
                <div className="text-sm font-medium">{doc.filename}</div>
                <div className="text-xs text-slate-400">
                  {doc.status} · {new Date(doc.uploadedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
            {documents.length === 0 && <p className="text-xs text-slate-500">Upload a document to get started.</p>}
          </div>
        </div>

        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-3">Weak Topics</h2>
          <div className="flex flex-wrap gap-2">
            {weakTopics.map(topic => (
              <button
                key={topic.name}
                onClick={() => toggleTopic(topic.name)}
                className={`px-3 py-1 rounded-full text-sm border ${selectedTopics.includes(topic.name) ? 'border-blue-500 bg-blue-500/10 text-blue-200' : 'border-slate-800 hover:border-slate-600 text-slate-300'}`}
              >
                {topic.name} · {topic.accuracy}%
              </button>
            ))}
            {weakTopics.length === 0 && <p className="text-xs text-slate-500">No weak topics yet. Start practicing to surface weaknesses.</p>}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleGenerateKeypoints}
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded"
        >
          {loading ? 'Generating...' : 'Generate Key Points'}
        </button>
        <button
          onClick={() => handleGenerateFlashcards('qna')}
          disabled={loading}
          className="bg-green-500 hover:bg-green-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded"
        >
          Generate Q&A Cards
        </button>
        <button
          onClick={() => handleGenerateFlashcards('cloze')}
          disabled={loading}
          className="bg-green-500 hover:bg-green-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded"
        >
          Generate Cloze Cards
        </button>
      </div>

      {keypoints.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold mb-3">Key Points ({keypoints.length})</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
            {keypoints.map((kp, idx) => (
              <div key={kp.id} className="border border-slate-800 rounded px-3 py-2 text-sm">
                <div className="font-medium mb-1">{idx + 1}. {kp.content}</div>
                {kp.topics.length > 0 && <div className="text-xs text-slate-400">Topics: {kp.topics.join(', ')}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {flashcards.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Flashcards ({flashcards.length})</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {flashcards.map(card => (
              <div key={card.id} className="border border-slate-800 rounded px-3 py-4 text-sm">
                <div className="text-xs uppercase text-slate-500 mb-2">{card.style.toUpperCase()}</div>
                <div className="font-medium mb-2">{card.front}</div>
                <div className="text-slate-300">{card.back}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
