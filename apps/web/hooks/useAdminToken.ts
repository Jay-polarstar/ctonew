"use client"

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'exam-cram-admin-token'

export function useAdminToken (): [string, (token: string) => void] {
  const [token, setToken] = useState('')

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      setToken(stored)
    }
  }, [])

  const update = (value: string): void => {
    setToken(value)
    window.localStorage.setItem(STORAGE_KEY, value)
  }

  return [token, update]
}
