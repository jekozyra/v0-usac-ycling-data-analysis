"use client"

import { useState, useEffect } from "react"

function getRelativeTime(dateString: string): string {
  const now = Date.now()
  const then = new Date(dateString).getTime()
  const diffMs = now - then

  if (diffMs < 0) return "just now"

  const seconds = Math.floor(diffMs / 1000)
  if (seconds < 10) return "just now"
  if (seconds < 60) return `${seconds}s ago`

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return new Date(dateString).toLocaleDateString()
}

export function useRelativeTime(dateString: string): string {
  const [relative, setRelative] = useState(() => getRelativeTime(dateString))

  useEffect(() => {
    const interval = setInterval(() => {
      setRelative(getRelativeTime(dateString))
    }, 30000) // update every 30s
    return () => clearInterval(interval)
  }, [dateString])

  return relative
}
