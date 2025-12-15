import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { useApp } from '../../App'
import { useToast, Modal, Panel, ConfirmDialog, EmptyState, SearchInput, Tabs, Badge } from '../UI/index.jsx'
import { formatCurrency, formatDate, formatRelativeDate, generateId, filterBySearch } from '../../utils/helpers'
import '../../styles/CRM/CRM.css'

// Constantes
const STAGES = [
  { id: 'seed', name: 'Graines', icon: '🌱', color: '#9ACD32' },
  { id: 'sprout', name: 'Pousses', icon: '🌿', color: '#32CD32' },
  { id: 'flower', name: 'En fleur', icon: '🌸', color: '#FF6B9D' },
  { id: 'fruit', name: 'Fruits', icon: '🍊', color: '#FFA500' }
]

const PROJECT_TYPES = [
  { id: 'site-vitrine', label: 'Site vitrine', icon: '🌐' },
  { id: 'e-commerce', label: 'E-commerce', icon: '🛒' },
  { id: 'refonte', label: 'Refonte', icon: '🔄' },
  { id: 'application', label: 'Application', icon: '📱' },
  { id: 'autre', label: 'Autre', icon: '📦' }
]

const NOTE_TYPES = [
  { id: 'note', label: 'Note', icon: '📝' },
  { id: 'call', label: 'Appel', icon: '📞' },
  { id: 'email', label: 'Email', icon: '📧' },
  { id: 'rdv', label: 'RDV', icon: '📅' },
  { id: 'relance', label: 'Relance', icon: '🔔' }
]

