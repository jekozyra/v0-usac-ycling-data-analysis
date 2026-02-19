"use client"

import { useState, useMemo } from "react"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { QueryResults } from "@/lib/types"

interface ResultsTableProps {
  results: QueryResults
}

type SortDirection = "asc" | "desc" | null

export function ResultsTable({ results }: ResultsTableProps) {
  const [sortCol, setSortCol] = useState<number | null>(null)
  const [sortDir, setSortDir] = useState<SortDirection>(null)

  const sortedRows = useMemo(() => {
    if (sortCol === null || sortDir === null) return results.rows
    return [...results.rows].sort((a, b) => {
      const aVal = a[sortCol]
      const bVal = b[sortCol]
      if (aVal === null && bVal === null) return 0
      if (aVal === null) return 1
      if (bVal === null) return -1
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal
      }
      const aStr = String(aVal)
      const bStr = String(bVal)
      return sortDir === "asc"
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr)
    })
  }, [results.rows, sortCol, sortDir])

  const handleSort = (colIndex: number) => {
    if (sortCol === colIndex) {
      if (sortDir === "asc") setSortDir("desc")
      else if (sortDir === "desc") {
        setSortCol(null)
        setSortDir(null)
      }
    } else {
      setSortCol(colIndex)
      setSortDir("asc")
    }
  }

  return (
    <div className="max-h-80 overflow-auto rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {results.columns.map((col, i) => (
              <TableHead
                key={i}
                className="cursor-pointer select-none text-xs font-semibold uppercase tracking-wider"
                onClick={() => handleSort(i)}
              >
                <span className="flex items-center gap-1">
                  {col}
                  {sortCol === i ? (
                    sortDir === "asc" ? (
                      <ArrowUp className="size-3" />
                    ) : (
                      <ArrowDown className="size-3" />
                    )
                  ) : (
                    <ArrowUpDown className="size-3 text-muted-foreground/50" />
                  )}
                </span>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <TableCell
                  key={cellIndex}
                  className={cn(
                    "text-sm",
                    typeof cell === "number" && "font-mono tabular-nums text-right"
                  )}
                >
                  {cell === null ? (
                    <span className="text-muted-foreground/50">null</span>
                  ) : typeof cell === "number" ? (
                    cell.toLocaleString()
                  ) : (
                    String(cell)
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
