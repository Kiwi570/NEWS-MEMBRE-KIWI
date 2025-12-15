import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import '../styles/Landing.css'

const SERVICES = [
  { icon: '🌱', title: 'CRM', desc: 'Cultivez vos relations clients comme un jardinier soigne ses plantes', color: '#9ACD32', path: '/crm' },
  { icon: '📊', title: 'Compta', desc: 'Regardez votre arbre de profit grandir jour après jour', color: '#66D9EF', path: '/compta' },
  { icon: '🧃', title: 'Éditeur', desc: 'Mixez votre site web comme un délicieux smoothie', color: '#FFA500', path: '/editeur' },
  { icon: '📧', title: 'Mail', desc: 'Domptez votre boîte mail avec style et efficacité', color: '#FF6B9D', path: '/mail' }
]

function Landing() {
  useEffect(() => {
    const handleMouseMove = (e) => {
      const orbs = document.querySelectorAll('.orb')
      const x = (e.clientX / window.innerWidth - 0.5) * 30
      const y = (e.clientY / window.innerHeight - 0.5) * 30
      orbs.forEach((orb, i) => {
        const speed = (i + 1) * 0.4
        orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="landing">
      {/* Background */}
      <div className="landing__bg">
        <div className="landing__gradient" />
        <div className="landing__orbs">
          <div className="orb orb--1" />
          <div className="orb orb--2" />
          <div className="orb orb--3" />
        </div>
        <div className="landing__grid" />
      </div>

      <main className="landing__main">
        {/* Hero */}
        <section className="hero">
          <div className="hero__container">
            <motion.div
              className="hero__content"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.div
                className="hero__badge"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <span>🥝</span>
                <span>Pressé avec soin</span>
              </motion.div>

              <h1 className="hero__title">
                <span>Ton business,</span>
                <span className="hero__title--gradient">simple comme un smoothie</span>
              </h1>

              <p className="hero__subtitle">
                CRM, Compta, Site web, Mails — Tout ce qu'il faut pour entreprendre,
                <br />dans une interface ludique et colorée.
              </p>

              <div className="hero__actions">
                <Link to="/crm" className="btn btn--primary btn--lg">
                  <span>🌱</span>
                  Commencer gratuitement
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="hero__visual"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              <div className="hero__kiwi">
                <span>🥝</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Services */}
        <section className="services">
          <div className="services__container">
            <motion.h2
              className="services__title"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Tout ce qu'il te faut 🍹
            </motion.h2>

            <div className="services__grid">
              {SERVICES.map((service, i) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link to={service.path} className="service-card">
                    <div className="service-card__glow" style={{ background: service.color }} />
                    <span className="service-card__icon">{service.icon}</span>
                    <h3 className="service-card__title">{service.title}</h3>
                    <p className="service-card__desc">{service.desc}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Punch */}
        <section className="punch">
          <motion.div
            className="punch__container"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="punch__title">Prêt à presser ton potentiel ? 🥝</h2>
            <p className="punch__subtitle">Rejoins les entrepreneurs qui ont choisi la simplicité</p>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="footer__container">
            <div className="footer__brand">
              <span className="footer__logo">🥝</span>
              <span className="footer__name">P'tit Kiwi</span>
            </div>
            <p className="footer__copy">© 2024 P'tit Kiwi — Pressé avec 💚 à Metz</p>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default Landing
