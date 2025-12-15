import { useState, useEffect } from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { useApp } from '../../App'
import { useToast, Modal, Panel, EmptyState } from '../UI/index.jsx'
import { generateId } from '../../utils/helpers'
import '../../styles/Editor/Editor.css'

const INGREDIENTS = [
  { id: 'hero', name: 'Hero', icon: '🥝', color: '#9ACD32', fields: ['title', 'subtitle', 'buttonText'] },
  { id: 'services', name: 'Services', icon: '🍊', color: '#FFA500', fields: ['title', 'items'] },
  { id: 'about', name: 'À propos', icon: '🍋', color: '#FFF44F', fields: ['title', 'text'] },
  { id: 'gallery', name: 'Galerie', icon: '🫐', color: '#6B5B95', fields: ['title', 'images'] },
  { id: 'testimonials', name: 'Témoignages', icon: '🍇', color: '#9B59B6', fields: ['title', 'items'] },
  { id: 'contact', name: 'Contact', icon: '🍓', color: '#FF6B9D', fields: ['title', 'email', 'phone'] }
]

const DEFAULT_CONTENT = {
  hero: { title: 'Bienvenue', subtitle: 'Votre site commence ici', buttonText: 'En savoir plus' },
  services: { title: 'Nos services', items: [{ icon: '✨', title: 'Service 1', desc: 'Description' }] },
  about: { title: 'À propos', text: 'Votre histoire ici...' },
  gallery: { title: 'Galerie', images: [] },
  testimonials: { title: 'Témoignages', items: [{ name: 'Client', text: 'Super !', company: 'Entreprise' }] },
  contact: { title: 'Contact', email: 'email@exemple.fr', phone: '06 00 00 00 00', showForm: true }
}

const THEMES = [
  { id: 'kiwi', name: 'Kiwi', primary: '#9ACD32', secondary: '#66D9EF' },
  { id: 'sunset', name: 'Sunset', primary: '#FF6B6B', secondary: '#FFA500' },
  { id: 'ocean', name: 'Ocean', primary: '#4ECDC4', secondary: '#6B5B95' },
  { id: 'dark', name: 'Dark', primary: '#2D3436', secondary: '#636E72' }
]

