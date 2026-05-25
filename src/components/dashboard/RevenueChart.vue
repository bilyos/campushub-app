<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'

const props = defineProps<{
  series?: number[]
  categories?: string[]
}>()

const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']

const chartSeries = computed(() => [
  {
    name: 'Revenus (XOF)',
    data: props.series || [12, 19, 15, 25, 32, 28, 35, 42, 38, 45, 52, 48],
  },
])

const options = computed(() => ({
  chart: {
    type: 'area',
    toolbar: { show: false },
    fontFamily: 'inherit',
    sparkline: { enabled: false },
    foreColor: 'hsl(var(--muted-foreground))',
  },
  colors: ['hsl(var(--primary))'],
  dataLabels: { enabled: false },
  stroke: { curve: 'smooth', width: 2.5 },
  fill: {
    type: 'gradient',
    gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05, stops: [0, 90, 100] },
  },
  grid: {
    borderColor: 'hsl(var(--border))',
    strokeDashArray: 4,
    padding: { left: 8, right: 8 },
  },
  xaxis: {
    categories: props.categories || months,
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { fontSize: '12px' } },
  },
  yaxis: {
    labels: {
      formatter: (v: number) => `${v}M`,
      style: { fontSize: '12px' },
    },
  },
  tooltip: {
    theme: 'dark',
    y: { formatter: (v: number) => `${v} M XOF` },
  },
}))
</script>

<template>
  <VueApexCharts type="area" :series="chartSeries" :options="options" height="320" />
</template>
