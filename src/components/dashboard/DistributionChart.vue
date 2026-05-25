<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'

const props = defineProps<{
  series: number[]
  labels: string[]
}>()

const options = computed(() => ({
  chart: { type: 'donut', fontFamily: 'inherit' },
  labels: props.labels,
  colors: ['#10b981', '#0ea5e9', '#a855f7', '#f59e0b', '#f43f5e'],
  legend: {
    position: 'bottom',
    labels: { colors: 'hsl(var(--muted-foreground))' },
    markers: { width: 8, height: 8, radius: 8 },
  },
  dataLabels: { enabled: false },
  stroke: { width: 0 },
  plotOptions: {
    pie: {
      donut: {
        size: '72%',
        labels: {
          show: true,
          name: { fontSize: '12px', color: 'hsl(var(--muted-foreground))' },
          value: { fontSize: '24px', fontWeight: 700, color: 'hsl(var(--foreground))' },
          total: {
            show: true,
            label: 'Total',
            formatter: (w: { globals: { seriesTotals: number[] } }) =>
              w.globals.seriesTotals.reduce((a, b) => a + b, 0).toString(),
          },
        },
      },
    },
  },
}))
</script>

<template>
  <VueApexCharts type="donut" :series="series" :options="options" height="280" />
</template>
