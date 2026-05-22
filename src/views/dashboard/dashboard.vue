<template>
  <div class="dashboard">
    <!-- 顶部统计卡片 -->
    <el-row :gutter="20">
      <el-col v-for="item in statCards" :key="item.key" :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-body">
            <div class="stat-info">
              <p class="stat-title">{{ item.title }}</p>
              <p class="stat-value">{{ formatStatValue(item) }}</p>
              <p class="stat-trend" :class="item.trend >= 0 ? 'up' : 'down'">
                {{ item.trend >= 0 ? '↑' : '↓' }} {{ Math.abs(item.trend) }}% 较昨日
              </p>
            </div>
            <el-icon class="stat-icon" :style="{ color: item.color }">
              <component :is="item.icon" />
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="14">
        <el-card>
          <template #header>
            <span>近7天订单趋势</span>
          </template>
          <div ref="lineChartRef" class="chart-box" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card>
          <template #header>
            <span>用户角色分布</span>
          </template>
          <div ref="pieChartRef" class="chart-box" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'
import {
  statCards,
  orderTrend,
  roleDistribution,
  formatStatValue,
} from './dashboard.data'

const lineChartRef = ref<HTMLDivElement>()
const pieChartRef = ref<HTMLDivElement>()

let lineChart: ECharts | null = null
let pieChart: ECharts | null = null

function getLineChartOption(): EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const p = Array.isArray(params) ? params[0] : params
        return `${p.name}<br/>订单数：${p.value} 单`
      },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: orderTrend.map((item) => item.date),
    },
    yAxis: { type: 'value', name: '订单数' },
    series: [
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: orderTrend.map((item) => item.count),
        areaStyle: { color: 'rgba(64, 158, 255, 0.15)' },
        lineStyle: { color: '#409eff', width: 2 },
        itemStyle: { color: '#409eff' },
      },
    ],
  }
}

function getPieChartOption(): EChartsOption {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}：{c} 人 ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
    },
    series: [
      {
        name: '用户角色',
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{d}%' },
        data: roleDistribution.map((item) => ({
          name: item.role,
          value: item.count,
        })),
      },
    ],
  }
}

function initCharts() {
  if (lineChartRef.value) {
    lineChart = echarts.init(lineChartRef.value)
    lineChart.setOption(getLineChartOption())
  }
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption(getPieChartOption())
  }
}

function handleResize() {
  lineChart?.resize()
  pieChart?.resize()
}

function destroyCharts() {
  lineChart?.dispose()
  pieChart?.dispose()
  lineChart = null
  pieChart = null
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  destroyCharts()
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
}

.stat-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-title {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.stat-value {
  margin: 8px 0 4px;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-trend {
  margin: 0;
  font-size: 12px;
}

.stat-trend.up {
  color: #67c23a;
}

.stat-trend.down {
  color: #f56c6c;
}

.stat-icon {
  font-size: 48px;
  opacity: 0.85;
}

.chart-row {
  margin-top: 0;
}

.chart-box {
  width: 100%;
  height: 320px;
}
</style>
