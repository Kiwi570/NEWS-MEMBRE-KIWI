import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../../App'
import { useToast, Modal, Panel, ConfirmDialog, EmptyState, Tabs, Badge } from '../UI/index.jsx'
import { formatCurrency, formatDate, generateId } from '../../utils/helpers'
import '../../styles/Compta/Compta.css'

// Constantes
const PERIODS = [
  { id: 'month', label: 'Ce mois' },
  { id: 'quarter', label: 'Ce trimestre' },
  { id: 'year', label: 'Cette année' },
  { id: 'all', label: 'Tout' }
]

const INVOICE_STATUS = {
  draft: { label: 'Brouillon', color: '#888' },
  sent: { label: 'Envoyé', color: '#FFA500' },
  accepted: { label: 'Accepté', color: '#9ACD32' },
  rejected: { label: 'Refusé', color: '#FF6B6B' },
  paid: { label: 'Payé', color: '#4ECDC4' },
  overdue: { label: 'En retard', color: '#FF6B6B' }
}

// Filtrer par période
const filterByPeriod = (items, period, dateField = 'date') => {
  if (period === 'all') return items
  
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfQuarter = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  
  let startDate
  switch (period) {
    case 'month': startDate = startOfMonth; break
    case 'quarter': startDate = startOfQuarter; break
    case 'year': startDate = startOfYear; break
    default: return items
  }
  
  return items.filter(item => new Date(item[dateField]) >= startDate)
}

