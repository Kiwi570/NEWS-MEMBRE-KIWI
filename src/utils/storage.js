// Utilitaires de stockage localStorage

const STORAGE_KEYS = {
  CRM: 'ptitKiwi_crm',
  COMPTA: 'ptitKiwi_compta',
  EDITOR: 'ptitKiwi_editor',
  MAIL: 'ptitKiwi_mail',
  USER: 'ptitKiwi_user',
  NOTIFICATIONS: 'ptitKiwi_notifications'
}

// Charger des données depuis localStorage
export const loadData = (key, defaultValue = null) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : defaultValue
  } catch (error) {
    console.error(`Erreur chargement ${key}:`, error)
    return defaultValue
  }
}

// Sauvegarder des données dans localStorage
export const saveData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error(`Erreur sauvegarde ${key}:`, error)
    return false
  }
}

// Supprimer des données
export const removeData = (key) => {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`Erreur suppression ${key}:`, error)
    return false
  }
}

// Helpers spécifiques par module
export const storage = {
  // CRM
  loadCRM: () => loadData(STORAGE_KEYS.CRM, {
    clients: [],
    contacts: [],
    wonClients: [],
    lostClients: [],
    tags: ['VIP', 'Urgent', 'À relancer', 'En attente']
  }),
  saveCRM: (data) => saveData(STORAGE_KEYS.CRM, data),

  // Compta
  loadCompta: () => loadData(STORAGE_KEYS.COMPTA, {
    transactions: [],
    invoices: [],
    categories: {
      income: ['Facture', 'Prestation', 'Autre'],
      expense: ['Logiciel', 'Matériel', 'Abonnement', 'Déplacement', 'Autre']
    },
    settings: {
      quotePrefix: 'DEVIS',
      invoicePrefix: 'FACT',
      nextQuoteNumber: 1,
      nextInvoiceNumber: 1,
      defaultTaxRate: 20,
      companyName: '',
      companyAddress: '',
      companyEmail: '',
      companyPhone: '',
      companySiret: '',
      defaultNotes: 'Devis valable 30 jours.'
    },
    objectives: {
      monthly: 5000
    }
  }),
  saveCompta: (data) => saveData(STORAGE_KEYS.COMPTA, data),

  // Éditeur
  loadEditor: () => loadData(STORAGE_KEYS.EDITOR, {
    projects: [],
    currentProject: null
  }),
  saveEditor: (data) => saveData(STORAGE_KEYS.EDITOR, data),

  // Mail
  loadMail: () => loadData(STORAGE_KEYS.MAIL, {
    mails: [],
    archived: [],
    trash: [],
    snoozed: [],
    templates: [
      { id: 1, name: 'Accusé réception', content: 'Bien reçu, je reviens vers vous rapidement !' },
      { id: 2, name: 'Proposer RDV', content: 'Je suis disponible {date}. Cela vous convient-il ?' },
      { id: 3, name: 'Confirmation', content: "C'est noté ! À très bientôt." },
      { id: 4, name: 'Refus poli', content: 'Merci pour votre proposition mais je ne suis pas disponible actuellement.' }
    ],
    stats: {
      totalProcessed: 0,
      todayProcessed: 0,
      streak: 0,
      bestStreak: 0,
      bestTime: null,
      achievements: []
    }
  }),
  saveMail: (data) => saveData(STORAGE_KEYS.MAIL, data),

  // User
  loadUser: () => loadData(STORAGE_KEYS.USER, {
    name: '',
    email: '',
    company: '',
    logo: null,
    onboarded: false
  }),
  saveUser: (data) => saveData(STORAGE_KEYS.USER, data),

  // Notifications
  loadNotifications: () => loadData(STORAGE_KEYS.NOTIFICATIONS, []),
  saveNotifications: (data) => saveData(STORAGE_KEYS.NOTIFICATIONS, data)
}

export default storage
