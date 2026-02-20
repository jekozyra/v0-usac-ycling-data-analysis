"use client"

import { useEffect } from "react"

interface KeyboardShortcutOptions {
  onNewConversation: () => void
  chatInputRef: React.RefObject<HTMLTextAreaElement | null>
}

export function useKeyboardShortcuts({
  onNewConversation,
  chatInputRef,
}: KeyboardShortcutOptions) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      const isInInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable

      // Cmd/Ctrl+N: New conversation
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault()
        onNewConversation()
        return
      }

      // /: Focus chat input (when not already in an input)
      if (e.key === "/" && !isInInput) {
        e.preventDefault()
        chatInputRef.current?.focus()
        return
      }

      // Escape: Blur the chat input
      if (e.key === "Escape" && isInInput) {
        ;(target as HTMLElement).blur()
        return
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onNewConversation, chatInputRef])
}