// Composant Arbre de Profit
function ProfitTree({ profit, objective }) {
  const percentage = objective ? Math.min(100, (profit / objective) * 100) : 0
  const treeLevel = Math.min(5, Math.floor(Math.abs(profit) / 1000))
  const isPositive = profit >= 0
  
  return (
    <div className="profit-tree">
      <div className="profit-tree__visual">
        <motion.div
          className="profit-tree__emoji"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{ fontSize: `${60 + treeLevel * 15}px` }}
        >
          {isPositive ? '🌳' : '🥀'}
        </motion.div>
        <div className="profit-tree__ground">
          {[...Array(5)].map((_, i) => (
            <span key={i} style={{ opacity: i < treeLevel ? 1 : 0.2 }}>🌱</span>
          ))}
        </div>
      </div>
      <div className="profit-tree__info">
        <span className="profit-tree__label">Profit</span>
        <span className={`profit-tree__value ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : ''}{formatCurrency(profit)}
        </span>
        {objective > 0 && (
          <div className="profit-tree__objective">
            <div className="profit-tree__progress">
              <motion.div 
                className="profit-tree__progress-bar"
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <span>{Math.round(percentage)}% de l'objectif ({formatCurrency(objective)})</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Modal Transaction
function TransactionModal({ isOpen, onClose, onSave, transaction = null, categories }) {
  const [form, setForm] = useState({
    type: 'income',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    if (transaction) {
      setForm({
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        description: transaction.description,
        date: transaction.date.split('T')[0]
      })
    } else {
      setForm({
        type: 'income',
        amount: '',
        category: categories.income[0] || '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      })
    }
  }, [transaction, isOpen])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.amount || !form.description) return
    onSave({
      ...form,
      amount: parseFloat(form.amount),
      date: new Date(form.date).toISOString()
    })
    onClose()
  }

  const currentCategories = form.type === 'income' ? categories.income : categories.expense

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={transaction ? 'Modifier' : '💰 Nouvelle transaction'}>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Type</label>
          <div className="transaction-type-toggle">
            <button
              type="button"
              className={`transaction-type-btn ${form.type === 'income' ? 'active income' : ''}`}
              onClick={() => setForm({ ...form, type: 'income', category: categories.income[0] })}
            >
              📈 Revenu
            </button>
            <button
              type="button"
              className={`transaction-type-btn ${form.type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setForm({ ...form, type: 'expense', category: categories.expense[0] })}
            >
              📉 Dépense
            </button>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Montant (€) *</label>
            <input
              type="number"
              className="form-input"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
              min="0"
              step="0.01"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Catégorie</label>
            <select
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {currentCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description *</label>
          <input
            type="text"
            className="form-input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Ex: Site web Client A"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            type="date"
            className="form-input"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className={`btn ${form.type === 'income' ? 'btn--success' : 'btn--danger'}`}>
            {transaction ? 'Enregistrer' : 'Ajouter'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Modal Devis/Facture
function InvoiceModal({ isOpen, onClose, onSave, invoice = null, type = 'quote', settings }) {
  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientCompany: '',
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    taxRate: settings.defaultTaxRate,
    notes: type === 'quote' ? settings.defaultNotes : ''
  })

  useEffect(() => {
    if (invoice) {
      setForm({
        clientName: invoice.clientName,
        clientEmail: invoice.clientEmail,
        clientCompany: invoice.clientCompany,
        items: invoice.items,
        taxRate: invoice.taxRate,
        notes: invoice.notes
      })
    } else {
      setForm({
        clientName: '',
        clientEmail: '',
        clientCompany: '',
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        taxRate: settings.defaultTaxRate,
        notes: type === 'quote' ? settings.defaultNotes : ''
      })
    }
  }, [invoice, isOpen, type])

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { description: '', quantity: 1, unitPrice: 0 }] })
  }

  const removeItem = (index) => {
    if (form.items.length > 1) {
      setForm({ ...form, items: form.items.filter((_, i) => i !== index) })
    }
  }

  const updateItem = (index, field, value) => {
    const newItems = [...form.items]
    newItems[index] = { ...newItems[index], [field]: field === 'description' ? value : parseFloat(value) || 0 }
    setForm({ ...form, items: newItems })
  }

  const subtotal = form.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
  const tax = subtotal * (form.taxRate / 100)
  const total = subtotal + tax

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.clientName || form.items.some(i => !i.description)) return
    onSave({
      ...form,
      subtotal,
      tax,
      total
    })
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={type === 'quote' ? '📝 Nouveau devis' : '🧾 Nouvelle facture'} size="large">
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nom du client *</label>
            <input
              type="text"
              className="form-input"
              value={form.clientName}
              onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={form.clientEmail}
              onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Entreprise</label>
          <input
            type="text"
            className="form-input"
            value={form.clientCompany}
            onChange={(e) => setForm({ ...form, clientCompany: e.target.value })}
          />
        </div>

        <div className="invoice-items">
          <label className="form-label">Lignes</label>
          {form.items.map((item, index) => (
            <div key={index} className="invoice-item-row">
              <input
                type="text"
                className="form-input"
                placeholder="Description"
                value={item.description}
                onChange={(e) => updateItem(index, 'description', e.target.value)}
              />
              <input
                type="number"
                className="form-input"
                placeholder="Qté"
                value={item.quantity}
                onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                min="1"
                style={{ width: '80px' }}
              />
              <input
                type="number"
                className="form-input"
                placeholder="Prix HT"
                value={item.unitPrice}
                onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                min="0"
                style={{ width: '120px' }}
              />
              <span className="invoice-item-total">{formatCurrency(item.quantity * item.unitPrice)}</span>
              <button type="button" className="btn btn--ghost btn--icon" onClick={() => removeItem(index)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn--secondary btn--sm" onClick={addItem}>
            + Ajouter une ligne
          </button>
        </div>

        <div className="invoice-totals">
          <div className="form-group" style={{ width: '120px' }}>
            <label className="form-label">TVA (%)</label>
            <input
              type="number"
              className="form-input"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: parseFloat(e.target.value) || 0 })}
              min="0"
              max="100"
            />
          </div>
          <div className="invoice-totals-summary">
            <div><span>Sous-total HT</span><span>{formatCurrency(subtotal)}</span></div>
            <div><span>TVA ({form.taxRate}%)</span><span>{formatCurrency(tax)}</span></div>
            <div className="invoice-total"><span>Total TTC</span><span>{formatCurrency(total)}</span></div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea
            className="form-textarea"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={3}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn--primary">
            {invoice ? 'Enregistrer' : 'Créer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Composant principal Compta
export default function Compta() {
  const { storage, notifications } = useApp()
  const toast = useToast()
  
  const [data, setData] = useState(() => storage.loadCompta())
  const [currentView, setCurrentView] = useState('dashboard')
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [showTransactionModal, setShowTransactionModal] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [invoiceType, setInvoiceType] = useState('quote')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [editingTransaction, setEditingTransaction] = useState(null)

  // Sauvegarder
  useEffect(() => {
    storage.saveCompta(data)
  }, [data])

  // Filtrer par période
  const filteredTransactions = useMemo(() => {
    return filterByPeriod(data.transactions, selectedPeriod, 'date')
  }, [data.transactions, selectedPeriod])

  // Stats
  const stats = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    return { income, expense, profit: income - expense }
  }, [filteredTransactions])

  // Ajouter une transaction
  const addTransaction = (formData) => {
    const newTransaction = {
      id: generateId(),
      ...formData
    }
    setData(prev => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions]
    }))
    toast.success(`${formData.type === 'income' ? '📈' : '📉'} Transaction ajoutée !`)
  }

  // Créer un devis/facture
  const createInvoice = (formData) => {
    const isQuote = invoiceType === 'quote'
    const prefix = isQuote ? data.settings.quotePrefix : data.settings.invoicePrefix
    const number = isQuote ? data.settings.nextQuoteNumber : data.settings.nextInvoiceNumber
    
    const newInvoice = {
      id: generateId(),
      type: invoiceType,
      number: `${prefix}-${new Date().getFullYear()}-${String(number).padStart(3, '0')}`,
      status: 'draft',
      ...formData,
      createdAt: new Date().toISOString()
    }
    
    setData(prev => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      settings: {
        ...prev.settings,
        [isQuote ? 'nextQuoteNumber' : 'nextInvoiceNumber']: number + 1
      }
    }))
    
    toast.success(`${isQuote ? '📝 Devis' : '🧾 Facture'} créé(e) !`)
  }

  // Changer le statut d'une facture
  const updateInvoiceStatus = (invoiceId, newStatus) => {
    const invoice = data.invoices.find(i => i.id === invoiceId)
    
    setData(prev => ({
      ...prev,
      invoices: prev.invoices.map(inv =>
        inv.id === invoiceId
          ? { ...inv, status: newStatus, ...(newStatus === 'paid' ? { paidAt: new Date().toISOString() } : {}) }
          : inv
      )
    }))

    // Si payé, créer une transaction automatiquement
    if (newStatus === 'paid' && invoice) {
      addTransaction({
        type: 'income',
        amount: invoice.total,
        category: 'Facture',
        description: `${invoice.number} - ${invoice.clientName}`,
        date: new Date().toISOString()
      })
      notifications.addNotification({
        icon: '💰',
        message: `Facture ${invoice.number} payée (${formatCurrency(invoice.total)})`
      })
    }
    
    toast.success(`Statut mis à jour`)
  }

  // Convertir devis en facture
  const convertToInvoice = (quoteId) => {
    const quote = data.invoices.find(i => i.id === quoteId)
    if (!quote) return

    const invoiceNumber = data.settings.nextInvoiceNumber
    const newInvoice = {
      ...quote,
      id: generateId(),
      type: 'invoice',
      number: `${data.settings.invoicePrefix}-${new Date().getFullYear()}-${String(invoiceNumber).padStart(3, '0')}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      fromQuote: quote.number
    }

    setData(prev => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices.map(inv => 
        inv.id === quoteId ? { ...inv, status: 'accepted' } : inv
      )],
      settings: {
        ...prev.settings,
        nextInvoiceNumber: invoiceNumber + 1
      }
    }))

    toast.success(`Devis converti en facture ${newInvoice.number}`)
  }

  // Supprimer une transaction
  const deleteTransaction = (transactionId) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== transactionId)
    }))
    toast.success('Transaction supprimée')
  }

  const viewTabs = [
    { id: 'dashboard', label: 'Tableau de bord', icon: '📊' },
    { id: 'invoices', label: 'Devis & Factures', icon: '🧾', count: data.invoices.length }
  ]

  return (
    <div className="compta">
      {/* Subheader */}
      <div className="compta__subheader">
        <div className="compta__subheader-left">
          <div className="compta__title">
            <span>💰</span>
            <span>Ma Comptabilité</span>
          </div>
          <Tabs tabs={viewTabs} activeTab={currentView} onTabChange={setCurrentView} />
        </div>

        <div className="compta__subheader-right">
          {currentView === 'dashboard' && (
            <>
              <div className="compta__period-selector">
                {PERIODS.map(period => (
                  <button
                    key={period.id}
                    className={`compta__period-btn ${selectedPeriod === period.id ? 'active' : ''}`}
                    onClick={() => setSelectedPeriod(period.id)}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
              <button className="btn btn--success" onClick={() => setShowTransactionModal(true)}>
                + Transaction
              </button>
            </>
          )}
          {currentView === 'invoices' && (
            <>
              <button className="btn btn--secondary" onClick={() => { setInvoiceType('quote'); setShowInvoiceModal(true); }}>
                📝 Nouveau devis
              </button>
              <button className="btn btn--primary" onClick={() => { setInvoiceType('invoice'); setShowInvoiceModal(true); }}>
                🧾 Nouvelle facture
              </button>
            </>
          )}
        </div>
      </div>

      <main className="compta__main">
        {/* Vue Dashboard */}
        {currentView === 'dashboard' && (
          <>
            <div className="compta__dashboard-grid">
              <div className="compta__profit-card">
                <ProfitTree profit={stats.profit} objective={data.objectives.monthly} />
              </div>

              <div className="compta__kpis">
                <motion.div className="compta__kpi-card compta__kpi-card--income" whileHover={{ y: -4 }}>
                  <span className="compta__kpi-icon">📈</span>
                  <div className="compta__kpi-info">
                    <span className="compta__kpi-value">+{formatCurrency(stats.income)}</span>
                    <span className="compta__kpi-label">Revenus</span>
                  </div>
                </motion.div>
                <motion.div className="compta__kpi-card compta__kpi-card--expense" whileHover={{ y: -4 }}>
                  <span className="compta__kpi-icon">📉</span>
                  <div className="compta__kpi-info">
                    <span className="compta__kpi-value">-{formatCurrency(stats.expense)}</span>
                    <span className="compta__kpi-label">Dépenses</span>
                  </div>
                </motion.div>
                <motion.div className="compta__kpi-card" whileHover={{ y: -4 }}>
                  <span className="compta__kpi-icon">🧾</span>
                  <div className="compta__kpi-info">
                    <span className="compta__kpi-value">{filteredTransactions.length}</span>
                    <span className="compta__kpi-label">Transactions</span>
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="compta__transactions">
              <div className="compta__transactions-header">
                <h3>Dernières transactions</h3>
              </div>
              {filteredTransactions.length === 0 ? (
                <EmptyState
                  icon="💸"
                  title="Aucune transaction"
                  description="Ajoutez votre première transaction pour commencer"
                  action={{ label: 'Ajouter', onClick: () => setShowTransactionModal(true) }}
                />
              ) : (
                <div className="compta__transactions-list">
                  <AnimatePresence>
                    {filteredTransactions.slice(0, 10).map(t => (
                      <motion.div
                        key={t.id}
                        className={`compta__transaction compta__transaction--${t.type}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        whileHover={{ x: 4 }}
                      >
                        <div className="compta__transaction-icon">
                          {t.type === 'income' ? '💚' : '💸'}
                        </div>
                        <div className="compta__transaction-info">
                          <span className="compta__transaction-desc">{t.description}</span>
                          <span className="compta__transaction-meta">
                            {t.category} • {formatDate(t.date)}
                          </span>
                        </div>
                        <div className={`compta__transaction-amount compta__transaction-amount--${t.type}`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </div>
                        <button
                          className="compta__transaction-delete"
                          onClick={() => deleteTransaction(t.id)}
                          title="Supprimer"
                        >
                          🗑️
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </>
        )}

        {/* Vue Devis & Factures */}
        {currentView === 'invoices' && (
          <div className="compta__invoices">
            <div className="compta__invoices-stats">
              <div className="compta__invoice-stat">
                <span>📝</span>
                <span>{data.invoices.filter(i => i.type === 'quote').length} devis</span>
              </div>
              <div className="compta__invoice-stat">
                <span>🧾</span>
                <span>{data.invoices.filter(i => i.type === 'invoice').length} factures</span>
              </div>
              <div className="compta__invoice-stat">
                <span>⏳</span>
                <span>{data.invoices.filter(i => i.status === 'sent').length} en attente</span>
              </div>
              <div className="compta__invoice-stat">
                <span>✅</span>
                <span>{data.invoices.filter(i => i.status === 'paid').length} payées</span>
              </div>
            </div>

            {data.invoices.length === 0 ? (
              <EmptyState
                icon="🧾"
                title="Aucun document"
                description="Créez votre premier devis ou facture"
              />
            ) : (
              <div className="compta__invoices-grid">
                {data.invoices.map(invoice => {
                  const status = INVOICE_STATUS[invoice.status]
                  return (
                    <motion.div
                      key={invoice.id}
                      className="compta__invoice-card"
                      whileHover={{ y: -4 }}
                      onClick={() => setSelectedInvoice(invoice)}
                    >
                      <div className="compta__invoice-header">
                        <span className="compta__invoice-type">
                          {invoice.type === 'quote' ? '📝' : '🧾'}
                        </span>
                        <span className="compta__invoice-number">{invoice.number}</span>
                        <Badge
                          variant={invoice.status === 'paid' ? 'success' : invoice.status === 'draft' ? 'default' : 'warning'}
                        >
                          {status.label}
                        </Badge>
                      </div>
                      <div className="compta__invoice-client">{invoice.clientName}</div>
                      <div className="compta__invoice-company">{invoice.clientCompany}</div>
                      <div className="compta__invoice-footer">
                        <span className="compta__invoice-date">{formatDate(invoice.createdAt)}</span>
                        <span className="compta__invoice-total">{formatCurrency(invoice.total)}</span>
                      </div>
                      <div className="compta__invoice-actions">
                        {invoice.type === 'quote' && invoice.status !== 'accepted' && (
                          <button
                            className="btn btn--sm btn--primary"
                            onClick={(e) => { e.stopPropagation(); convertToInvoice(invoice.id); }}
                          >
                            → Facture
                          </button>
                        )}
                        {invoice.type === 'invoice' && invoice.status !== 'paid' && (
                          <button
                            className="btn btn--sm btn--success"
                            onClick={(e) => { e.stopPropagation(); updateInvoiceStatus(invoice.id, 'paid'); }}
                          >
                            ✓ Payée
                          </button>
                        )}
                        {invoice.status === 'draft' && (
                          <button
                            className="btn btn--sm btn--secondary"
                            onClick={(e) => { e.stopPropagation(); updateInvoiceStatus(invoice.id, 'sent'); }}
                          >
                            📤 Envoyer
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => { setShowTransactionModal(false); setEditingTransaction(null); }}
        onSave={addTransaction}
        transaction={editingTransaction}
        categories={data.categories}
      />

      <InvoiceModal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        onSave={createInvoice}
        type={invoiceType}
        settings={data.settings}
      />

      {/* Panel détail facture */}
      <Panel
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice ? `${selectedInvoice.type === 'quote' ? 'Devis' : 'Facture'} ${selectedInvoice.number}` : ''}
      >
        {selectedInvoice && (
          <div className="invoice-detail">
            <div className="invoice-detail__status">
              <Badge variant={selectedInvoice.status === 'paid' ? 'success' : 'warning'}>
                {INVOICE_STATUS[selectedInvoice.status]?.label}
              </Badge>
            </div>

            <div className="invoice-detail__section">
              <h4>Client</h4>
              <p><strong>{selectedInvoice.clientName}</strong></p>
              <p>{selectedInvoice.clientCompany}</p>
              <p>{selectedInvoice.clientEmail}</p>
            </div>

            <div className="invoice-detail__section">
              <h4>Lignes</h4>
              <table className="invoice-detail__table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Qté</th>
                    <th>Prix</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items.map((item, i) => (
                    <tr key={i}>
                      <td>{item.description}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{formatCurrency(item.quantity * item.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="invoice-detail__totals">
              <div><span>Sous-total HT</span><span>{formatCurrency(selectedInvoice.subtotal)}</span></div>
              <div><span>TVA ({selectedInvoice.taxRate}%)</span><span>{formatCurrency(selectedInvoice.tax)}</span></div>
              <div className="invoice-detail__total">
                <span>Total TTC</span><span>{formatCurrency(selectedInvoice.total)}</span>
              </div>
            </div>

            {selectedInvoice.notes && (
              <div className="invoice-detail__section">
                <h4>Notes</h4>
                <p>{selectedInvoice.notes}</p>
              </div>
            )}

            <div className="invoice-detail__actions">
              {selectedInvoice.type === 'quote' && selectedInvoice.status !== 'accepted' && (
                <button className="btn btn--primary" onClick={() => { convertToInvoice(selectedInvoice.id); setSelectedInvoice(null); }}>
                  Convertir en facture
                </button>
              )}
              {selectedInvoice.type === 'invoice' && selectedInvoice.status !== 'paid' && (
                <button className="btn btn--success" onClick={() => { updateInvoiceStatus(selectedInvoice.id, 'paid'); setSelectedInvoice(null); }}>
                  ✓ Marquer payée
                </button>
              )}
            </div>
          </div>
        )}
      </Panel>
    </div>
  )
}
