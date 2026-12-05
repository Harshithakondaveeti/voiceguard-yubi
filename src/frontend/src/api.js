import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
})

export const getMetrics = async () =>
  (await api.get('/api/metrics')).data

export const getAudits = async () =>
  (await api.get('/api/audits')).data

export const auditOne = async (payload) =>
  (await api.post('/api/audit', payload)).data

export const auditFile = async (file) => {
  const body = new FormData()
  body.append('file', file)

  return (await api.post('/api/audit/batch', body)).data
}

export const getAuditDetail = async (id) =>
  (await api.get(`/api/audits/${id}`)).data

// Demonstration of sequential transcript-stream auditing
export const simulateStream = async (conversations) =>
  (await api.post('/api/audit/simulate-stream', {
    conversations,
  })).data