function SectionPreview({ section, onEdit, onRemove }) {
  const ingredient = INGREDIENTS.find(i => i.id === section.type)
  
  return (
    <motion.div
      className="editor__section"
      style={{ borderLeftColor: ingredient?.color }}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
    >
      <div className="editor__section-header">
        <span className="editor__section-icon">{ingredient?.icon}</span>
        <span className="editor__section-name">{ingredient?.name}</span>
        <div className="editor__section-actions">
          <button onClick={onEdit} title="Éditer">✏️</button>
          <button onClick={onRemove} title="Supprimer">✕</button>
        </div>
      </div>
      <div className="editor__section-preview">
        {section.type === 'hero' && (
          <div className="preview-hero">
            <h2>{section.content.title}</h2>
            <p>{section.content.subtitle}</p>
            <button>{section.content.buttonText}</button>
          </div>
        )}
        {section.type === 'services' && (
          <div className="preview-services">
            <h3>{section.content.title}</h3>
            <div className="preview-services__grid">
              {(section.content.items || []).map((item, i) => (
                <div key={i} className="preview-service-item">
                  <span>{item.icon}</span>
                  <span>{item.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {section.type === 'about' && (
          <div className="preview-about">
            <h3>{section.content.title}</h3>
            <p>{section.content.text}</p>
          </div>
        )}
        {section.type === 'contact' && (
          <div className="preview-contact">
            <h3>{section.content.title}</h3>
            <p>📧 {section.content.email}</p>
            <p>📞 {section.content.phone}</p>
          </div>
        )}
        {section.type === 'testimonials' && (
          <div className="preview-testimonials">
            <h3>{section.content.title}</h3>
            {(section.content.items || []).slice(0, 1).map((item, i) => (
              <blockquote key={i}>"{item.text}" - {item.name}</blockquote>
            ))}
          </div>
        )}
        {section.type === 'gallery' && (
          <div className="preview-gallery">
            <h3>{section.content.title}</h3>
            <p>📷 {(section.content.images || []).length} images</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}

function EditPanel({ section, isOpen, onClose, onSave }) {
  const [content, setContent] = useState({})
  
  useEffect(() => {
    if (section) {
      setContent(section.content)
    }
  }, [section])
  
  if (!section) return null
  
  const ingredient = INGREDIENTS.find(i => i.id === section.type)
  
  const handleSave = () => {
    onSave(section.id, content)
    onClose()
  }
  
  const addServiceItem = () => {
    setContent({
      ...content,
      items: [...(content.items || []), { icon: '✨', title: 'Nouveau', desc: 'Description' }]
    })
  }
  
  const updateServiceItem = (index, field, value) => {
    const newItems = [...content.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setContent({ ...content, items: newItems })
  }
  
  const removeServiceItem = (index) => {
    setContent({ ...content, items: content.items.filter((_, i) => i !== index) })
  }

  return (
    <Panel isOpen={isOpen} onClose={onClose} title={`Éditer ${ingredient?.name}`}>
      <div className="edit-panel">
        {section.type === 'hero' && (
          <>
            <div className="form-group">
              <label className="form-label">Titre</label>
              <input
                type="text"
                className="form-input"
                value={content.title || ''}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Sous-titre</label>
              <input
                type="text"
                className="form-input"
                value={content.subtitle || ''}
                onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Texte du bouton</label>
              <input
                type="text"
                className="form-input"
                value={content.buttonText || ''}
                onChange={(e) => setContent({ ...content, buttonText: e.target.value })}
              />
            </div>
          </>
        )}
        
        {section.type === 'services' && (
          <>
            <div className="form-group">
              <label className="form-label">Titre de la section</label>
              <input
                type="text"
                className="form-input"
                value={content.title || ''}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Services</label>
              {(content.items || []).map((item, i) => (
                <div key={i} className="edit-panel__item">
                  <input
                    type="text"
                    placeholder="Icône"
                    value={item.icon}
                    onChange={(e) => updateServiceItem(i, 'icon', e.target.value)}
                    style={{ width: '60px' }}
                  />
                  <input
                    type="text"
                    placeholder="Titre"
                    value={item.title}
                    onChange={(e) => updateServiceItem(i, 'title', e.target.value)}
                  />
                  <button onClick={() => removeServiceItem(i)}>✕</button>
                </div>
              ))}
              <button className="btn btn--secondary btn--sm" onClick={addServiceItem}>
                + Ajouter un service
              </button>
            </div>
          </>
        )}
        
        {section.type === 'about' && (
          <>
            <div className="form-group">
              <label className="form-label">Titre</label>
              <input
                type="text"
                className="form-input"
                value={content.title || ''}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Texte</label>
              <textarea
                className="form-textarea"
                value={content.text || ''}
                onChange={(e) => setContent({ ...content, text: e.target.value })}
                rows={6}
              />
            </div>
          </>
        )}
        
        {section.type === 'contact' && (
          <>
            <div className="form-group">
              <label className="form-label">Titre</label>
              <input
                type="text"
                className="form-input"
                value={content.title || ''}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={content.email || ''}
                onChange={(e) => setContent({ ...content, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone</label>
              <input
                type="tel"
                className="form-input"
                value={content.phone || ''}
                onChange={(e) => setContent({ ...content, phone: e.target.value })}
              />
            </div>
          </>
        )}
        
        <div className="form-actions">
          <button className="btn btn--secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn--primary" onClick={handleSave}>Enregistrer</button>
        </div>
      </div>
    </Panel>
  )
}

export default function Editor() {
  const { storage } = useApp()
  const toast = useToast()
  
  const [data, setData] = useState(() => storage.loadEditor())
  const [sections, setSections] = useState([])
  const [editingSection, setEditingSection] = useState(null)
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0])
  const [projectName, setProjectName] = useState('Mon site')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showProjectsPanel, setShowProjectsPanel] = useState(false)
  const [splash, setSplash] = useState(null)

  useEffect(() => {
    storage.saveEditor(data)
  }, [data])

  const addSection = (ingredient, e) => {
    if (sections.find(s => s.type === ingredient.id)) {
      toast.warning(`${ingredient.name} est déjà dans la recette !`)
      return
    }
    
    // Splash effect
    if (e) {
      setSplash({ x: e.clientX, y: e.clientY, color: ingredient.color })
      setTimeout(() => setSplash(null), 500)
    }
    
    const newSection = {
      id: generateId(),
      type: ingredient.id,
      content: DEFAULT_CONTENT[ingredient.id] || {}
    }
    setSections([...sections, newSection])
    toast.success(`${ingredient.icon} ${ingredient.name} ajouté !`)
  }

  const removeSection = (sectionId) => {
    setSections(sections.filter(s => s.id !== sectionId))
  }

  const updateSectionContent = (sectionId, content) => {
    setSections(sections.map(s => s.id === sectionId ? { ...s, content } : s))
    toast.success('Modifications enregistrées')
  }

  const saveProject = () => {
    const project = {
      id: generateId(),
      name: projectName,
      sections,
      theme: selectedTheme,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setData(prev => ({
      ...prev,
      projects: [project, ...prev.projects.filter(p => p.name !== projectName)]
    }))
    toast.success('Projet sauvegardé !')
    setShowSaveModal(false)
  }

  const loadProject = (project) => {
    setSections(project.sections)
    setSelectedTheme(project.theme || THEMES[0])
    setProjectName(project.name)
    setShowProjectsPanel(false)
    toast.info(`Projet "${project.name}" chargé`)
  }

  const exportHTML = () => {
    let html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #0a0a0a; color: #fff; }
    section { padding: 80px 20px; max-width: 1200px; margin: 0 auto; }
    h1 { font-size: 3rem; margin-bottom: 1rem; }
    h2 { font-size: 2rem; margin-bottom: 1rem; }
    p { color: rgba(255,255,255,0.7); line-height: 1.7; }
    .btn { display: inline-block; padding: 12px 24px; background: ${selectedTheme.primary}; color: #000; text-decoration: none; border-radius: 8px; font-weight: bold; }
    .services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 30px; }
    .service-card { background: rgba(255,255,255,0.05); padding: 30px; border-radius: 12px; text-align: center; }
    .service-icon { font-size: 2.5rem; margin-bottom: 15px; }
  </style>
</head>
<body>
`
    sections.forEach(section => {
      if (section.type === 'hero') {
        html += `  <section class="hero">
    <h1>${section.content.title}</h1>
    <p>${section.content.subtitle}</p>
    <a href="#contact" class="btn">${section.content.buttonText}</a>
  </section>\n`
      }
      if (section.type === 'services') {
        html += `  <section>
    <h2>${section.content.title}</h2>
    <div class="services-grid">
      ${(section.content.items || []).map(item => `
      <div class="service-card">
        <div class="service-icon">${item.icon}</div>
        <h3>${item.title}</h3>
        <p>${item.desc || ''}</p>
      </div>`).join('')}
    </div>
  </section>\n`
      }
      if (section.type === 'about') {
        html += `  <section>
    <h2>${section.content.title}</h2>
    <p>${section.content.text}</p>
  </section>\n`
      }
      if (section.type === 'contact') {
        html += `  <section id="contact">
    <h2>${section.content.title}</h2>
    <p>📧 ${section.content.email}</p>
    <p>📞 ${section.content.phone}</p>
  </section>\n`
      }
    })
    html += `</body>\n</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${projectName.replace(/\s+/g, '-').toLowerCase()}.html`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Site exporté en HTML !')
  }

  return (
    <div className="editor">
      <div className="editor__subheader">
        <div className="editor__subheader-left">
          <div className="editor__title">
            <span>🧃</span>
            <span>Smoothie Maker</span>
          </div>
          {sections.length > 0 && (
            <div className="editor__recipe-count">
              <span>{sections.length}</span> ingrédient{sections.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
        
        <div className="editor__hint">
          💡 Clique sur les fruits pour créer ta recette
        </div>
        
        <div className="editor__subheader-right">
          <button className="btn btn--secondary btn--sm" onClick={() => setShowProjectsPanel(true)}>
            📁 Projets ({data.projects.length})
          </button>
          <button className="btn btn--secondary btn--sm" onClick={() => setShowSaveModal(true)}>
            💾 Sauvegarder
          </button>
          <button className="btn btn--primary btn--sm" onClick={exportHTML} disabled={sections.length === 0}>
            📦 Exporter HTML
          </button>
        </div>
      </div>

      <div className="editor__layout">
        {/* Sidebar */}
        <aside className="editor__sidebar">
          <h3>🍹 Ingrédients</h3>
          <div className="editor__ingredients">
            {INGREDIENTS.map(ing => {
              const isUsed = sections.some(s => s.type === ing.id)
              return (
                <motion.button
                  key={ing.id}
                  className={`editor__ingredient ${isUsed ? 'used' : ''}`}
                  onClick={(e) => addSection(ing, e)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isUsed}
                  style={{ '--ing-color': ing.color }}
                >
                  <span className="editor__ingredient-icon">{ing.icon}</span>
                  <div className="editor__ingredient-info">
                    <span className="editor__ingredient-name">{ing.name}</span>
                  </div>
                  {isUsed && <span className="editor__ingredient-check">✓</span>}
                </motion.button>
              )
            })}
          </div>
          
          <div className="editor__themes">
            <h4>🎨 Thème</h4>
            <div className="editor__theme-list">
              {THEMES.map(theme => (
                <button
                  key={theme.id}
                  className={`editor__theme-btn ${selectedTheme.id === theme.id ? 'active' : ''}`}
                  onClick={() => setSelectedTheme(theme)}
                  style={{ '--theme-color': theme.primary }}
                >
                  <span className="editor__theme-dot" style={{ background: theme.primary }} />
                  {theme.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Preview */}
        <main className="editor__preview">
          {sections.length === 0 ? (
            <EmptyState
              icon="🥤"
              title="Ton smoothie est vide !"
              description="Ajoute des ingrédients depuis la sidebar"
            />
          ) : (
            <Reorder.Group
              axis="y"
              values={sections}
              onReorder={setSections}
              className="editor__sections"
            >
              {sections.map(section => (
                <Reorder.Item key={section.id} value={section}>
                  <SectionPreview
                    section={section}
                    onEdit={() => setEditingSection(section)}
                    onRemove={() => removeSection(section.id)}
                  />
                </Reorder.Item>
              ))}
            </Reorder.Group>
          )}
        </main>

        {/* Recipe Bar */}
        <aside className="editor__recipe-bar">
          <h3>📋 Ta recette</h3>
          <div className="editor__recipe-list">
            {sections.map((section, i) => {
              const ing = INGREDIENTS.find(ing => ing.id === section.type)
              return (
                <motion.div key={section.id} className="editor__recipe-item" layout>
                  <span>{i + 1}.</span>
                  <span>{ing?.icon}</span>
                  <span>{ing?.name}</span>
                </motion.div>
              )
            })}
          </div>
          {sections.length > 0 && (
            <button className="btn btn--ghost btn--sm" onClick={() => setSections([])}>
              🗑️ Vider
            </button>
          )}
        </aside>
      </div>

      {/* Splash Effect */}
      <AnimatePresence>
        {splash && (
          <motion.div
            className="editor__splash"
            style={{ left: splash.x, top: splash.y, background: splash.color }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* Edit Panel */}
      <EditPanel
        section={editingSection}
        isOpen={!!editingSection}
        onClose={() => setEditingSection(null)}
        onSave={updateSectionContent}
      />

      {/* Save Modal */}
      <Modal isOpen={showSaveModal} onClose={() => setShowSaveModal(false)} title="💾 Sauvegarder le projet" size="small">
        <div className="form-group">
          <label className="form-label">Nom du projet</label>
          <input
            type="text"
            className="form-input"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button className="btn btn--secondary" onClick={() => setShowSaveModal(false)}>Annuler</button>
          <button className="btn btn--primary" onClick={saveProject}>Sauvegarder</button>
        </div>
      </Modal>

      {/* Projects Panel */}
      <Panel isOpen={showProjectsPanel} onClose={() => setShowProjectsPanel(false)} title="📁 Mes projets">
        {data.projects.length === 0 ? (
          <EmptyState icon="📁" title="Aucun projet" description="Sauvegardez votre premier projet" />
        ) : (
          <div className="projects-list">
            {data.projects.map(project => (
              <div key={project.id} className="project-item" onClick={() => loadProject(project)}>
                <div className="project-item__info">
                  <span className="project-item__name">{project.name}</span>
                  <span className="project-item__date">{project.sections?.length || 0} sections</span>
                </div>
                <span>→</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
