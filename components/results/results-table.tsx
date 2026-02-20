"use client"

import { useState, useMemo, useCallback } from "react"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { ArrowUpDown, ArrowUp, ArrowDown, Download } from "lucide-react"
import { cn } from "@/lib/utils"
import type { QueryResults } from "@/lib/types"

interface ResultsTableProps {
  results: QueryResults
}

type SortDirection = "asc" | "desc" | null

function resultsToTsv(results: QueryResults): string {
  const header = results.columns.join("\t")
  const rows = results.rows.map((row) =>
    row.map((cell) => (cell === null ? "" : String(cell))).join("\t")
  )
  return [header, ...rows].join("\n")
}

function resultsToCsv(results: QueryResults): string {
  const escapeCsv = (value: string) => {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`
    }
    return value
  }
  const header = results.columns.map(escapeCsv).join(",")
  const rows = results.rows.map((row) =>
    row.map((cell) => escapeCsv(cell === null ? "" : String(cell))).join(",")
  )
  return [header, ...rows].join("\n")
}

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

  const tsvData = useMemo(() => resultsToTsv(results), [results])

  const handleDownloadCsv = useCallback(() => {
    const csv = resultsToCsv(results)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "query-results.csv"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [results])

  return (
    <div className="flex flex-col gap-2">
      {/* Action bar */}
      <div className="flex items-center justify-end gap-1">
        <CopyButton value={tsvData} label="Copy" />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownloadCsv}
          className="gap-1.5 text-xs text-muted-foreground"
        >
          <Download className="size-3" />
          <span>CSV</span>
        </Button>
      </div>

      {/* Table */}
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
    </div>
  )
}
