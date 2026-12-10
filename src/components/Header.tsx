import { useState, useEffect, useRef } from 'react'
import { getNotifications, type Notification } from '../api/notifications'

const alertColor: Record<string, string> = {
  exceeded: '#DC2626',
  warning: '#D97706',
  info: '#0D9488',
}

export default function Header() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [readKeys, setReadKeys] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem('notif_read') ?? '[]')))
  const [showNotif, setShowNotif] = useState(false)
  const bellRef = useRef<HTMLDivElement>(null)

  const notifKey = (n: Notification) => `${n.type}:${n.message}`
  const unreadCount = notifications.filter(n => !readKeys.has(notifKey(n))).length

  const markAllRead = () => {
    const keys = notifications.map(notifKey)
    const next = new Set([...readKeys, ...keys])
    setReadKeys(next)
    localStorage.setItem('notif_read', JSON.stringify([...next]))
  }

  const markOneRead = (n: Notification) => {
    const next = new Set([...readKeys, notifKey(n)])
    setReadKeys(next)
    localStorage.setItem('notif_read', JSON.stringify([...next]))
  }

  const fetchNotifications = () =>
    getNotifications()
      .then((all) => {
        const critical = all.filter((n) => n.alert === 'exceeded' || n.alert === 'warning')
        setNotifications((prev) => {
          const prevCount = prev.filter((n) => n.alert === 'exceeded' || n.alert === 'warning').length
          if (critical.length > prevCount) {
            const newest = critical[0]
            const color = newest.alert === 'exceeded' ? '#DC2626' : '#D97706'
            const toast = document.createElement('div')
            toast.textContent = newest.message
            Object.assign(toast.style, {
              position: 'fixed', bottom: '24px', right: '24px', zIndex: '9999',
              background: color, color: '#fff', padding: '12px 18px',
              borderRadius: '10px', fontWeight: '600', fontSize: '14px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            })
            document.body.appendChild(toast)
            setTimeout(() => toast.remove(), 4000)
          }
          return all
        })
      })
      .catch(() => {})

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setShowNotif(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div style={{
      height: 40, background: 'linear-gradient(90deg,#042F35,#034744)', borderBottom: '1px solid rgba(47,255,208,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      padding: '0 20px', flexShrink: 0,
      boxShadow: '0 1px 4px rgba(4,47,53,0.15)',
    }}>
      <div ref={bellRef} style={{ position: 'relative' }}>
        <div style={{ position: 'relative', display: 'inline-flex' }}>
          <button
            onClick={() => setShowNotif((v) => !v)}
            style={{
              background: 'linear-gradient(135deg,#042F35,#0D9488)',
              border: '1.5px solid rgba(47,255,208,0.3)',
              borderRadius: 8, width: 30, height: 30,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', padding: 0,
              boxShadow: '0 2px 8px rgba(4,47,53,0.25)',
            }}
            title="Notifications"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2FFFD0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
          </button>
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: -5, right: -5,
              background: '#DC2626', color: '#fff', borderRadius: '50%',
              fontSize: 9, width: 16, height: 16, zIndex: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, border: '2px solid #034744', pointerEvents: 'none',
            }}>
              {unreadCount}
            </span>
          )}
        </div>

        {showNotif && (
          <div style={{
            position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 300,
            background: '#fff', border: '1px solid #E2E8F0',
            borderRadius: 14, zIndex: 999, boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            maxHeight: 400, overflowY: 'auto',
          }}>
            <div style={{ padding: '10px 14px', fontWeight: 600, borderBottom: '1px solid #E2E8F0', fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Notifications</span>
              {unreadCount > 0 && (
                <button onClick={(e) => { e.stopPropagation(); markAllRead() }}
                  style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: 'transparent', border: '1px solid #E2E8F0', color: '#64748B', cursor: 'pointer', transform: 'none', boxShadow: 'none' }}>
                  Mark all read
                </button>
              )}
            </div>
            {notifications.length === 0 && <p style={{ padding: 14, color: '#64748B', fontSize: 13 }}>All clear!</p>}
            {notifications.map((n, i) => {
              const isRead = readKeys.has(notifKey(n))
              return (
                <div key={i} onClick={() => markOneRead(n)} style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: 2, opacity: isRead ? 0.45 : 1, cursor: 'pointer' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: alertColor[n.alert] }}>{n.message}</span>
                  <span style={{ fontSize: 12, color: '#64748B' }}>{n.detail}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
