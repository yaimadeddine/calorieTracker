'use client'

import { WeightLineChart } from './weight-line-chart'

interface WeightEntry {
  weight: number
  date: Date
}

export function WeightChartWrapper({ data }: { data: WeightEntry[] }) {
  return <WeightLineChart data={data} height={130} interactive={false} />
}
