// Données de démonstration

export const DEMO_CLIENTS = [
  {
    id: 'client-1',
    name: 'Marie Dupont',
    email: 'marie@boulangerie.fr',
    phone: '06 12 34 56 78',
    company: 'Boulangerie du Coin',
    stage: 'seed',
    value: 1500,
    projectType: 'site-vitrine',
    priority: false,
    tags: ['Urgent'],
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    lastContact: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    notes: [
      { id: 'n1', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), text: 'Premier contact par email, intéressée par un site vitrine', type: 'email' }
    ]
  },
  {
    id: 'client-2',
    name: 'Jean Martin',
    email: 'jean@restaurant-legout.fr',
    phone: '06 98 76 54 32',
    company: 'Restaurant Le Goût',
    stage: 'sprout',
    value: 3500,
    projectType: 'e-commerce',
    priority: true,
    tags: ['VIP'],
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    lastContact: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    notes: [
      { id: 'n2', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), text: 'RDV prévu jeudi pour discuter du projet', type: 'rdv' },
      { id: 'n3', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), text: 'Très intéressé par la commande en ligne', type: 'call' }
    ]
  },
  {
    id: 'client-3',
    name: 'Sophie Bernard',
    email: 'sophie@agence-web.fr',
    phone: '07 11 22 33 44',
    company: 'Agence Web Plus',
    stage: 'flower',
    value: 5000,
    projectType: 'refonte',
    priority: false,
    tags: [],
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    lastContact: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    notes: [
      { id: 'n4', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), text: 'Devis envoyé, attend validation', type: 'email' }
    ]
  },
  {
    id: 'client-4',
    name: 'Pierre Durand',
    email: 'pierre@startup.io',
    phone: '06 55 44 33 22',
    company: 'Startup.io',
    stage: 'fruit',
    value: 8000,
    projectType: 'application',
    priority: true,
    tags: ['VIP', 'Urgent'],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    lastContact: new Date().toISOString(),
    notes: [
      { id: 'n5', date: new Date().toISOString(), text: 'Projet démarré ! Première livraison dans 2 semaines', type: 'note' }
    ]
  },
  {
    id: 'client-5',
    name: 'Alice Moreau',
    email: 'alice@fidele.fr',
    phone: '06 77 88 99 00',
    company: 'Client Fidèle SARL',
    stage: 'fruit',
    value: 2500,
    projectType: 'site-vitrine',
    priority: false,
    tags: [],
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    lastContact: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    notes: []
  }
]

