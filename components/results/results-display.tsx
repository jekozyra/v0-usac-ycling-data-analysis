"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ResultsTable } from "@/components/results/results-table"
import { ResultsChart } from "@/components/results/results-chart"
import { TableIcon, BarChart3 } from "lucide-react"
import type { QueryResults, VisualizationType } from "@/lib/types"

interface ResultsDisplayProps {
  results: QueryResults
  suggestedVisualization: VisualizationType
}

export function ResultsDisplay({
  results,
  suggestedVisualization,
}: ResultsDisplayProps) {
  const showChart = suggestedVisualization !== "table" && results.rows.length > 0

  if (!showChart) {
    return <ResultsTable results={results} />
  }

  return (
    <Tabs defaultValue={suggestedVisualization} className="w-full">
      <TabsList>
        <TabsTrigger value={suggestedVisualization}>
          <BarChart3 className="size-3.5" />
          Chart
        </TabsTrigger>
        <TabsTrigger value="table">
          <TableIcon className="size-3.5" />
          Table
        </TabsTrigger>
      </TabsList>
      <TabsContent value={suggestedVisualization}>
        <ResultsChart results={results} type={suggestedVisualization} />
      </TabsContent>
      <TabsContent value="table">
        <ResultsTable results={results} />
      </TabsContent>
    </Tabs>
  )
}
