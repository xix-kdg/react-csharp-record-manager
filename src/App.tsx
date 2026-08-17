import { useState, useEffect } from 'react'
import './App.css'
import { fetchAllRecords, updateRecord } from './api'

interface Record {
  id: number
  name: string
  category: string
  status: string
  description: string
}

function App() {
  const [records, setRecords] = useState<Record[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [editData, setEditData] = useState<Partial<Record>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const selectedRecord = records.find(r => r.id === selectedId)

  // Derived computations from current state
  const totalRecords = records.length
  const selectedCount = selectedId !== null ? 1 : 0
  
  // Group records by status
  const statusCounts = records.reduce((acc, record) => {
    const status = record.status
    acc[status] = (acc[status] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  useEffect(() => {
    const loadRecords = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchAllRecords()
        setRecords(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load records')
      } finally {
        setLoading(false)
      }
    }
    loadRecords()
  }, [])

  // Handle row selection
  const handleSelectRow = (record: Record) => {
    setSelectedId(record.id)
    setEditData({ ...record })
  }

  // Handle input change for editable fields
  const handleInputChange = (field: keyof Record, value: string) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle save
  const handleSave = async () => {
    if (!selectedRecord || !editData.id) return
    
    try {
      setSaving(true)
      setError(null)
      const updatedRecord = await updateRecord(editData.id as number, editData)
      
      // Update the records list with the new data
      setRecords(prev => 
        prev.map(record => 
          record.id === editData.id ? updatedRecord : record
        )
      )
      setEditData(updatedRecord)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save record')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Record Manager</h1>
        {error && <div className="error-message">{error}</div>}
      </header>

      {loading ? (
        <div className="loading">Loading records...</div>
      ) : (
        <>
          {/* Summary Section */}
          <div className="summary-section">
            <div className="summary-stats">
              <div className="stat-item">
                <div className="stat-label">Total Records</div>
                <div className="stat-value">{totalRecords}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Selected Records</div>
                <div className="stat-value">{selectedCount}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">By Status</div>
                <div className="stat-breakdown">
                  {Object.entries(statusCounts).map(([status, count]) => (
                    <div key={status} className="status-badge">
                      <span className="status-name">{status}</span>
                      <span className="status-count">{String(count)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="app-content">
        {/* List Section */}
        <div className="list-section">
          <div className="list-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr
                    key={record.id}
                    className={`record-row ${selectedId === record.id ? 'selected' : ''}`}
                    onClick={() => handleSelectRow(record)}
                  >
                    <td>{record.id}</td>
                    <td>{record.name}</td>
                    <td>{record.category}</td>
                    <td>{record.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Section */}
        <div className="detail-section">
          {selectedRecord ? (
            <div className="detail-panel">
              <h2>Record Details</h2>
              <div className="form-group">
                <label htmlFor="detail-id">ID</label>
                <input
                  id="detail-id"
                  type="text"
                  disabled
                  value={editData.id || ''}
                  readOnly
                />
              </div>
              <div className="form-group">
                <label htmlFor="detail-name">Name</label>
                <input
                  id="detail-name"
                  type="text"
                  value={editData.name || ''}
                  onChange={e => handleInputChange('name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="detail-category">Category</label>
                <input
                  id="detail-category"
                  type="text"
                  value={editData.category || ''}
                  onChange={e => handleInputChange('category', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="detail-status">Status</label>
                <input
                  id="detail-status"
                  type="text"
                  value={editData.status || ''}
                  onChange={e => handleInputChange('status', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="detail-description">Description</label>
                <textarea
                  id="detail-description"
                  value={editData.description || ''}
                  onChange={e => handleInputChange('description', e.target.value)}
                  rows={4}
                />
              </div>
              <button className="save-button" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <div className="detail-panel empty">
              <p>Select a record to view details</p>
            </div>
          )}
        </div>
        </div>
        </>
      )}
    </div>
  )
}

export default App