export const DEMO_CONTACTS = [
  {
    id: 'contact-1',
    name: 'Lucas Petit',
    email: 'lucas@exemple.fr',
    phone: '06 11 11 11 11',
    company: 'Petit & Co',
    source: 'LinkedIn',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'contact-2',
    name: 'Emma Garcia',
    email: 'emma@design.fr',
    phone: '06 22 22 22 22',
    company: 'Studio Design',
    source: 'Recommandation',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const DEMO_WON_CLIENTS = [
  {
    id: 'won-1',
    name: 'Thomas Leroy',
    email: 'thomas@success.fr',
    company: 'Success Corp',
    value: 4500,
    projectType: 'site-vitrine',
    wonAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const DEMO_TRANSACTIONS = [
  {
    id: 'trans-1',
    type: 'income',
    amount: 2500,
    category: 'Facture',
    description: 'Site web - Client A',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    clientId: 'client-4'
  },
  {
    id: 'trans-2',
    type: 'expense',
    amount: 120,
    category: 'Abonnement',
    description: 'Hébergement web OVH',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-3',
    type: 'income',
    amount: 1500,
    category: 'Prestation',
    description: 'Maintenance mensuelle - Client B',
    date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-4',
    type: 'expense',
    amount: 50,
    category: 'Logiciel',
    description: 'Licence Figma',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-5',
    type: 'income',
    amount: 3500,
    category: 'Facture',
    description: 'E-commerce - Restaurant Le Goût',
    date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    clientId: 'client-2'
  },
  {
    id: 'trans-6',
    type: 'expense',
    amount: 35,
    category: 'Abonnement',
    description: 'Notion Pro',
    date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const DEMO_INVOICES = [
  {
    id: 'inv-1',
    type: 'invoice',
    number: 'FACT-2024-001',
    status: 'paid',
    clientName: 'Thomas Leroy',
    clientEmail: 'thomas@success.fr',
    clientCompany: 'Success Corp',
    items: [
      { description: 'Création site vitrine', quantity: 1, unitPrice: 3500 },
      { description: 'Formation CMS', quantity: 2, unitPrice: 500 }
    ],
    taxRate: 20,
    subtotal: 4500,
    tax: 900,
    total: 5400,
    notes: 'Merci pour votre confiance !',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    paidAt: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'inv-2',
    type: 'quote',
    number: 'DEVIS-2024-001',
    status: 'sent',
    clientName: 'Sophie Bernard',
    clientEmail: 'sophie@agence-web.fr',
    clientCompany: 'Agence Web Plus',
    items: [
      { description: 'Refonte site web', quantity: 1, unitPrice: 4000 },
      { description: 'SEO de base', quantity: 1, unitPrice: 1000 }
    ],
    taxRate: 20,
    subtotal: 5000,
    tax: 1000,
    total: 6000,
    notes: 'Devis valable 30 jours',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const DEMO_MAILS = [
  {
    id: 'mail-1',
    from: { email: 'marie@boulangerie.fr', name: 'Marie Dupont' },
    subject: 'Urgent - Validation du devis',
    body: "Bonjour,\n\nJ'ai bien reçu votre devis et j'aimerais qu'on en discute rapidement.\n\nPouvez-vous me rappeler aujourd'hui ?\n\nCordialement,\nMarie",
    preview: "J'ai bien reçu votre devis et j'aimerais qu'on en discute...",
    receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    category: 'urgent',
    priority: 'high',
    isRead: false,
    isStarred: false,
    crmClientId: 'client-1'
  },
  {
    id: 'mail-2',
    from: { email: 'jean@restaurant-legout.fr', name: 'Jean Martin' },
    subject: 'RE: Projet e-commerce',
    body: "Merci pour votre proposition !\n\nLe design me plaît beaucoup. J'ai quelques questions concernant les délais.\n\nPouvons-nous prévoir un appel cette semaine ?\n\nJean",
    preview: 'Le design me plaît beaucoup. Questions sur les délais...',
    receivedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    category: 'client',
    priority: 'normal',
    isRead: false,
    isStarred: true,
    crmClientId: 'client-2'
  },
  {
    id: 'mail-3',
    from: { email: 'newsletter@techcrunch.com', name: 'TechCrunch' },
    subject: 'Les 10 startups à suivre en 2025',
    body: "Cette semaine dans notre newsletter :\n\n• Les startups qui vont révolutionner le marché\n• Les dernières levées de fonds\n• Interview exclusive...",
    preview: 'Les startups qui vont révolutionner le marché...',
    receivedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    category: 'newsletter',
    priority: 'low',
    isRead: false,
    isStarred: false
  },
  {
    id: 'mail-4',
    from: { email: 'sophie@agence-web.fr', name: 'Sophie Bernard' },
    subject: 'Collaboration possible ?',
    body: "Bonjour,\n\nJe suis tombée sur votre portfolio et je serais intéressée par une collaboration sur un projet client.\n\nSeriez-vous disponible pour en discuter ?\n\nSophie Bernard\nAgence Web Plus",
    preview: 'Je serais intéressée par une collaboration...',
    receivedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    category: 'networking',
    priority: 'normal',
    isRead: false,
    isStarred: false
  },
  {
    id: 'mail-5',
    from: { email: 'pierre@startup.io', name: 'Pierre Durand' },
    subject: 'Besoin urgent de modifications',
    body: "Salut !\n\nOn a un souci sur le site, le formulaire de contact ne fonctionne plus depuis ce matin.\n\nTu peux regarder rapidement ?\n\nMerci !\nPierre",
    preview: 'Souci sur le site, formulaire ne fonctionne plus...',
    receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    category: 'urgent',
    priority: 'high',
    isRead: false,
    isStarred: false,
    crmClientId: 'client-4'
  },
  {
    id: 'mail-6',
    from: { email: 'promo@spam-marketing.com', name: 'GAGNEZ MAINTENANT' },
    subject: '🎉 Vous avez gagné 1000€ !!!',
    body: "Félicitations ! Vous avez été sélectionné...",
    preview: 'Félicitations ! Vous avez été sélectionné...',
    receivedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    category: 'spam',
    priority: 'low',
    isRead: false,
    isStarred: false
  },
  {
    id: 'mail-7',
    from: { email: 'compta@ovh.fr', name: 'OVH Comptabilité' },
    subject: 'Facture #OVH-2024-12345',
    body: "Votre facture mensuelle est disponible.\n\nMontant : 120€ TTC\nÉchéance : 30 jours",
    preview: 'Votre facture mensuelle est disponible...',
    receivedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    category: 'invoice',
    priority: 'normal',
    isRead: false,
    isStarred: false
  },
  {
    id: 'mail-8',
    from: { email: 'linkedin@linkedin.com', name: 'LinkedIn' },
    subject: 'Vous avez 5 nouvelles invitations',
    body: "Sophie Bernard et 4 autres personnes souhaitent rejoindre votre réseau.",
    preview: '5 personnes souhaitent rejoindre votre réseau...',
    receivedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    category: 'networking',
    priority: 'low',
    isRead: false,
    isStarred: false
  }
]

// Initialiser les données de démo si localStorage est vide
export const initDemoData = (storage) => {
  const crm = storage.loadCRM()
  if (crm.clients.length === 0) {
    storage.saveCRM({
      ...crm,
      clients: DEMO_CLIENTS,
      contacts: DEMO_CONTACTS,
      wonClients: DEMO_WON_CLIENTS
    })
  }

  const compta = storage.loadCompta()
  if (compta.transactions.length === 0) {
    storage.saveCompta({
      ...compta,
      transactions: DEMO_TRANSACTIONS,
      invoices: DEMO_INVOICES
    })
  }

  const mail = storage.loadMail()
  if (mail.mails.length === 0) {
    storage.saveMail({
      ...mail,
      mails: DEMO_MAILS
    })
  }
}
