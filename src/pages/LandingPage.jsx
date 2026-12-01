import { useNavigate } from 'react-router-dom'
import VaultSvg from '../components/VaultSvg'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      {/* Floating Title */}
      <h1
        className="floating-title font-pixel text-gold leading-tight tracking-widest m-0"
        style={{ fontSize: 'clamp(56px, 16vw, 112px)', textShadow: '6px 6px 0 #000' }}
      >
        DES
      </h1>

      {/* Vault SVG */}
      <VaultSvg />

      {/* Subtitle */}
      <p
        className="floating-slow text-steel text-3xl m-0 font-retro"
      >
        SINCE 1972
      </p>

      {/* Start Button */}
      <button
        onClick={() => navigate('/vault')}
        className="pixel-btn font-pixel text-xl text-black bg-gold px-9 py-4 hover:bg-mint"
      >
        START
      </button>
    </main>
  )
}
