import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../../App'
import { useToast, Modal, Panel, EmptyState, Badge } from '../UI/index.jsx'
import { formatRelativeDate, generateId } from '../../utils/helpers'
import '../../styles/Mail/Mail.css'

const CATEGORIES = {
  urgent: { label: 'Urgent', color: '#FF6B6B', icon: '🔥' },
  client: { label: 'Client', color: '#9ACD32', icon: '💼' },
  newsletter: { label: 'Newsletter', color: '#66D9EF', icon: '📰' },
  networking: { label: 'Réseau', color: '#FFA500', icon: '🤝' },
  invoice: { label: 'Facture', color: '#4ECDC4', icon: '🧾' },
  spam: { label: 'Spam', color: '#888888', icon: '🗑️' }
}

const MODES = [
  { id: 'dashboard', label: 'Panier', icon: '🧺' },
  { id: 'focus', label: 'Focus', icon: '🎯' },
  { id: 'turbo', label: 'Turbo', icon: '⚡' },
  { id: 'challenge', label: 'Défi', icon: '🏆' }
]

const SNOOZE_OPTIONS = [
  { id: '1h', label: 'Dans 1 heure', hours: 1 },
  { id: 'tonight', label: 'Ce soir (20h)', hours: 8 },
  { id: 'tomorrow', label: 'Demain matin (9h)', hours: 24 },
  { id: 'weekend', label: 'Ce week-end', hours: 72 }
]

