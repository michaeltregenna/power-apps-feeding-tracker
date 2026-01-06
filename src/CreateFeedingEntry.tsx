import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mt_feedingentriesService } from '@/generated'
import type { Mt_feedingentriesBase } from '@/generated/models/Mt_feedingentriesModel'
import './App.css'

function CreateFeedingEntry() {
  const navigate = useNavigate()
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      // Build the record object - only include fields we're setting
      const newFeedingEntry: any = {
        mt_amountoz: parseFloat(amountOz),
        mt_feedingtype: feedingType,
        mt_starttime: startTime
      }

      // Add optional fields if provided
      if (durationMinutes) {
        newFeedingEntry.mt_durationminutes = parseInt(durationMinutes)
      }
      if (endTime) {
        newFeedingEntry.mt_endtime = endTime
      }
      if (notes) {
        newFeedingEntry.mt_notes = notes
      }
      if (side !== undefined) {
        newFeedingEntry.mt_side = side
      }

      console.log('Creating feeding entry:', newFeedingEntry)
      const result = await Mt_feedingentriesService.create(newFeedingEntry as Omit<Mt_feedingentriesBase, 'mt_feedingentryid'>)

      if (result.data) {
        console.log('Feeding entry created:', result.data)
        // Navigate back to home page
        navigate('/')
      } else if (result.error) {
        console.error('Failed to create feeding entry:', result.error)
        setError(`Failed to create feeding entry: ${result.error.message || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Failed to create feeding entry:', err)
      setError('An error occurred while creating the feeding entry.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Create Feeding Entry</h1>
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
            {saving ? 'Saving...' : 'Create Feeding Entry'}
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

export default CreateFeedingEntry
