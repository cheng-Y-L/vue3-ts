import { request } from '@/utils/request'

export interface DemoItem {
  id: number
  name: string
}

export function fetchDemoList() {
  return request<DemoItem[]>({
    url: '/api/demo/list',
    method: 'get',
  })
}