// Composant Mail Item
function MailItem({ mail, onClick, onAction, compact = false }) {
  const category = CATEGORIES[mail.category] || CATEGORIES.newsletter
  
  return (
    <motion.div
      className={`mail-item ${mail.isRead ? 'read' : ''} ${mail.isStarred ? 'starred' : ''} ${compact ? 'compact' : ''}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      whileHover={{ x: 4 }}
      onClick={onClick}
    >
      <div className="mail-item__category" style={{ background: category.color }}>
        {category.icon}
      </div>
      <div className="mail-item__content">
        <div className="mail-item__header">
          <span className="mail-item__from">{mail.from.name}</span>
          <span className="mail-item__time">{formatRelativeDate(mail.receivedAt)}</span>
        </div>
        <div className="mail-item__subject">{mail.subject}</div>
        {!compact && <div className="mail-item__preview">{mail.preview}</div>}
        {mail.crmClientId && <Badge size="small" variant="success">🌱 CRM</Badge>}
      </div>
      <div className="mail-item__actions" onClick={e => e.stopPropagation()}>
        <button onClick={() => onAction(mail.id, 'star')} title="Étoile">
          {mail.isStarred ? '⭐' : '☆'}
        </button>
        <button onClick={() => onAction(mail.id, 'archive')} title="Archiver">✓</button>
        <button onClick={() => onAction(mail.id, 'delete')} title="Supprimer">🗑️</button>
      </div>
    </motion.div>
  )
}

// Mode Focus
function FocusMode({ mails, currentIndex, setCurrentIndex, onAction, onReply, onSnooze }) {
  const mail = mails[currentIndex]
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'a' || e.key === 'A') onAction(mail?.id, 'archive')
      if (e.key === 'd' || e.key === 'D') onAction(mail?.id, 'delete')
      if (e.key === 'ArrowLeft' && currentIndex > 0) setCurrentIndex(currentIndex - 1)
      if (e.key === 'ArrowRight' && currentIndex < mails.length - 1) setCurrentIndex(currentIndex + 1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mail, currentIndex, mails.length])
  
  if (!mail) {
    return (
      <div className="mail-focus__empty">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <span>🎉</span>
          <h2>Inbox Zero !</h2>
          <p>Tu as traité tous tes mails</p>
        </motion.div>
      </div>
    )
  }
  
  const category = CATEGORIES[mail.category]
  
  return (
    <div className="mail-focus">
      <div className="mail-focus__card">
        <div className="mail-focus__header">
          <Badge style={{ background: category?.color }}>{category?.icon} {category?.label}</Badge>
          <span className="mail-focus__counter">{currentIndex + 1} / {mails.length}</span>
        </div>
        
        <h2 className="mail-focus__subject">{mail.subject}</h2>
        <div className="mail-focus__from">
          <strong>{mail.from.name}</strong>
          <span>{mail.from.email}</span>
        </div>
        
        <div className="mail-focus__body">{mail.body}</div>
        
        <div className="mail-focus__actions">
          <button className="mail-focus__btn mail-focus__btn--archive" onClick={() => onAction(mail.id, 'archive')}>
            ✓ Archiver
          </button>
          <button className="mail-focus__btn mail-focus__btn--reply" onClick={() => onReply(mail)}>
            ↩️ Répondre
          </button>
          <button className="mail-focus__btn mail-focus__btn--snooze" onClick={() => onSnooze(mail)}>
            ⏰ Plus tard
          </button>
          <button className="mail-focus__btn mail-focus__btn--delete" onClick={() => onAction(mail.id, 'delete')}>
            🗑️
          </button>
        </div>
        
        <div className="mail-focus__nav">
          <button onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
            ← Précédent
          </button>
          <button onClick={() => setCurrentIndex(Math.min(mails.length - 1, currentIndex + 1))} disabled={currentIndex >= mails.length - 1}>
            Suivant →
          </button>
        </div>
      </div>
      
      <div className="mail-focus__shortcuts">
        <kbd>A</kbd> Archiver <kbd>D</kbd> Supprimer <kbd>←→</kbd> Naviguer
      </div>
    </div>
  )
}

// Mode Turbo
function TurboMode({ mails, onAction, processed }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const mail = mails[currentIndex]
  
  const handleAction = (action) => {
    if (mail) onAction(mail.id, action)
    setTimeout(() => setCurrentIndex(prev => Math.min(prev + 1, mails.length)), 200)
  }
  
  if (!mail || currentIndex >= mails.length) {
    return (
      <div className="mail-turbo__complete">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <span>⚡</span>
          <h2>Mode Turbo terminé !</h2>
          <p>{processed} mails traités</p>
        </motion.div>
      </div>
    )
  }
  
  const category = CATEGORIES[mail.category]
  
  return (
    <div className="mail-turbo">
      <div className="mail-turbo__progress">
        <div className="mail-turbo__progress-bar" style={{ width: `${(currentIndex / mails.length) * 100}%` }} />
      </div>
      <div className="mail-turbo__stats">
        <span>⚡ {currentIndex} traités</span>
        <span>📬 {mails.length - currentIndex} restants</span>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={mail.id}
          className="mail-turbo__card"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
        >
          <div className="mail-turbo__category" style={{ background: category?.color }}>
            {category?.icon}
          </div>
          <h3>{mail.from.name}</h3>
          <p className="mail-turbo__subject">{mail.subject}</p>
        </motion.div>
      </AnimatePresence>
      
      <div className="mail-turbo__actions">
        <motion.button className="mail-turbo__action mail-turbo__action--archive" whileTap={{ scale: 0.9 }} onClick={() => handleAction('archive')}>
          <span>✓</span>
          <span>Archiver</span>
        </motion.button>
        <motion.button className="mail-turbo__action mail-turbo__action--snooze" whileTap={{ scale: 0.9 }} onClick={() => handleAction('snooze')}>
          <span>⏰</span>
          <span>Plus tard</span>
        </motion.button>
        <motion.button className="mail-turbo__action mail-turbo__action--delete" whileTap={{ scale: 0.9 }} onClick={() => handleAction('delete')}>
          <span>🗑️</span>
          <span>Supprimer</span>
        </motion.button>
      </div>
    </div>
  )
}

// Mode Challenge
function ChallengeMode({ mails, initialCount, onAction, onComplete }) {
  const [startTime] = useState(Date.now())
  const [elapsed, setElapsed] = useState(0)
  const remaining = mails.length
  const progress = initialCount > 0 ? ((initialCount - remaining) / initialCount) * 100 : 0
  
  useEffect(() => {
    const timer = setInterval(() => setElapsed(Date.now() - startTime), 100)
    return () => clearInterval(timer)
  }, [startTime])
  
  useEffect(() => {
    if (remaining === 0 && initialCount > 0) {
      onComplete(elapsed)
    }
  }, [remaining])
  
  const formatTime = (ms) => {
    const secs = Math.floor(ms / 1000)
    const mins = Math.floor(secs / 60)
    return `${mins}:${(secs % 60).toString().padStart(2, '0')}`
  }
  
  const encouragements = ["C'est parti ! 🚀", "Tu gères ! 🔥", "Continue ! 💪", "Presque fini ! 🎯"]
  const msg = encouragements[Math.min(Math.floor(progress / 25), 3)]
  
  if (remaining === 0) {
    return (
      <div className="mail-challenge__victory">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <span>🏆</span>
          <h2>INBOX ZERO !</h2>
          <p className="mail-challenge__time">{formatTime(elapsed)}</p>
          <p>{initialCount} mails traités</p>
        </motion.div>
      </div>
    )
  }
  
  const currentMail = mails[0]
  const category = CATEGORIES[currentMail?.category]
  
  return (
    <div className="mail-challenge">
      <div className="mail-challenge__header">
        <div className="mail-challenge__timer">⏱️ {formatTime(elapsed)}</div>
        <div className="mail-challenge__remaining">📬 Plus que {remaining} !</div>
      </div>
      
      <div className="mail-challenge__progress">
        <motion.div className="mail-challenge__progress-bar" animate={{ width: `${progress}%` }} />
      </div>
      
      <div className="mail-challenge__encouragement">{msg}</div>
      
      {currentMail && (
        <motion.div className="mail-challenge__card" key={currentMail.id} initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
          <div className="mail-challenge__category" style={{ background: category?.color }}>{category?.icon}</div>
          <h3>{currentMail.from.name}</h3>
          <p>{currentMail.subject}</p>
          
          <div className="mail-challenge__actions">
            <button onClick={() => onAction(currentMail.id, 'archive')}>✓ Archiver</button>
            <button onClick={() => onAction(currentMail.id, 'delete')}>🗑️ Supprimer</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// Composant principal Mail
export default function Mail() {
  const { storage, notifications } = useApp()
  const toast = useToast()
  
  const [data, setData] = useState(() => storage.loadMail())
  const [currentMode, setCurrentMode] = useState('dashboard')
  const [focusIndex, setFocusIndex] = useState(0)
  const [selectedMail, setSelectedMail] = useState(null)
  const [showReplyPanel, setShowReplyPanel] = useState(false)
  const [showSnoozeModal, setShowSnoozeModal] = useState(false)
  const [snoozeTarget, setSnoozeTarget] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [challengeInitialCount, setChallengeInitialCount] = useState(0)
  const [processed, setProcessed] = useState(0)
  
  useEffect(() => {
    storage.saveMail(data)
  }, [data])
  
  // Reveil des mails snoozés
  useEffect(() => {
    const now = Date.now()
    const awakened = data.snoozed.filter(m => new Date(m.wakeAt).getTime() <= now)
    if (awakened.length > 0) {
      setData(prev => ({
        ...prev,
        mails: [...awakened.map(m => ({ ...m, wakeAt: undefined })), ...prev.mails],
        snoozed: prev.snoozed.filter(m => new Date(m.wakeAt).getTime() > now)
      }))
      toast.info(`${awakened.length} mail(s) de retour !`)
    }
  }, [])
  
  const unreadCount = data.mails.filter(m => !m.isRead).length
  
  const stats = useMemo(() => ({
    urgent: data.mails.filter(m => m.category === 'urgent').length,
    client: data.mails.filter(m => m.category === 'client').length,
    total: data.mails.length
  }), [data.mails])
  
  // Actions sur les mails
  const handleAction = useCallback((mailId, action) => {
    const mail = data.mails.find(m => m.id === mailId)
    if (!mail) return
    
    switch (action) {
      case 'archive':
        setData(prev => ({
          ...prev,
          mails: prev.mails.filter(m => m.id !== mailId),
          archived: [mail, ...prev.archived],
          stats: { ...prev.stats, totalProcessed: prev.stats.totalProcessed + 1 }
        }))
        setProcessed(p => p + 1)
        toast.success('Mail archivé ✓')
        break
        
      case 'delete':
        setData(prev => ({
          ...prev,
          mails: prev.mails.filter(m => m.id !== mailId),
          trash: [mail, ...prev.trash],
          stats: { ...prev.stats, totalProcessed: prev.stats.totalProcessed + 1 }
        }))
        setProcessed(p => p + 1)
        toast.success('Mail supprimé')
        break
        
      case 'star':
        setData(prev => ({
          ...prev,
          mails: prev.mails.map(m => m.id === mailId ? { ...m, isStarred: !m.isStarred } : m)
        }))
        break
        
      case 'read':
        setData(prev => ({
          ...prev,
          mails: prev.mails.map(m => m.id === mailId ? { ...m, isRead: true } : m)
        }))
        break
        
      case 'snooze':
        setSnoozeTarget(mail)
        setShowSnoozeModal(true)
        break
    }
    
    // Inbox Zero check
    if ((action === 'archive' || action === 'delete') && data.mails.length === 1) {
      notifications.addNotification({ icon: '🎉', message: 'Inbox Zero atteint !' })
    }
  }, [data.mails, toast, notifications])
  
  // Snooze un mail
  const handleSnooze = (option) => {
    if (!snoozeTarget) return
    
    const wakeAt = new Date(Date.now() + option.hours * 3600000).toISOString()
    const snoozedMail = { ...snoozeTarget, wakeAt, snoozedAt: new Date().toISOString() }
    
    setData(prev => ({
      ...prev,
      mails: prev.mails.filter(m => m.id !== snoozeTarget.id),
      snoozed: [snoozedMail, ...prev.snoozed]
    }))
    
    setShowSnoozeModal(false)
    setSnoozeTarget(null)
    toast.info(`Mail reporté (${option.label})`)
  }
  
  // Répondre à un mail (simulation)
  const handleReply = (mail) => {
    setSelectedMail(mail)
    setShowReplyPanel(true)
    setReplyText('')
  }
  
  const sendReply = () => {
    if (!replyText.trim()) return
    
    // Simuler l'envoi
    handleAction(selectedMail.id, 'archive')
    setShowReplyPanel(false)
    setSelectedMail(null)
    toast.success('Réponse envoyée ! (simulé)')
  }
  
  // Insérer un template
  const insertTemplate = (template) => {
    setReplyText(template.content)
  }
  
  // Démarrer le mode défi
  const startChallenge = () => {
    setChallengeInitialCount(data.mails.length)
    setProcessed(0)
    setCurrentMode('challenge')
  }
  
  // Compléter le défi
  const completeChallenge = (time) => {
    const isRecord = !data.stats.bestTime || time < data.stats.bestTime
    
    setData(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        bestTime: isRecord ? time : prev.stats.bestTime
      }
    }))
    
    if (isRecord) {
      notifications.addNotification({ icon: '🏆', message: 'Nouveau record Inbox Zero !' })
    }
  }

  return (
    <div className="mail">
      {/* Subheader */}
      <div className="mail__subheader">
        <div className="mail__subheader-left">
          <div className="mail__title">
            <span>📧</span>
            <span>Mail Intelligent</span>
            <motion.span 
              className="mail__badge"
              key={unreadCount}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
            >
              {unreadCount}
            </motion.span>
          </div>
        </div>
        
        <div className="mail__modes">
          {MODES.map(mode => (
            <button
              key={mode.id}
              className={`mail__mode-btn ${currentMode === mode.id ? 'active' : ''}`}
              onClick={() => {
                if (mode.id === 'challenge') {
                  startChallenge()
                } else {
                  setCurrentMode(mode.id)
                  setFocusIndex(0)
                }
              }}
            >
              <span>{mode.icon}</span>
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
        
        <div className="mail__subheader-right">
          <span className="mail__snoozed-count">⏰ {data.snoozed.length}</span>
        </div>
      </div>

      <main className="mail__main">
        {/* Mode Dashboard */}
        {currentMode === 'dashboard' && (
          <>
            <div className="mail__stats">
              <div className="mail__stat mail__stat--urgent">
                <span>🔥</span>
                <div>
                  <span className="mail__stat-value">{stats.urgent}</span>
                  <span className="mail__stat-label">Urgents</span>
                </div>
              </div>
              <div className="mail__stat mail__stat--client">
                <span>💼</span>
                <div>
                  <span className="mail__stat-value">{stats.client}</span>
                  <span className="mail__stat-label">Clients</span>
                </div>
              </div>
              <div className="mail__stat">
                <span>📬</span>
                <div>
                  <span className="mail__stat-value">{stats.total}</span>
                  <span className="mail__stat-label">Total</span>
                </div>
              </div>
            </div>
            
            {data.mails.length === 0 ? (
              <div className="mail__inbox-zero">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                  <span>🎉</span>
                  <h2>Inbox Zero !</h2>
                  <p>Bravo, ta boîte est vide !</p>
                </motion.div>
              </div>
            ) : (
              <div className="mail__list">
                <AnimatePresence>
                  {data.mails.map(mail => (
                    <MailItem
                      key={mail.id}
                      mail={mail}
                      onClick={() => { handleAction(mail.id, 'read'); setSelectedMail(mail); }}
                      onAction={handleAction}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
        
        {/* Mode Focus */}
        {currentMode === 'focus' && (
          <FocusMode
            mails={data.mails}
            currentIndex={focusIndex}
            setCurrentIndex={setFocusIndex}
            onAction={handleAction}
            onReply={handleReply}
            onSnooze={(mail) => { setSnoozeTarget(mail); setShowSnoozeModal(true); }}
          />
        )}
        
        {/* Mode Turbo */}
        {currentMode === 'turbo' && (
          <TurboMode
            mails={data.mails}
            onAction={handleAction}
            processed={processed}
          />
        )}
        
        {/* Mode Challenge */}
        {currentMode === 'challenge' && (
          <ChallengeMode
            mails={data.mails}
            initialCount={challengeInitialCount}
            onAction={handleAction}
            onComplete={completeChallenge}
          />
        )}
      </main>

      {/* Panel détail mail */}
      <Panel isOpen={!!selectedMail && currentMode === 'dashboard'} onClose={() => setSelectedMail(null)} title="Détail du mail">
        {selectedMail && (
          <div className="mail-detail">
            <div className="mail-detail__header">
              <Badge style={{ background: CATEGORIES[selectedMail.category]?.color }}>
                {CATEGORIES[selectedMail.category]?.icon} {CATEGORIES[selectedMail.category]?.label}
              </Badge>
            </div>
            <h3>{selectedMail.subject}</h3>
            <div className="mail-detail__from">
              <strong>{selectedMail.from.name}</strong>
              <span>{selectedMail.from.email}</span>
              <span>{formatRelativeDate(selectedMail.receivedAt)}</span>
            </div>
            <div className="mail-detail__body">{selectedMail.body}</div>
            <div className="mail-detail__actions">
              <button className="btn btn--primary" onClick={() => handleReply(selectedMail)}>↩️ Répondre</button>
              <button className="btn btn--secondary" onClick={() => { setSnoozeTarget(selectedMail); setShowSnoozeModal(true); }}>⏰ Reporter</button>
              <button className="btn btn--success" onClick={() => { handleAction(selectedMail.id, 'archive'); setSelectedMail(null); }}>✓ Archiver</button>
            </div>
          </div>
        )}
      </Panel>

      {/* Panel réponse */}
      <Panel isOpen={showReplyPanel} onClose={() => setShowReplyPanel(false)} title="Répondre">
        {selectedMail && (
          <div className="mail-reply">
            <div className="mail-reply__to">
              <span>À :</span>
              <span>{selectedMail.from.name} &lt;{selectedMail.from.email}&gt;</span>
            </div>
            <div className="mail-reply__templates">
              <span>Templates :</span>
              {data.templates.map(t => (
                <button key={t.id} className="mail-reply__template" onClick={() => insertTemplate(t)}>
                  {t.name}
                </button>
              ))}
            </div>
            <textarea
              className="form-textarea"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Votre réponse..."
              rows={8}
            />
            <div className="form-actions">
              <button className="btn btn--secondary" onClick={() => setShowReplyPanel(false)}>Annuler</button>
              <button className="btn btn--primary" onClick={sendReply} disabled={!replyText.trim()}>
                📤 Envoyer
              </button>
            </div>
          </div>
        )}
      </Panel>

      {/* Modal Snooze */}
      <Modal isOpen={showSnoozeModal} onClose={() => setShowSnoozeModal(false)} title="⏰ Reporter ce mail" size="small">
        <div className="snooze-options">
          {SNOOZE_OPTIONS.map(option => (
            <button key={option.id} className="snooze-option" onClick={() => handleSnooze(option)}>
              <span>⏰</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
