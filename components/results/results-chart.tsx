"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { QueryResults, VisualizationType } from "@/lib/types"

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
]

interface ResultsChartProps {
  results: QueryResults
  type: VisualizationType
}

export function ResultsChart({ results, type }: ResultsChartProps) {
  const { data, labelKey, numericKeys, chartConfig } = useMemo(() => {
    const cols = results.columns
    // First non-numeric column is label, rest numeric columns are data series
    let labelIdx = 0
    const numericIdxs: number[] = []

    // Detect numeric columns from first row
    if (results.rows.length > 0) {
      cols.forEach((_, i) => {
        const firstVal = results.rows[0][i]
        if (typeof firstVal === "number") {
          numericIdxs.push(i)
        }
      })
      // Label is first non-numeric column
      const nonNumericIdx = cols.findIndex((_, i) => !numericIdxs.includes(i))
      if (nonNumericIdx >= 0) labelIdx = nonNumericIdx
    }

    if (numericIdxs.length === 0) {
      // Fallback: second column is numeric
      numericIdxs.push(1)
    }

    const labelKey = cols[labelIdx] ?? "label"
    const numericKeys = numericIdxs.map((i) => cols[i] ?? `col${i}`)

    const data = results.rows.map((row) => {
      const entry: Record<string, string | number | null> = {
        [labelKey]: row[labelIdx],
      }
      numericIdxs.forEach((idx) => {
        entry[cols[idx]] = row[idx]
      })
      return entry
    })

    const config: ChartConfig = {}
    numericKeys.forEach((key, i) => {
      config[key] = {
        label: key,
        color: CHART_COLORS[i % CHART_COLORS.length],
      }
    })

    return { data, labelKey, numericKeys, chartConfig: config }
  }, [results])

  if (type === "bar") {
    return (
      <ChartContainer config={chartConfig} className="h-64 w-full">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={labelKey} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          {numericKeys.map((key, i) => (
            <Bar
              key={key}
              dataKey={key}
              fill={CHART_COLORS[i % CHART_COLORS.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ChartContainer>
    )
  }

  if (type === "line") {
    return (
      <ChartContainer config={chartConfig} className="h-64 w-full">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={labelKey} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          {numericKeys.map((key, i) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          ))}
        </LineChart>
      </ChartContainer>
    )
  }

  if (type === "pie") {
    return (
      <ChartContainer config={chartConfig} className="h-64 w-full">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent />} />
          <Pie
            data={data}
            dataKey={numericKeys[0]}
            nameKey={labelKey}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={2}
            label={({ name }) => name}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
    )
  }

  return null
}
