"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Trash2, MessageSquare, PanelLeftClose, PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ConversationSummary } from "@/lib/types"

interface ConversationSidebarProps {
  conversations: ConversationSummary[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  isOpen: boolean
  onToggle: () => void
}

function ConversationItem({
  conv,
  isActive,
  onSelect,
  onDelete,
}: {
  conv: ConversationSummary
  isActive: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}) {
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(conv.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const renameMutation = useMutation({
    mutationFn: async (title: string) => {
      const res = await fetch(`/api/conversations/${conv.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
      if (!res.ok) throw new Error("Failed to rename")
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] })
    },
  })

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = useCallback(() => {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== conv.title) {
      renameMutation.mutate(trimmed)
    }
    setIsEditing(false)
  }, [editValue, conv.title, renameMutation])

  const handleCancel = useCallback(() => {
    setEditValue(conv.title)
    setIsEditing(false)
  }, [conv.title])

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        handleSave()
      } else if (e.key === "Escape") {
        e.preventDefault()
        handleCancel()
      }
    },
    [handleSave, handleCancel]
  )

  return (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors cursor-pointer",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50"
      )}
      onClick={() => !isEditing && onSelect(conv.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (!isEditing && (e.key === "Enter" || e.key === " ")) onSelect(conv.id)
      }}
    >
      <MessageSquare className="size-4 shrink-0 text-muted-foreground" />

      {isEditing ? (
        <input
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 bg-transparent text-sm outline-none ring-1 ring-ring rounded px-1 py-0.5"
          spellCheck={false}
        />
      ) : (
        <span
          className="flex-1 truncate"
          onDoubleClick={handleDoubleClick}
          title="Double-click to rename"
        >
          {conv.title}
        </span>
      )}

      {!isEditing && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(conv.id)
          }}
          className="size-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete conversation: ${conv.title}`}
        >
          <Trash2 className="size-3" />
        </Button>
      )}
    </div>
  )
}

export function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  isOpen,
  onToggle,
}: ConversationSidebarProps) {
  return (
    <>
      {/* Mobile toggle - only visible on small screens */}
      {!isOpen && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="fixed left-3 top-3 z-50 md:hidden"
          aria-label="Open sidebar"
        >
          <PanelLeft className="size-4" />
        </Button>
      )}

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar: fixed on mobile, static flex child on desktop (always visible) */}
      <aside
        className={cn(
          "flex w-72 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground",
          // Mobile: fixed overlay, slides in/out
          "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:transition-transform max-md:duration-200",
          isOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sidebar-border px-4 py-3">
          <h2 className="text-sm font-semibold tracking-tight">USAC Results</h2>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onNew}
              aria-label="New conversation"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Plus className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onToggle}
              aria-label="Close sidebar"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:hidden"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          </div>
        </div>

        {/* Conversation list */}
        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-0.5 p-2">
            {conversations.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                No conversations yet
              </p>
            )}
            {conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={activeId === conv.id}
                onSelect={onSelect}
                onDelete={onDelete}
              />
            ))}
          </div>
        </ScrollArea>
      </aside>
    </>
  )
}
