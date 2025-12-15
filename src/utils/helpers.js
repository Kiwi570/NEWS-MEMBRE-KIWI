// Fonctions utilitaires

// Formater un montant en euros
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount)
}

// Formater une date
export const formatDate = (dateString, options = {}) => {
  const date = new Date(dateString)
  const defaultOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
  return date.toLocaleDateString('fr-FR', { ...defaultOptions, ...options })
}

// Formater une date relative
export const formatRelativeDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "À l'instant"
  if (diffMins < 60) return `${diffMins}min`
  if (diffHours < 24) return `${diffHours}h`
  if (diffDays < 7) return `${diffDays}j`
  return formatDate(dateString)
}

// Générer un ID unique
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Tronquer un texte
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Capitaliser la première lettre
export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// Obtenir les initiales
export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
}

// Filtrer par recherche
export const filterBySearch = (items, query, fields) => {
  if (!query) return items
  const lowerQuery = query.toLowerCase()
  return items.filter(item =>
    fields.some(field => {
      const value = item[field]
      return value && value.toString().toLowerCase().includes(lowerQuery)
    })
  )
}

// Trier un tableau
export const sortBy = (items, key, order = 'asc') => {
  return [...items].sort((a, b) => {
    const valA = a[key]
    const valB = b[key]
    if (valA < valB) return order === 'asc' ? -1 : 1
    if (valA > valB) return order === 'asc' ? 1 : -1
    return 0
  })
}

// Grouper par clé
export const groupBy = (items, key) => {
  return items.reduce((groups, item) => {
    const value = item[key]
    if (!groups[value]) groups[value] = []
    groups[value].push(item)
    return groups
  }, {})
}

// Calculer des stats
export const calculateStats = (items, valueKey) => {
  const values = items.map(item => item[valueKey] || 0)
  return {
    count: items.length,
    total: values.reduce((sum, val) => sum + val, 0),
    average: values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0,
    min: values.length > 0 ? Math.min(...values) : 0,
    max: values.length > 0 ? Math.max(...values) : 0
  }
}

// Debounce
export const debounce = (func, wait) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Deep clone
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}

// Vérifier si un objet est vide
export const isEmpty = (obj) => {
  if (!obj) return true
  if (Array.isArray(obj)) return obj.length === 0
  if (typeof obj === 'object') return Object.keys(obj).length === 0
  return false
}

// Couleurs pour les catégories
export const getCategoryColor = (category) => {
  const colors = {
    urgent: '#FF6B6B',
    client: '#9ACD32',
    newsletter: '#66D9EF',
    networking: '#FFA500',
    spam: '#888888',
    invoice: '#4ECDC4',
    default: '#C7CEEA'
  }
  return colors[category] || colors.default
}

// Icônes pour les catégories mail
export const getCategoryIcon = (category) => {
  const icons = {
    urgent: '🔥',
    client: '💼',
    newsletter: '📰',
    networking: '🤝',
    spam: '🗑️',
    invoice: '🧾',
    default: '📧'
  }
  return icons[category] || icons.default
}
