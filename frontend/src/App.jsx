import { useState } from 'react'
import axios from 'axios'
import './index.css'

const API = 'http://127.0.0.1:8000/api'

export default function App() {
  const [description, setDescription] = useState('')
  const [boq, setBoq] = useState(null)
  const [loading, setLoading] = useState(false)
  const [modifying, setModifying] = useState(false)
  const [instruction, setInstruction] = useState('')
  const [error, setError] = useState('')

  const extract = async () => {
    if (!description.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.post(`${API}/extract`, { description })
      if (res.data.error) { setError(res.data.error); return }
      setBoq(res.data)
    } catch (e) {
      setError('Server error. Is FastAPI running?')
    } finally {
      setLoading(false)
    }
  }

  const modify = async () => {
    if (!instruction.trim() || !boq) return
    setModifying(true)
    setError('')
    try {
      const res = await axios.post(`${API}/modify`, { items: boq.items, instruction })
      if (res.data.error) { setError(res.data.error); return }
      setBoq(prev => ({ ...prev, items: res.data.items || prev.items }))
      setInstruction('')
    } catch (e) {
      setError('Modification failed.')
    } finally {
      setModifying(false)
    }
  }

  const exportPDF = async () => {
    try {
      const res = await axios.post(`${API}/export`, boq, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = 'BOQ_Chughtaiz.pdf'
      a.click()
    } catch (e) {
      setError('Export failed.')
    }
  }

  const grandTotal = boq?.items?.reduce((s, i) => s + (i.total || 0), 0) || 0

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>

      {/* Header */}
      <div style={{ marginBottom: 48, borderBottom: `1px solid var(--border)`, paddingBottom: 24 }}>
        <div style={{ fontSize: 11, letterSpacing: 6, color: 'var(--gold)', marginBottom: 8 }}>
          CHUGHTAIZ
        </div>
        <h1 style={{ fontFamily: 'Cormorant Garamond', fontSize: 42, fontWeight: 300, letterSpacing: 2, color: 'var(--text)' }}>
          BOQ Generator
        </h1>
        <p style={{ color: 'var(--text-dim)', marginTop: 6, fontSize: 12 }}>
          AI-powered Bill of Quantities — Premium Kitchens & Wardrobes
        </p>
      </div>

      {/* Input */}
      <div style={{ marginBottom: 32 }}>
        <label style={{ display: 'block', fontSize: 11, letterSpacing: 3, color: 'var(--gold)', marginBottom: 12 }}>
          DESCRIBE YOUR SPACE
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="e.g. L-shaped kitchen, 12ft x 10ft, upper and lower MDF cabinets with laminate finish, marble countertop, 4 soft-close drawers and steel handles..."
          style={{
            width: '100%', minHeight: 120, background: 'var(--surface)',
            border: `1px solid var(--border)`, color: 'var(--text)',
            fontFamily: 'DM Mono', fontSize: 13, padding: 16,
            resize: 'vertical', outline: 'none', borderRadius: 2,
            lineHeight: 1.7
          }}
          onFocus={e => e.target.style.borderColor = 'var(--gold-dim)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <button
          onClick={extract}
          disabled={loading}
          style={{
            marginTop: 12, padding: '12px 32px',
            background: loading ? 'var(--surface2)' : 'var(--gold)',
            color: loading ? 'var(--text-dim)' : '#0a0a0a',
            border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'DM Mono', fontSize: 12, letterSpacing: 2,
            fontWeight: 400, borderRadius: 2, transition: 'all 0.2s'
          }}
        >
          {loading ? 'GENERATING...' : 'GENERATE BOQ'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: 12, background: '#1a0a0a', border: `1px solid var(--danger)`, color: '#e74c3c', marginBottom: 24, fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* BOQ Table */}
      {boq?.items?.length > 0 && (
        <div style={{ animation: 'fadeIn 0.4s ease' }}>

          {/* Summary */}
          {boq.summary && (
            <div style={{ marginBottom: 20, padding: 14, background: 'var(--surface)', borderLeft: `3px solid var(--gold)` }}>
              <span style={{ color: 'var(--text-dim)', fontSize: 11, letterSpacing: 2 }}>PROJECT — </span>
              <span style={{ color: 'var(--text)' }}>{boq.summary}</span>
            </div>
          )}

          {/* Table */}
          <div style={{ overflowX: 'auto', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)' }}>
                  {['#', 'Category', 'Description', 'Material', 'Unit', 'Qty', 'Unit Price', 'Total'].map(h => (
                    <th key={h} style={{
                      padding: '12px 14px', textAlign: 'left',
                      fontSize: 10, letterSpacing: 2, color: 'var(--gold)',
                      borderBottom: `1px solid var(--border)`, fontWeight: 400
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {boq.items.map((item, i) => (
                  <tr key={item.id || i}
                    style={{ borderBottom: `1px solid var(--border)`, transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 14px', color: 'var(--text-dim)' }}>{item.id}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ padding: '2px 8px', background: 'var(--surface2)', fontSize: 11, borderRadius: 2 }}>
                        {item.category}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text)' }}>{item.description}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-dim)' }}>{item.material}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-dim)' }}>{item.unit}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text)' }}>{item.quantity}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-dim)' }}>PKR {item.unit_price?.toLocaleString()}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--gold)', fontWeight: 400 }}>
                      PKR {item.total?.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--surface2)', borderTop: `1px solid var(--gold-dim)` }}>
                  <td colSpan={7} style={{ padding: '14px', fontSize: 11, letterSpacing: 3, color: 'var(--text-dim)' }}>
                    GRAND TOTAL
                  </td>
                  <td style={{ padding: '14px', color: 'var(--gold)', fontFamily: 'Cormorant Garamond', fontSize: 20, fontWeight: 600 }}>
                    PKR {grandTotal.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Modify */}
          <div style={{ marginBottom: 24, padding: 20, background: 'var(--surface)', border: `1px solid var(--border)` }}>
            <label style={{ display: 'block', fontSize: 11, letterSpacing: 3, color: 'var(--gold)', marginBottom: 12 }}>
              MODIFY BOQ
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                value={instruction}
                onChange={e => setInstruction(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && modify()}
                placeholder='e.g. "Switch marble to quartz" or "Add 2 glass shutters"'
                style={{
                  flex: 1, padding: '10px 14px', background: 'var(--surface2)',
                  border: `1px solid var(--border)`, color: 'var(--text)',
                  fontFamily: 'DM Mono', fontSize: 13, outline: 'none', borderRadius: 2
                }}
                onFocus={e => e.target.style.borderColor = 'var(--gold-dim)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              <button
                onClick={modify}
                disabled={modifying}
                style={{
                  padding: '10px 24px', background: 'transparent',
                  border: `1px solid var(--gold-dim)`, color: 'var(--gold)',
                  fontFamily: 'DM Mono', fontSize: 12, letterSpacing: 2,
                  cursor: modifying ? 'not-allowed' : 'pointer', borderRadius: 2,
                  transition: 'all 0.2s'
                }}
              >
                {modifying ? 'UPDATING...' : 'APPLY'}
              </button>
            </div>
          </div>

          {/* Export */}
          <button
            onClick={exportPDF}
            style={{
              padding: '14px 40px', background: 'transparent',
              border: `1px solid var(--gold)`, color: 'var(--gold)',
              fontFamily: 'DM Mono', fontSize: 12, letterSpacing: 3,
              cursor: 'pointer', borderRadius: 2, transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseEnter={e => { e.target.style.background = 'var(--gold)'; e.target.style.color = '#0a0a0a' }}
            onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--gold)' }}
          >
            EXPORT PDF
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
