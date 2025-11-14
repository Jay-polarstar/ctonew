"use client"

import { FormEvent, useState } from 'react'
import { AdminTokenGate } from '../../../components/AdminTokenGate'
import { useAdminToken } from '../../../hooks/useAdminToken'
import { uploadDocument, generateKeypoints, generateFlashcards, listTopics } from '../../../lib/api'
import type { KeyPoint, Flashcard, Topic } from '../../../lib/api'

export default function UploadPage (): JSX.Element {
  return (
    <AdminTokenGate>
      <UploadPageInner />
    </AdminTokenGate>
  )
}

function UploadPageInner (): JSX.Element {
  const [token] = useAdminToken()
  const [file, setFile] = useState<File | null>(null)
  const [topicsInput, setTopicsInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [documentId, setDocumentId] = useState('')
  const [keyPoints, setKeyPoints] = useState<KeyPoint[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleUpload = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')

    try {
      const topics = topicsInput.split(',').map(t => t.trim()).filter(Boolean)
      const result = await uploadDocument(file, topics, token)
      setDocumentId(result.id)
      setSuccess(`Document "${result.filename}" uploaded successfully!`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const handleGenerateKeypoints = async (): Promise<void> => {
    if (!documentId) return

    setError('')
    setSuccess('')
    setUploading(true)

    try {
      const topics = topicsInput.split(',').map(t => t.trim()).filter(Boolean)
      const result = await generateKeypoints(documentId, topics, 10, token)
      setKeyPoints(result.keyPoints)
      setSuccess(`Generated ${result.keyPoints.length} key points`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const handleGenerateFlashcards = async (style: 'qna' | 'cloze'): Promise<void> => {
    if (!documentId) return

    setError('')
    setSuccess('')
    setUploading(true)

    try {
      const topics = topicsInput.split(',').map(t => t.trim()).filter(Boolean)
      const result = await generateFlashcards(documentId, topics, style, token)
      setFlashcards(result.flashcards)
      setSuccess(`Generated ${result.flashcards.length} flashcards`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Upload & Generate</h1>

      <form onSubmit={handleUpload} className="bg-slate-900 border border-slate-800 rounded-lg p-6 mb-6">
        <label className="block text-sm font-medium mb-2">Select PDF or TXT file</label>
        <input
          type="file"
          accept=".pdf,.txt"
          onChange={event => setFile(event.target.files?.[0] ?? null)}
          className="w-full border border-slate-700 rounded bg-slate-950 px-3 py-2 text-sm mb-4"
        />

        <label className="block text-sm font-medium mb-2">Topics (comma-separated, optional)</label>
        <input
          type="text"
          placeholder="e.g. Biology, Chemistry"
          value={topicsInput}
          onChange={event => setTopicsInput(event.target.value)}
          className="w-full border border-slate-700 rounded bg-slate-950 px-3 py-2 text-sm mb-4"
        />

        {error && <p className="text-sm text-red-400 mb-4">{error}</p>}
        {success && <p className="text-sm text-green-400 mb-4">{success}</p>}

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded"
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>

      {documentId && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Document ID: {documentId.slice(0, 8)}...</h2>

          <button
            onClick={handleGenerateKeypoints}
            disabled={uploading}
            className="bg-purple-500 hover:bg-purple-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded mr-2 mb-2"
          >
            Generate Key Points
          </button>

          <button
            onClick={() => handleGenerateFlashcards('qna')}
            disabled={uploading}
            className="bg-green-500 hover:bg-green-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded mr-2 mb-2"
          >
            Generate Q&A Cards
          </button>

          <button
            onClick={() => handleGenerateFlashcards('cloze')}
            disabled={uploading}
            className="bg-green-500 hover:bg-green-600 disabled:bg-slate-700 transition text-white font-semibold px-4 py-2 rounded mb-2"
          >
            Generate Cloze Cards
          </button>
        </div>
      )}

      {keyPoints.length > 0 && (
        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Key Points ({keyPoints.length})</h3>
          <div className="space-y-2">
            {keyPoints.map((kp, idx) => (
              <div key={kp.id} className="text-sm border-l-2 border-purple-500 pl-3 py-1">
                {idx + 1}. {kp.content}
                {kp.topics.length > 0 && (
                  <span className="ml-2 text-xs text-slate-400">
                    [{kp.topics.join(', ')}]
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {flashcards.length > 0 && (
        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Flashcards ({flashcards.length})</h3>
          <div className="space-y-4">
            {flashcards.map((fc, idx) => (
              <div key={fc.id} className="border border-slate-700 rounded p-3">
                <div className="text-sm font-medium mb-1">Card {idx + 1}</div>
                <div className="text-sm mb-2"><strong>Q:</strong> {fc.front}</div>
                <div className="text-sm text-slate-300"><strong>A:</strong> {fc.back}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
