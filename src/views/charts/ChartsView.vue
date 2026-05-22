<template>
  <div class="charts-page">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>月度销售对比</span>
              <el-radio-group v-model="chartType" size="small" @change="updateBarChart">
                <el-radio-button value="bar">柱状图</el-radio-button>
                <el-radio-button value="line">折线图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="barChartRef" class="chart-box lg" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header><span>商品类目占比</span></template>
          <div ref="pieChartRef" class="chart-box" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header><span>用户增长趋势</span></template>
          <div ref="lineChartRef" class="chart-box" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header><span>区域销售热力</span></template>
          <div ref="mapChartRef" class="chart-box lg" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

const barChartRef = ref<HTMLDivElement>()
const pieChartRef = ref<HTMLDivElement>()
const lineChartRef = ref<HTMLDivElement>()
const mapChartRef = ref<HTMLDivElement>()

const chartType = ref<'bar' | 'line'>('bar')

let barChart: ECharts | null = null
let pieChart: ECharts | null = null
let lineChart: ECharts | null = null
let mapChart: ECharts | null = null

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const salesData = [3200, 4100, 3800, 5200, 6100, 5800, 7200, 6800, 7500, 8200, 9100, 10500]

function updateBarChart() {
  if (!barChart) return
  barChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: months },
    yAxis: { type: 'value' },
    series: [
      {
        name: '销售额',
        type: chartType.value,
        data: salesData,
        smooth: chartType.value === 'line',
        itemStyle: { color: '#409eff' },
      },
    ],
  })
}

function initCharts() {
  if (barChartRef.value) {
    barChart = echarts.init(barChartRef.value)
    updateBarChart()
  }
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left' },
      series: [
        {
          type: 'pie',
          radius: '60%',
          data: [
            { value: 335, name: '数码产品' },
            { value: 310, name: '服装鞋帽' },
            { value: 234, name: '家居用品' },
            { value: 135, name: '食品饮料' },
            { value: 1548, name: '其他' },
          ],
        },
      ],
    })
  }
  if (lineChartRef.value) {
    lineChart = echarts.init(lineChartRef.value)
    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
      yAxis: { type: 'value' },
      series: [
        { name: '新增用户', type: 'line', smooth: true, data: [120, 200, 150, 280, 320, 410], areaStyle: { opacity: 0.2 } },
        { name: '活跃用户', type: 'line', smooth: true, data: [220, 182, 291, 334, 390, 530] },
      ],
    })
  }
  if (mapChartRef.value) {
    mapChart = echarts.init(mapChartRef.value)
    mapChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['华东', '华南', '华北', '西南', '西北', '东北'] },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: [3200, 2800, 2400, 1800, 1200, 900],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 1, color: '#188df0' },
            ]),
          },
        },
      ],
    })
  }
}

function handleResize() {
  barChart?.resize()
  pieChart?.resize()
  lineChart?.resize()
  mapChart?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  barChart?.dispose()
  pieChart?.dispose()
  lineChart?.dispose()
  mapChart?.dispose()
})
</script>

<style scoped>
.charts-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chart-box {
  width: 100%;
  height: 320px;
}

.chart-box.lg {
  height: 380px;
}
</style>
