"use client"

import { FormEvent, ReactNode, useState } from 'react'
import { useAdminToken } from '../hooks/useAdminToken'

export function AdminTokenGate ({ children }: { children: ReactNode }): JSX.Element {
  const [token, setToken] = useAdminToken()
  const [localToken, setLocalToken] = useState(token)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    if (localToken.trim().length === 0) {
      setError('Admin token is required')
      return
    }
    setToken(localToken.trim())
    setError('')
  }

  if (!token) {
    return (
      <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">Admin Access</h2>
        <p className="text-sm text-slate-400 mb-4">
          Enter the admin token to access import and generation tools.
        </p>

        <input
          type="password"
          value={localToken}
          className="w-full border border-slate-700 rounded bg-slate-950 px-3 py-2 text-sm"
          placeholder="Admin token"
          onChange={event => setLocalToken(event.target.value)}
        />

        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}

        <button
          type="submit"
          className="mt-4 w-full bg-blue-500 hover:bg-blue-600 transition text-white font-semibold px-4 py-2 rounded"
        >
          Unlock
        </button>
      </form>
    )
  }

  return <>{children}</>
}
