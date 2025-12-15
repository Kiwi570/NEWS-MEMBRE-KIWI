import { useEffect, createContext, useContext, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ToastProvider } from './components/UI/index.jsx'
import GlobalHeader from './components/GlobalHeader'
import Landing from './components/Landing'
import CRM from './components/CRM/CRM'
import Compta from './components/Compta/Compta'
import Editor from './components/Editor/Editor'
import Mail from './components/Mail/Mail'
import storage from './utils/storage'
import { initDemoData } from './data/demoData'
import useNotifications from './hooks/useNotifications'

// Contexte global de l'application
const AppContext = createContext(null)

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}

// Animation de transition de page
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}

function App() {
  const location = useLocation()
  const notifications = useNotifications()
  const [user, setUser] = useState(storage.loadUser())

  // Initialiser les données de démo au premier chargement
  useEffect(() => {
    initDemoData(storage)
  }, [])

  // Sauvegarder les données utilisateur
  useEffect(() => {
    storage.saveUser(user)
  }, [user])

  // Scroll en haut à chaque changement de page
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Valeurs du contexte
  const contextValue = {
    user,
    setUser,
    notifications,
    storage
  }

  return (
    <AppContext.Provider value={contextValue}>
      <ToastProvider>
        <div className="app">
          <GlobalHeader />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={
                <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
                  <Landing />
                </motion.div>
              } />
              <Route path="/crm" element={
                <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
                  <CRM />
                </motion.div>
              } />
              <Route path="/compta" element={
                <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
                  <Compta />
                </motion.div>
              } />
              <Route path="/editeur" element={
                <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
                  <Editor />
                </motion.div>
              } />
              <Route path="/mail" element={
                <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
                  <Mail />
                </motion.div>
              } />
            </Routes>
          </AnimatePresence>
        </div>
      </ToastProvider>
    </AppContext.Provider>
  )
}

export default App
