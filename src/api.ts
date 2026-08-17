const API_BASE_URL = 'http://localhost:5214'

export async function fetchAllRecords() {
  const response = await fetch(`${API_BASE_URL}/api/records`)
  if (!response.ok) {
    throw new Error(`Failed to fetch records: ${response.statusText}`)
  }
  return response.json()
}

export async function fetchRecordById(id: number) {
  const response = await fetch(`${API_BASE_URL}/api/records/${id}`)
  if (!response.ok) {
    throw new Error(`Failed to fetch record ${id}: ${response.statusText}`)
  }
  return response.json()
}

export async function updateRecord(id: number, data: any) {
  const response = await fetch(`${API_BASE_URL}/api/records/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error(`Failed to update record ${id}: ${response.statusText}`)
  }
  return response.json()
}
