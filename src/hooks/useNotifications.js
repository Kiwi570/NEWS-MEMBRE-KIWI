import { useState, useCallback, useEffect } from 'react'
import { generateId } from '../utils/helpers'
import storage from '../utils/storage'

export function useNotifications() {
  const [notifications, setNotifications] = useState([])

  // Charger les notifications au démarrage
  useEffect(() => {
    const saved = storage.loadNotifications()
    setNotifications(saved)
  }, [])

  // Sauvegarder à chaque changement
  useEffect(() => {
    storage.saveNotifications(notifications)
  }, [notifications])

  // Ajouter une notification
  const addNotification = useCallback((notification) => {
    const newNotif = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      read: false,
      ...notification
    }
    setNotifications(prev => [newNotif, ...prev].slice(0, 50)) // Max 50 notifs
    return newNotif
  }, [])

  // Marquer comme lue
  const markAsRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }, [])

  // Marquer toutes comme lues
  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  // Supprimer une notification
  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  // Vider toutes les notifications
  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  // Compter les non lues
  const unreadCount = notifications.filter(n => !n.read).length

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll
  }
}

export default useNotifications
