<template>
  <div class="orders-page">
    <el-card>
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索订单号 / 用户"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 130px">
          <el-option label="待付款" value="pending" />
          <el-option label="已付款" value="paid" />
          <el-option label="已发货" value="shipped" />
          <el-option label="已完成" value="done" />
          <el-option label="已取消" value="cancelled" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Download" @click="handleExport">导出</el-button>
      </div>

      <el-table :data="filteredList" stripe>
        <el-table-column prop="id" label="订单号" width="160" />
        <el-table-column prop="user" label="用户" />
        <el-table-column prop="product" label="商品" show-overflow-tooltip />
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="{ row }">¥{{ row.amount.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatus(row.status).type" size="small">
              {{ getStatus(row.status).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 'paid'"
              link
              type="success"
              @click="handleShip(row)"
            >
              发货
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        class="pagination"
      />
    </el-card>

    <el-drawer v-model="drawerVisible" title="订单详情" size="400px">
      <el-descriptions v-if="currentOrder" :column="1" border>
        <el-descriptions-item label="订单号">{{ currentOrder.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentOrder.user }}</el-descriptions-item>
        <el-descriptions-item label="商品">{{ currentOrder.product }}</el-descriptions-item>
        <el-descriptions-item label="金额">¥{{ currentOrder.amount.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatus(currentOrder.status).type" size="small">
            {{ getStatus(currentOrder.status).label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ currentOrder.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ currentOrder.address }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

type OrderStatus = 'pending' | 'paid' | 'shipped' | 'done' | 'cancelled'

interface OrderRow {
  id: string
  user: string
  product: string
  amount: number
  status: OrderStatus
  createdAt: string
  address: string
}

const statusMap: Record<OrderStatus, { label: string; type: 'success' | 'warning' | 'danger' | 'info' | undefined }> = {
  pending: { label: '待付款', type: 'warning' },
  paid: { label: '已付款', type: 'success' },
  shipped: { label: '已发货', type: 'info' },
  done: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'danger' },
}

const keyword = ref('')
const statusFilter = ref('')
const dateRange = ref<[string, string] | null>(null)
const page = ref(1)
const pageSize = ref(10)
const drawerVisible = ref(false)
const currentOrder = ref<OrderRow | null>(null)

const list = ref<OrderRow[]>([
  { id: 'ORD20240522001', user: '张三', product: 'MacBook Pro 14', amount: 14999, status: 'paid', createdAt: '2024-05-22 10:32', address: '北京市朝阳区xxx' },
  { id: 'ORD20240522002', user: '李四', product: 'AirPods Pro', amount: 1899, status: 'pending', createdAt: '2024-05-22 10:18', address: '上海市浦东新区xxx' },
  { id: 'ORD20240521003', user: '王五', product: 'iPad Air', amount: 4799, status: 'shipped', createdAt: '2024-05-21 16:45', address: '广州市天河区xxx' },
  { id: 'ORD20240520004', user: '赵六', product: 'Apple Watch', amount: 2999, status: 'done', createdAt: '2024-05-20 09:30', address: '深圳市南山区xxx' },
  { id: 'ORD20240519005', user: '钱七', product: 'iPhone 15', amount: 5999, status: 'cancelled', createdAt: '2024-05-19 14:20', address: '杭州市西湖区xxx' },
])

const filteredList = computed(() => {
  let result = list.value
  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    result = result.filter(
      (o) => o.id.toLowerCase().includes(kw) || o.user.toLowerCase().includes(kw),
    )
  }
  if (statusFilter.value) {
    result = result.filter((o) => o.status === statusFilter.value)
  }
  return result
})

const total = computed(() => filteredList.value.length)

function getStatus(status: OrderStatus) {
  return statusMap[status]
}

function handleSearch() {
  page.value = 1
}

function handleExport() {
  ElMessage.success('导出成功（演示）')
}

function handleDetail(row: OrderRow) {
  currentOrder.value = row
  drawerVisible.value = true
}

function handleShip(row: OrderRow) {
  row.status = 'shipped'
  ElMessage.success('发货成功')
}
</script>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