// Composant carte client
function ClientCard({ client, onClick, onStageChange, onTogglePriority }) {
  const stage = STAGES.find(s => s.id === client.stage)
  
  return (
    <motion.div
      className={`client-card ${client.priority ? 'client-card--priority' : ''}`}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
    >
      {client.priority && <div className="client-card__priority-badge">⭐</div>}
      <div className="client-card__header">
        <span className="client-card__name">{client.name}</span>
        <button 
          className="client-card__star"
          onClick={(e) => { e.stopPropagation(); onTogglePriority(client.id); }}
        >
          {client.priority ? '⭐' : '☆'}
        </button>
      </div>
      <div className="client-card__company">{client.company}</div>
      <div className="client-card__value">{formatCurrency(client.value)}</div>
      {client.tags?.length > 0 && (
        <div className="client-card__tags">
          {client.tags.slice(0, 2).map(tag => (
            <Badge key={tag} size="small">{tag}</Badge>
          ))}
        </div>
      )}
      <div className="client-card__footer">
        <span className="client-card__date">
          {formatRelativeDate(client.lastContact)}
        </span>
        <div className="client-card__stage-btns">
          {STAGES.filter(s => s.id !== client.stage).slice(0, 2).map(s => (
            <button
              key={s.id}
              onClick={(e) => { e.stopPropagation(); onStageChange(client.id, s.id); }}
              title={`Déplacer vers ${s.name}`}
            >
              {s.icon}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// Modal d'ajout/édition client
function ClientModal({ isOpen, onClose, onSave, client = null, contacts = [] }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    projectType: 'site-vitrine',
    value: '',
    note: ''
  })
  const [fromContact, setFromContact] = useState('')

  useEffect(() => {
    if (client) {
      setForm({
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        company: client.company || '',
        projectType: client.projectType || 'site-vitrine',
        value: client.value || '',
        note: ''
      })
    } else {
      setForm({ name: '', email: '', phone: '', company: '', projectType: 'site-vitrine', value: '', note: '' })
    }
    setFromContact('')
  }, [client, isOpen])

  const handleContactSelect = (contactId) => {
    const contact = contacts.find(c => c.id === contactId)
    if (contact) {
      setForm(prev => ({
        ...prev,
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || '',
        company: contact.company || ''
      }))
      setFromContact(contactId)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({
      ...form,
      value: parseFloat(form.value) || 0,
      fromContactId: fromContact || null
    })
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={client ? 'Modifier le client' : '🌱 Nouveau client'}>
      <form onSubmit={handleSubmit}>
        {!client && contacts.length > 0 && (
          <div className="form-group">
            <label className="form-label">Depuis un contact existant</label>
            <select 
              className="form-select"
              value={fromContact}
              onChange={(e) => handleContactSelect(e.target.value)}
            >
              <option value="">— Nouveau contact —</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
              ))}
            </select>
          </div>
        )}
        
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nom *</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Marie Dupont"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Entreprise</label>
            <input
              type="text"
              className="form-input"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Ma Super Boîte"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="marie@exemple.fr"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Téléphone</label>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="06 12 34 56 78"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Type de projet</label>
            <select
              className="form-select"
              value={form.projectType}
              onChange={(e) => setForm({ ...form, projectType: e.target.value })}
            >
              {PROJECT_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.icon} {type.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Valeur estimée (€)</label>
            <input
              type="number"
              className="form-input"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder="2500"
              min="0"
            />
          </div>
        </div>

        {!client && (
          <div className="form-group">
            <label className="form-label">Note initiale</label>
            <textarea
              className="form-textarea"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Contexte du premier contact..."
              rows={3}
            />
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn--success">
            {client ? 'Enregistrer' : '🌱 Planter ce client'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Panel détail client
function ClientDetailPanel({ client, isOpen, onClose, onUpdate, onDelete, onAddNote, onMarkWon, onMarkLost }) {
  const [newNote, setNewNote] = useState('')
  const [noteType, setNoteType] = useState('note')
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    if (client) {
      setEditForm({
        name: client.name,
        email: client.email,
        phone: client.phone,
        company: client.company,
        projectType: client.projectType,
        value: client.value
      })
    }
  }, [client])

  if (!client) return null

  const stage = STAGES.find(s => s.id === client.stage)

  const handleAddNote = () => {
    if (!newNote.trim()) return
    onAddNote(client.id, newNote, noteType)
    setNewNote('')
    setNoteType('note')
  }

  const handleSaveEdit = () => {
    onUpdate(client.id, {
      ...editForm,
      value: parseFloat(editForm.value) || 0
    })
    setIsEditing(false)
  }

  return (
    <Panel isOpen={isOpen} onClose={onClose} title="Fiche client">
      <div className="client-detail">
        {/* En-tête */}
        <div className="client-detail__header">
          <div className="client-detail__avatar">
            {client.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
          </div>
          <div className="client-detail__info">
            {isEditing ? (
              <input
                type="text"
                className="form-input"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            ) : (
              <>
                <h3 className="client-detail__name">
                  {client.name}
                  {client.priority && <span>⭐</span>}
                </h3>
                <p className="client-detail__company">{client.company}</p>
              </>
            )}
          </div>
          <Badge variant={stage.id === 'fruit' ? 'success' : 'primary'}>
            {stage.icon} {stage.name}
          </Badge>
        </div>

        {/* Infos */}
        <div className="client-detail__section">
          <h4>Informations</h4>
          {isEditing ? (
            <div className="client-detail__edit-form">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input type="tel" className="form-input" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Entreprise</label>
                <input type="text" className="form-input" value={editForm.company} onChange={(e) => setEditForm({ ...editForm, company: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Valeur (€)</label>
                <input type="number" className="form-input" value={editForm.value} onChange={(e) => setEditForm({ ...editForm, value: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <button className="btn btn--secondary btn--sm" onClick={() => setIsEditing(false)}>Annuler</button>
                <button className="btn btn--primary btn--sm" onClick={handleSaveEdit}>Enregistrer</button>
              </div>
            </div>
          ) : (
            <div className="client-detail__infos">
              <div className="client-detail__info-row">
                <span>📧</span>
                <span>{client.email || '—'}</span>
              </div>
              <div className="client-detail__info-row">
                <span>📞</span>
                <span>{client.phone || '—'}</span>
              </div>
              <div className="client-detail__info-row">
                <span>💰</span>
                <span>{formatCurrency(client.value)}</span>
              </div>
              <div className="client-detail__info-row">
                <span>📅</span>
                <span>Créé le {formatDate(client.createdAt)}</span>
              </div>
              <button className="btn btn--ghost btn--sm" onClick={() => setIsEditing(true)}>
                ✏️ Modifier
              </button>
            </div>
          )}
        </div>

        {/* Changer de stade */}
        <div className="client-detail__section">
          <h4>Faire évoluer</h4>
          <div className="client-detail__stages">
            {STAGES.map(s => (
              <button
                key={s.id}
                className={`client-detail__stage-btn ${client.stage === s.id ? 'active' : ''}`}
                onClick={() => onUpdate(client.id, { stage: s.id, lastContact: new Date().toISOString() })}
              >
                <span>{s.icon}</span>
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="client-detail__section">
          <h4>Historique ({client.notes?.length || 0})</h4>
          <div className="client-detail__add-note">
            <div className="client-detail__note-type">
              {NOTE_TYPES.map(type => (
                <button
                  key={type.id}
                  className={noteType === type.id ? 'active' : ''}
                  onClick={() => setNoteType(type.id)}
                  title={type.label}
                >
                  {type.icon}
                </button>
              ))}
            </div>
            <textarea
              className="form-textarea"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Ajouter une note..."
              rows={2}
            />
            <button className="btn btn--primary btn--sm" onClick={handleAddNote} disabled={!newNote.trim()}>
              Ajouter
            </button>
          </div>
          <div className="client-detail__notes">
            {(client.notes || []).map(note => {
              const type = NOTE_TYPES.find(t => t.id === note.type) || NOTE_TYPES[0]
              return (
                <div key={note.id} className="client-detail__note">
                  <span className="client-detail__note-icon">{type.icon}</span>
                  <div className="client-detail__note-content">
                    <p>{note.text}</p>
                    <span className="client-detail__note-date">{formatDate(note.date)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="client-detail__actions">
          <button className="btn btn--success" onClick={() => onMarkWon(client.id)}>
            🏆 Marquer gagné
          </button>
          <button className="btn btn--secondary" onClick={() => onMarkLost(client.id)}>
            ❌ Marquer perdu
          </button>
          <button className="btn btn--ghost" onClick={() => onDelete(client.id)}>
            🗑️ Supprimer
          </button>
        </div>
      </div>
    </Panel>
  )
}

// Composant principal CRM
export default function CRM() {
  const { storage, notifications } = useApp()
  const toast = useToast()
  
  const [data, setData] = useState(() => storage.loadCRM())
  const [searchQuery, setSearchQuery] = useState('')
  const [currentView, setCurrentView] = useState('kanban')
  const [selectedClient, setSelectedClient] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showContactsPanel, setShowContactsPanel] = useState(false)
  const [showWonPanel, setShowWonPanel] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  // Sauvegarder à chaque changement
  useEffect(() => {
    storage.saveCRM(data)
  }, [data])

  // Filtrer les clients
  const filteredClients = useMemo(() => {
    return filterBySearch(data.clients, searchQuery, ['name', 'company', 'email'])
  }, [data.clients, searchQuery])

  // Clients par stade
  const getClientsByStage = (stageId) => filteredClients.filter(c => c.stage === stageId)

  // Stats
  const stats = useMemo(() => {
    return STAGES.map(stage => ({
      ...stage,
      count: getClientsByStage(stage.id).length,
      value: getClientsByStage(stage.id).reduce((sum, c) => sum + (c.value || 0), 0)
    }))
  }, [filteredClients])

  // Ajouter un client
  const addClient = (formData) => {
    const newClient = {
      id: generateId(),
      ...formData,
      stage: 'seed',
      priority: false,
      tags: [],
      createdAt: new Date().toISOString(),
      lastContact: new Date().toISOString(),
      notes: formData.note ? [{
        id: generateId(),
        date: new Date().toISOString(),
        text: formData.note,
        type: 'note'
      }] : []
    }
    
    // Supprimer du carnet de contacts si vient de là
    let newContacts = data.contacts
    if (formData.fromContactId) {
      newContacts = data.contacts.filter(c => c.id !== formData.fromContactId)
    }
    
    setData(prev => ({
      ...prev,
      clients: [...prev.clients, newClient],
      contacts: newContacts
    }))
    
    toast.success(`🌱 ${newClient.name} a été planté !`)
    notifications.addNotification({
      icon: '🌱',
      message: `Nouveau client : ${newClient.name}`
    })
  }

  // Mettre à jour un client
  const updateClient = (clientId, updates) => {
    setData(prev => ({
      ...prev,
      clients: prev.clients.map(c => 
        c.id === clientId ? { ...c, ...updates, lastContact: new Date().toISOString() } : c
      )
    }))
    if (selectedClient?.id === clientId) {
      setSelectedClient(prev => ({ ...prev, ...updates }))
    }
  }

  // Changer le stade
  const changeStage = (clientId, newStage) => {
    updateClient(clientId, { stage: newStage })
    const client = data.clients.find(c => c.id === clientId)
    const stage = STAGES.find(s => s.id === newStage)
    toast.info(`${client?.name} → ${stage?.icon} ${stage?.name}`)
  }

  // Toggle priorité
  const togglePriority = (clientId) => {
    const client = data.clients.find(c => c.id === clientId)
    updateClient(clientId, { priority: !client?.priority })
  }

  // Ajouter une note
  const addNote = (clientId, text, type = 'note') => {
    const client = data.clients.find(c => c.id === clientId)
    if (!client) return
    
    const newNote = {
      id: generateId(),
      date: new Date().toISOString(),
      text,
      type
    }
    
    updateClient(clientId, {
      notes: [newNote, ...(client.notes || [])]
    })
    toast.success('Note ajoutée !')
  }

  // Marquer comme gagné
  const markAsWon = (clientId) => {
    const client = data.clients.find(c => c.id === clientId)
    if (!client) return
    
    const wonClient = {
      ...client,
      wonAt: new Date().toISOString(),
      status: 'won'
    }
    
    setData(prev => ({
      ...prev,
      clients: prev.clients.filter(c => c.id !== clientId),
      wonClients: [...prev.wonClients, wonClient]
    }))
    
    setSelectedClient(null)
    toast.success(`🏆 ${client.name} est un client gagné !`)
    notifications.addNotification({
      icon: '🏆',
      message: `Client gagné : ${client.name} (${formatCurrency(client.value)})`
    })
  }

  // Marquer comme perdu
  const markAsLost = (clientId) => {
    const client = data.clients.find(c => c.id === clientId)
    if (!client) return
    
    const lostContact = {
      id: generateId(),
      name: client.name,
      email: client.email,
      phone: client.phone,
      company: client.company,
      source: 'Ancien prospect',
      lostAt: new Date().toISOString(),
      previousValue: client.value,
      createdAt: client.createdAt
    }
    
    setData(prev => ({
      ...prev,
      clients: prev.clients.filter(c => c.id !== clientId),
      contacts: [...prev.contacts, lostContact]
    }))
    
    setSelectedClient(null)
    toast.info(`${client.name} a été déplacé dans les contacts`)
  }

  // Supprimer un client
  const deleteClient = (clientId) => {
    setData(prev => ({
      ...prev,
      clients: prev.clients.filter(c => c.id !== clientId)
    }))
    setSelectedClient(null)
    setConfirmDelete(null)
    toast.success('Client supprimé')
  }

  const viewTabs = [
    { id: 'kanban', label: 'Kanban', icon: '📋' },
    { id: 'list', label: 'Liste', icon: '📝' }
  ]

  return (
    <div className="crm">
      {/* Sous-header */}
      <div className="crm__subheader">
        <div className="crm__subheader-left">
          <div className="crm__title">
            <span>🌱</span>
            <span>Jardin de Clients</span>
          </div>
          <Tabs tabs={viewTabs} activeTab={currentView} onTabChange={setCurrentView} />
        </div>
        
        <div className="crm__subheader-center">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un client..."
          />
        </div>
        
        <div className="crm__subheader-right">
          <button className="btn btn--secondary btn--sm" onClick={() => setShowContactsPanel(true)}>
            👥 Contacts <Badge size="small">{data.contacts.length}</Badge>
          </button>
          <button className="btn btn--secondary btn--sm" onClick={() => setShowWonPanel(true)}>
            🏆 Gagnés <Badge variant="gold" size="small">{data.wonClients.length}</Badge>
          </button>
          <button className="btn btn--success" onClick={() => setShowAddModal(true)}>
            + Nouveau client
          </button>
        </div>
      </div>

      <main className="crm__main">
        {/* Stats */}
        <div className="crm__stats">
          {stats.map(stage => (
            <motion.div
              key={stage.id}
              className="crm__stat-card"
              whileHover={{ y: -4 }}
              style={{ borderLeftColor: stage.color }}
            >
              <span className="crm__stat-icon">{stage.icon}</span>
              <div className="crm__stat-info">
                <span className="crm__stat-count">{stage.count}</span>
                <span className="crm__stat-name">{stage.name}</span>
              </div>
              <span className="crm__stat-value">{formatCurrency(stage.value)}</span>
            </motion.div>
          ))}
        </div>

        {/* Vue Kanban */}
        {currentView === 'kanban' && (
          <div className="crm__kanban">
            {STAGES.map(stage => (
              <div key={stage.id} className="crm__column">
                <div className="crm__column-header" style={{ borderColor: stage.color }}>
                  <span>{stage.icon}</span>
                  <span>{stage.name}</span>
                  <Badge size="small">{getClientsByStage(stage.id).length}</Badge>
                </div>
                <div className="crm__column-content">
                  <AnimatePresence>
                    {getClientsByStage(stage.id).map(client => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onClick={() => setSelectedClient(client)}
                        onStageChange={changeStage}
                        onTogglePriority={togglePriority}
                      />
                    ))}
                  </AnimatePresence>
                  {getClientsByStage(stage.id).length === 0 && (
                    <div className="crm__column-empty">
                      <span>{stage.icon}</span>
                      <p>Aucun client</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Vue Liste */}
        {currentView === 'list' && (
          <div className="crm__list">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Entreprise</th>
                  <th>Stade</th>
                  <th>Valeur</th>
                  <th>Dernier contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map(client => {
                  const stage = STAGES.find(s => s.id === client.stage)
                  return (
                    <tr key={client.id} onClick={() => setSelectedClient(client)}>
                      <td>
                        <div className="crm__list-client">
                          {client.priority && <span>⭐</span>}
                          {client.name}
                        </div>
                      </td>
                      <td>{client.company}</td>
                      <td>
                        <Badge variant={stage.id === 'fruit' ? 'success' : 'default'}>
                          {stage.icon} {stage.name}
                        </Badge>
                      </td>
                      <td>{formatCurrency(client.value)}</td>
                      <td>{formatRelativeDate(client.lastContact)}</td>
                      <td>
                        <div className="crm__list-actions">
                          {STAGES.filter(s => s.id !== client.stage).slice(0, 2).map(s => (
                            <button
                              key={s.id}
                              onClick={(e) => { e.stopPropagation(); changeStage(client.id, s.id); }}
                              title={s.name}
                            >
                              {s.icon}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredClients.length === 0 && (
              <EmptyState
                icon="🌱"
                title="Aucun client"
                description="Commencez par planter votre premier client !"
                action={{ label: 'Ajouter un client', onClick: () => setShowAddModal(true) }}
              />
            )}
          </div>
        )}
      </main>

      {/* Modals et Panels */}
      <ClientModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={addClient}
        contacts={data.contacts}
      />

      <ClientDetailPanel
        client={selectedClient}
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        onUpdate={updateClient}
        onDelete={(id) => setConfirmDelete(id)}
        onAddNote={addNote}
        onMarkWon={markAsWon}
        onMarkLost={markAsLost}
      />

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => deleteClient(confirmDelete)}
        title="Supprimer ce client ?"
        message="Cette action est irréversible. Le client sera définitivement supprimé."
        confirmText="Supprimer"
        danger
      />

      {/* Panel Contacts */}
      <Panel isOpen={showContactsPanel} onClose={() => setShowContactsPanel(false)} title="👥 Carnet de contacts">
        <div className="contacts-panel">
          {data.contacts.length === 0 ? (
            <EmptyState icon="👥" title="Aucun contact" description="Les contacts non plantés apparaîtront ici" />
          ) : (
            <div className="contacts-list">
              {data.contacts.map(contact => (
                <div key={contact.id} className="contact-item">
                  <div className="contact-item__info">
                    <span className="contact-item__name">{contact.name}</span>
                    <span className="contact-item__company">{contact.company}</span>
                  </div>
                  <button
                    className="btn btn--success btn--sm"
                    onClick={() => {
                      addClient({
                        name: contact.name,
                        email: contact.email,
                        phone: contact.phone,
                        company: contact.company,
                        projectType: 'autre',
                        value: 0,
                        fromContactId: contact.id
                      })
                      setShowContactsPanel(false)
                    }}
                  >
                    🌱 Planter
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Panel>

      {/* Panel Gagnés */}
      <Panel isOpen={showWonPanel} onClose={() => setShowWonPanel(false)} title="🏆 Clients gagnés">
        <div className="won-panel">
          {data.wonClients.length === 0 ? (
            <EmptyState icon="🏆" title="Aucun client gagné" description="Vos succès apparaîtront ici" />
          ) : (
            <div className="won-list">
              {data.wonClients.map(client => (
                <div key={client.id} className="won-item">
                  <div className="won-item__info">
                    <span className="won-item__name">{client.name}</span>
                    <span className="won-item__company">{client.company}</span>
                    <span className="won-item__date">Gagné le {formatDate(client.wonAt)}</span>
                  </div>
                  <span className="won-item__value">{formatCurrency(client.value)}</span>
                </div>
              ))}
              <div className="won-total">
                <span>Total</span>
                <span>{formatCurrency(data.wonClients.reduce((sum, c) => sum + (c.value || 0), 0))}</span>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  )
}
