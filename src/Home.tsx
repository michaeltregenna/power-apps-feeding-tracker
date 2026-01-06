import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Office365UsersService, Mt_feedingentriesService } from '@/generated'
import type { Mt_feedingentries } from '@/generated/models/Mt_feedingentriesModel'
import './App.css'

interface HomeProps {
  isInitialized: boolean
}

function Home({ isInitialized }: HomeProps) {
  const navigate = useNavigate()
  const [userName, setUserName] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [feedingEntries, setFeedingEntries] = useState<Mt_feedingentries[]>([])
  const [entriesLoading, setEntriesLoading] = useState(true)

  // Fetch user profile after SDK is initialized
  useEffect(() => {
    if (!isInitialized) return

    let isMounted = true

    const fetchUserProfile = async () => {
      try {
        console.log('Fetching user profile...')
        const result = await Office365UsersService.MyProfile_V2()
        console.log('Profile result:', result)
        if (isMounted) {
          if (result.success && result.data?.displayName) {
            console.log('Display name:', result.data.displayName)
            setUserName(result.data.displayName)
          } else {
            console.warn('Failed to get display name. Result:', result)
          }
        }
      } catch (error) {
        console.error('Error fetching user profile:', error)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchUserProfile()

    return () => {
      isMounted = false
    }
  }, [isInitialized])

  // Fetch feeding entries after SDK is initialized
  useEffect(() => {
    if (!isInitialized) return

    let isMounted = true

    const fetchFeedingEntries = async () => {
      try {
        console.log('Fetching feeding entries...')
        const result = await Mt_feedingentriesService.getAll({
          filter: 'statecode eq 0' // Filter for active records only
        })
        console.log('Feeding entries result:', result)
        if (isMounted && result.success && result.data) {
          const entries = result.data
          console.log(`Retrieved ${entries.length} active feeding entries`)
          setFeedingEntries(entries)
        } else if (result.error) {
          console.error('Dataverse error:', result.error)
        }
      } catch (err) {
        console.error('Failed to retrieve feeding entries:', err)
      } finally {
        if (isMounted) {
          setEntriesLoading(false)
        }
      }
    }

    fetchFeedingEntries()

    return () => {
      isMounted = false
    }
  }, [isInitialized])

  const formatDateTime = (dateTimeString?: string) => {
    if (!dateTimeString) return 'N/A'
    const date = new Date(dateTimeString)
    return date.toLocaleString()
  }

  return (
    <>
      <h1>
        {loading ? 'Loading...' : `Hello, ${userName}`}
      </h1>

      <div style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Active Feeding Entries</h2>
          <button
            onClick={() => navigate('/create')}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            + New Feeding Entry
          </button>
        </div>

        {entriesLoading ? (
          <p>Loading feeding entries...</p>
        ) : feedingEntries.length === 0 ? (
          <p>No active feeding entries found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {feedingEntries.map((entry) => (
              <div
                key={entry.mt_feedingentryid}
                onClick={() => navigate(`/edit/${entry.mt_feedingentryid}`)}
                style={{
                  border: '1px solid #ccc',
                  padding: '1rem',
                  borderRadius: '8px',
                  backgroundColor: '#f9f9f9',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e8e8e8'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
              >
                {entry.mt_name && <h3>{entry.mt_name}</h3>}
                <p><strong>Start Time:</strong> {formatDateTime(entry.mt_starttime)}</p>
                <p><strong>End Time:</strong> {formatDateTime(entry.mt_endtime)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default Home
