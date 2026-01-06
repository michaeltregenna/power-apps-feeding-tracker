import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Mt_feedingentriesService } from '@/generated'
import './App.css'

function UpdateFeedingEntry() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>('')

  // Form state
  const [amountOz, setAmountOz] = useState('')
  const [feedingType, setFeedingType] = useState<1 | 2>(1)
  const [startTime, setStartTime] = useState('')
  const [durationMinutes, setDurationMinutes] = useState('')
  const [endTime, setEndTime] = useState('')
  const [notes, setNotes] = useState('')
  const [side, setSide] = useState<1 | 2 | 3 | undefined>(undefined)

  // Auto-calculate end time when start time or duration changes
  useEffect(() => {
    if (startTime && durationMinutes) {
      const start = new Date(startTime)
      const duration = parseInt(durationMinutes)
      if (!isNaN(duration)) {
        const end = new Date(start.getTime() + duration * 60000) // Add minutes in milliseconds
        const localDateTime = new Date(end.getTime() - end.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
        setEndTime(localDateTime)
      }
    }
  }, [startTime, durationMinutes])

  // Fetch existing feeding entry
  useEffect(() => {
    const fetchEntry = async () => {
      if (!id) {
        setError('No entry ID provided')
        setLoading(false)
        return
      }

      try {
        console.log('Fetching feeding entry:', id)
        const result = await Mt_feedingentriesService.get(id)

        if (result.success && result.data) {
          const entry = result.data
          console.log('Loaded entry:', entry)

          // Populate form with existing data
          if (entry.mt_amountoz) setAmountOz(entry.mt_amountoz)
          if (entry.mt_feedingtype) setFeedingType(entry.mt_feedingtype as 1 | 2)
          if (entry.mt_starttime) {
            // Convert ISO string to datetime-local format
            const date = new Date(entry.mt_starttime)
            const localDateTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)
            setStartTime(localDateTime)
          }
          if (entry.mt_durationminutes) setDurationMinutes(entry.mt_durationminutes)
          if (entry.mt_endtime) {
            const date = new Date(entry.mt_endtime)
            const localDateTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)
            setEndTime(localDateTime)
          }
          if (entry.mt_notes) setNotes(entry.mt_notes)
          if (entry.mt_side) setSide(entry.mt_side as 1 | 2 | 3)
        } else if (result.error) {
          console.error('Failed to load feeding entry:', result.error)
          setError(`Failed to load feeding entry: ${result.error.message || 'Unknown error'}`)
        }
      } catch (err) {
        console.error('Failed to load feeding entry:', err)
        setError('An error occurred while loading the feeding entry.')
      } finally {
        setLoading(false)
      }
    }

    fetchEntry()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    if (!id) {
      setError('No entry ID provided')
      setSaving(false)
      return
    }

    try {
      // Build the changes object - only include fields we're updating
      const changes: any = {
        mt_amountoz: parseFloat(amountOz),
        mt_feedingtype: feedingType,
        mt_starttime: startTime
      }

      // Add optional fields if provided
      if (durationMinutes) {
        changes.mt_durationminutes = parseInt(durationMinutes)
      }
      if (endTime) {
        changes.mt_endtime = endTime
      }
      if (notes) {
        changes.mt_notes = notes
      }
      if (side !== undefined) {
        changes.mt_side = side
      }

      console.log('Updating feeding entry:', id, changes)
      await Mt_feedingentriesService.update(id, changes)

      console.log('Feeding entry updated successfully')
      // Navigate back to home page
      navigate('/')
    } catch (err) {
      console.error('Failed to update feeding entry:', err)
      setError('An error occurred while updating the feeding entry.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>Loading...</h1>
          <button onClick={() => navigate('/')}>Back to Home</button>
        </div>
        <p>Loading feeding entry...</p>
      </>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Update Feeding Entry</h1>
        <button onClick={() => navigate('/')}>Back to Home</button>
      </div>

      {error && (
        <div style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#ffebee', borderRadius: '4px', color: '#c62828' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ maxWidth: '600px' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="amountOz" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Amount (oz) *
          </label>
          <input
            type="number"
            id="amountOz"
            step="0.1"
            required
            value={amountOz}
            onChange={(e) => setAmountOz(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="feedingType" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Feeding Type *
          </label>
          <select
            id="feedingType"
            required
            value={feedingType}
            onChange={(e) => setFeedingType(parseInt(e.target.value) as 1 | 2)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          >
            <option value={1}>Bottle</option>
            <option value={2}>Breastfeeding</option>
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="startTime" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Start Time *
          </label>
          <input
            type="datetime-local"
            id="startTime"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="durationMinutes" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Duration (minutes) *
          </label>
          <input
            type="number"
            id="durationMinutes"
            step="1"
            required
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="endTime" style={{ display: 'block', marginBottom: '0.5rem' }}>
            End Time (auto-calculated)
          </label>
          <input
            type="datetime-local"
            id="endTime"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="side" style={{ display: 'block', marginBottom: '0.5rem' }}>
            Side
          </label>
          <select
            id="side"
            value={side ?? ''}
            onChange={(e) => setSide(e.target.value ? parseInt(e.target.value) as 1 | 2 | 3 : undefined)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          >
            <option value="">-- Select Side --</option>
            <option value={1}>Left</option>
            <option value={2}>Right</option>
            <option value={3}>Both</option>
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="notes" style={{ display: 'block', marginBottom: '0.5rem' }}>
            Notes
          </label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: saving ? 'not-allowed' : 'pointer'
            }}
          >
            {saving ? 'Saving...' : 'Update Feeding Entry'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              backgroundColor: '#757575',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  )
}

export default UpdateFeedingEntry
