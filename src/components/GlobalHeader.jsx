import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../App'
import { formatRelativeDate } from '../utils/helpers'
import '../styles/GlobalHeader.css'

const NAV_ITEMS = [
  { path: '/editeur', label: 'Éditeur', icon: '🧃', emoji: '✨' },
  { path: '/compta', label: 'Compta', icon: '📊', emoji: '💰' },
  { path: '/crm', label: 'CRM', icon: '🌱', emoji: '🚀' },
  { path: '/mail', label: 'Mail', icon: '📧', emoji: '⚡' }
]

function NotificationPanel({ notifications, onClose, onMarkAllRead }) {
  return (
    <motion.div
      className="notif-panel"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <div className="notif-panel__header">
        <span>Notifications</span>
        {notifications.length > 0 && (
          <button onClick={onMarkAllRead}>Tout marquer lu</button>
        )}
      </div>
      <div className="notif-panel__content">
        {notifications.length === 0 ? (
          <div className="notif-panel__empty">
            <span>🔔</span>
            <p>Aucune notification</p>
          </div>
        ) : (
          notifications.slice(0, 10).map(notif => (
            <div key={notif.id} className={`notif-item ${notif.read ? '' : 'unread'}`}>
              <span className="notif-item__icon">{notif.icon || '📌'}</span>
              <div className="notif-item__content">
                <p className="notif-item__message">{notif.message}</p>
                <span className="notif-item__time">{formatRelativeDate(notif.createdAt)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  )
}

function GlobalHeader() {
  const location = useLocation()
  const { notifications, user } = useApp()
  const [showNotifs, setShowNotifs] = useState(false)
  const isHome = location.pathname === '/'

  return (
    <motion.header
      className={`global-header ${isHome ? 'global-header--home' : ''}`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="global-header__container">
        <Link to="/" className="global-header__logo">
          <motion.span
            className="global-header__logo-icon"
            whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            🥝
          </motion.span>
          <span className="global-header__logo-text">P'tit Kiwi</span>
        </Link>

        <nav className="global-header__nav">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`global-header__nav-item ${isActive ? 'active' : ''}`}
              >
                <motion.div
                  className="global-header__nav-content"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="global-header__nav-icon">{item.icon}</span>
                  <span className="global-header__nav-label">{item.label}</span>
                  {isActive && (
                    <motion.div
                      className="global-header__nav-indicator"
                      layoutId="navIndicator"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.div>
                <span className="global-header__nav-sparkle">{item.emoji}</span>
              </Link>
            )
          })}
        </nav>

        <div className="global-header__actions">
          <div className="global-header__notif-wrapper">
            <motion.button
              className="global-header__action-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifs(!showNotifs)}
            >
              <span>🔔</span>
              {notifications.unreadCount > 0 && (
                <span className="global-header__notification-badge">
                  {notifications.unreadCount}
                </span>
              )}
            </motion.button>
            <AnimatePresence>
              {showNotifs && (
                <>
                  <div className="notif-overlay" onClick={() => setShowNotifs(false)} />
                  <NotificationPanel
                    notifications={notifications.notifications}
                    onClose={() => setShowNotifs(false)}
                    onMarkAllRead={notifications.markAllAsRead}
                  />
                </>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            className="global-header__action-btn global-header__action-btn--profile"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>{user?.name ? user.name[0].toUpperCase() : '👤'}</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  )
}

export default GlobalHeader
