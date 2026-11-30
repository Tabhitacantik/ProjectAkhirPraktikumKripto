import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { runDES, utf8hex } from '../lib/des'
import TraceView from '../components/TraceView'
import GuideModal from '../components/GuideModal'

const TEST_VECTORS = [
  {
    name: 'Standar (FIPS 46-3)',
    pt: '0123456789ABCDEF',
    key: '133457799BBCDFF1',
    ct: '85E813540F0AB405',
  },
  {
    name: 'Klasik ("Now is t")',
    pt: '4E6F772069732074',
    key: '0123456789ABCDEF',
    ct: '3FA40E8A984D4815',
  },
  {
    name: 'All Zeros',
    pt: '0000000000000000',
    key: '0000000000000000',
    ct: '8CA64DE9C1B123A7',
  },
  {
    name: 'Single Bit (LSB)',
    pt: '0000000000000001',
    key: '0000000000000000',
    ct: '166B40B44ABA4BD6',
  },
]

function PixelHomeIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="w-7 h-7"
      style={{ shapeRendering: 'crispEdges' }}
      aria-hidden="true"
    >
      <rect x="11" y="2" width="2" height="3" fill="#000" />
      <rect x="7" y="1" width="2" height="1" fill="#000" />
      <rect x="6" y="2" width="4" height="1" fill="#000" />
      <rect x="5" y="3" width="6" height="1" fill="#000" />
      <rect x="4" y="4" width="8" height="1" fill="#000" />
      <rect x="3" y="5" width="10" height="1" fill="#000" />
      <rect x="2" y="6" width="12" height="1" fill="#000" />
      <rect x="1" y="7" width="14" height="1" fill="#000" />
      <rect x="3" y="8" width="10" height="2" fill="#000" />
      <rect x="3" y="10" width="4" height="5" fill="#000" />
      <rect x="9" y="10" width="4" height="5" fill="#000" />
    </svg>
  )
}

function getByteLength(str) {
  return new TextEncoder().encode(str).length
}

export default function VaultPage() {
  const navigate = useNavigate()
  const [decrypt, setDecrypt] = useState(false)
  const [keyHexMode, setKeyHexMode] = useState(false)
  const [vectorHexMode, setVectorHexMode] = useState(false)
  const [showVectors, setShowVectors] = useState(false)
  const [key, setKey] = useState('kripto26')
  const [input, setInput] = useState('Halo DES')
  const [keyHint, setKeyHint] = useState({ ok: true, msg: 'Kunci valid: 8 karakter (64 bit).' })
  const [inputHint, setInputHint] = useState({ ok: true, msg: '' })
  const [result, setResult] = useState(null)
  const [showTrace, setShowTrace] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const traceRef = useRef(null)

  function checkKey(v, isHex = keyHexMode) {
    if (isHex) {
      const ok = /^[0-9a-fA-F]{16}$/.test(v)
      setKeyHint({
        ok,
        msg: ok
          ? 'Kunci valid: 16 karakter hex (64 bit).'
          : `Kunci harus 16 karakter hex (0-9, A-F). Sekarang ${v.length}.`
      })
      return ok
    }
    const byteLen = getByteLength(v)
    const ok = v.length === 8 && byteLen === 8
    setKeyHint({
      ok,
      msg: ok
        ? 'Kunci valid: 8 karakter (64 bit).'
        : `Kunci harus tepat 8 karakter huruf/angka (64 bit). Sekarang ${v.length} karakter (${byteLen} byte).`
    })
    return ok
  }

  function handleKeyFormatChange(isHex) {
    setKeyHexMode(isHex)
    const nextKey = isHex ? '133457799BBCDFF1' : 'kripto26'
    setKey(nextKey)
    checkKey(nextKey, isHex)
    setResult(null)
    setShowTrace(false)
  }

  function getInputLabel() {
    if (decrypt) return 'Cipherteks (hanya hex, kelipatan 16 karakter)'
    if (vectorHexMode) return 'Plainteks Test Vector (16 hex = 64 bit)'
    return 'Plainteks (teks apa saja, mis. 8 karakter)'
  }

  function getInputSubHint() {
    if (decrypt) return 'Input dekripsi hanya menerima format Hexadecimal (kelipatan 16 karakter).'
    if (vectorHexMode) return 'Mode test vector aktif (64-bit hex tanpa padding). Klik tombol Teks untuk kembali ke input teks.'
    return 'Teks diubah ke UTF-8, lalu diberi padding PKCS#7 (mode ECB).'
  }

  function handleRun() {
    if (!checkKey(key)) return
    const keyHex = keyHexMode ? key.toUpperCase() : utf8hex(key)
    let hex, note = ''

    if (decrypt || vectorHexMode) {
      hex = input.replace(/\s+/g, '').toUpperCase()
      if (!/^[0-9A-F]+$/.test(hex) || hex.length % 16) {
        setInputHint({ ok: false, msg: `Isi dengan hex saja, panjang kelipatan 16 karakter. Sekarang ${hex.length}.` })
        setResult(null)
        return
      }
    } else {
      if (!input) {
        setInputHint({ ok: false, msg: 'Teks belum diisi.' })
        setResult(null)
        return
      }
      const b = utf8hex(input)
      const p = 8 - ((b.length / 2) % 8)
      hex = b + (p.toString(16).padStart(2, '0')).repeat(p)
      note = `Teks ${b.length / 2} byte + padding ${p} byte = ${hex.length / 16} blok.`
    }

    setInputHint({ ok: true, msg: '' })
    const desResult = runDES(keyHex, hex, decrypt)
    const shownHex = desResult.output
    let shownText = null

    if (decrypt) {
      const bytes = shownHex.match(/../g).map(x => parseInt(x, 16))
      const pad = bytes[bytes.length - 1]
      if (pad >= 1 && pad <= 8 && bytes.slice(-pad).every(x => x === pad)) {
        try {
          const decoded = new TextDecoder('utf-8', { fatal: true }).decode(
            new Uint8Array(bytes.slice(0, bytes.length - pad))
          )
          if (decoded.length > 0) shownText = decoded
        } catch {
          shownText = null
        }
      }
    }

    if (desResult.numBlocks > 1) {
      note += (note ? ' ' : '') + `Trace menampilkan blok pertama dari ${desResult.numBlocks} blok.`
    }

    setResult({
      title: decrypt ? 'Plainteks' : 'Cipherteks (hex)',
      shown: shownHex,
      shownText,
      note,
      ks: desResult.ks,
      keyHex,
      keyText: keyHexMode ? null : key,
      trace: desResult.firstTrace,
      decrypt
    })
    setShowTrace(false)
  }

  function applyTestVector(vec) {
    setKeyHexMode(true)
    setKey(vec.key)
    checkKey(vec.key, true)
    if (!decrypt) {
      setVectorHexMode(true)
      setInput(vec.pt)
    } else {
      setInput(vec.ct)
    }
    setInputHint({ ok: true, msg: '' })
    setResult(null)
    setShowTrace(false)
    setShowVectors(false)
  }

  function handleShowTrace() {
    setShowTrace(true)
    setTimeout(() => traceRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  function handleModeChange(isDec) {
    setDecrypt(isDec)
    setVectorHexMode(false)
    setInput('')
    setInputHint({ ok: true, msg: '' })
    setResult(null)
    setShowTrace(false)
  }

  return (
    <div className="min-h-screen">
      <main className="max-w-[900px] mx-auto px-4 py-6 flex flex-col gap-5" style={{ paddingBottom: '110px' }}>
        {/* Header - floating */}
        <h1
          className="floating-title font-pixel text-gold text-center tracking-wider m-0 leading-tight"
          style={{ fontSize: 'clamp(34px, 10vw, 76px)', textShadow: '5px 5px 0 #000' }}
        >
          DES VAULT
        </h1>

        {/* Input Section */}
        <section className="bg-panel border-4 border-black shadow-[4px_4px_0_#000] p-4">
          {/* Enc / Dec tabs */}
          <div className="flex flex-wrap gap-2 mb-2">
            <button
              onClick={() => handleModeChange(false)}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${!decrypt ? 'bg-gold' : 'bg-steel'}`}
            >
              Enkripsi
            </button>
            <button
              onClick={() => handleModeChange(true)}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${decrypt ? 'bg-gold' : 'bg-steel'}`}
            >
              Dekripsi
            </button>
          </div>

          {/* Key Format & Input */}
          <span className="block mt-3.5 mb-1 text-steel">
            Format kunci
          </span>
          <div className="flex flex-wrap gap-2 mb-1">
            <button
              onClick={() => handleKeyFormatChange(false)}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${!keyHexMode ? 'bg-gold' : 'bg-steel'}`}
            >
              Teks (8 karakter)
            </button>
            <button
              onClick={() => handleKeyFormatChange(true)}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${keyHexMode ? 'bg-gold' : 'bg-steel'}`}
            >
              Hexadecimal
            </button>
          </div>

          <label htmlFor="key" className="block mt-3 mb-1 text-steel">
            {keyHexMode ? 'Kunci (16 karakter hex = 64 bit)' : 'Kunci (8 karakter huruf/angka = 64 bit)'}
          </label>
          <input
            id="key"
            value={key}
            onChange={e => { setKey(e.target.value); checkKey(e.target.value) }}
            maxLength={keyHexMode ? 16 : 8}
            placeholder={keyHexMode ? '133457799BBCDFF1' : 'kripto26'}
            spellCheck={false}
            autoComplete="off"
            className="w-full font-retro text-2xl text-ink bg-deep border-4 border-dark px-2.5 py-2 tracking-wider"
          />
          <p className={`text-lg mt-1 min-h-[1.3em] ${keyHint.ok ? 'text-mint' : 'text-coral'}`}>
            {keyHint.msg}
          </p>

          {/* Format tabs: Encryption shows ONLY Teks; Decryption shows ONLY Hexadecimal */}
          <span className="block mt-3.5 mb-1 text-steel">
            {decrypt ? 'Format input cipherteks' : 'Format plainteks'}
          </span>
          <div className="flex flex-wrap gap-2 mb-1">
            {!decrypt ? (
              <button
                onClick={() => {
                  if (vectorHexMode) {
                    setVectorHexMode(false)
                    setInput('')
                    setInputHint({ ok: true, msg: '' })
                  }
                  setResult(null)
                  setShowTrace(false)
                }}
                className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${!vectorHexMode ? 'bg-gold' : 'bg-steel'}`}
              >
                Teks
              </button>
            ) : (
              <button
                type="button"
                className="pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 bg-gold"
              >
                Hexadecimal
              </button>
            )}
          </div>

          {/* Input */}
          <label htmlFor="inp" className="block mt-3.5 mb-1 text-steel">
            {getInputLabel()}
          </label>
          <textarea
            id="inp"
            rows={2}
            value={input}
            onChange={e => setInput(e.target.value)}
            spellCheck={false}
            className="w-full font-retro text-2xl text-ink bg-deep border-4 border-dark px-2.5 py-2 tracking-wider resize-y"
          />
          <p className={`text-lg mt-1 min-h-[1.3em] ${inputHint.ok ? 'text-steel' : 'text-coral'}`}>
            {inputHint.msg || getInputSubHint()}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 items-center mt-4">
            <button onClick={handleRun} className="pixel-btn font-pixel text-base text-black bg-gold px-6 py-3.5 hover:bg-mint">
              KUNCI!
            </button>
            <button
              onClick={() => setShowVectors(v => !v)}
              aria-expanded={showVectors}
              className={`pixel-btn font-pixel text-[11px] text-black px-2.5 py-2 hover:bg-mint ${showVectors ? 'bg-mint' : 'bg-steel'}`}
            >
              Isi test vector {showVectors ? '▲' : '▼'}
            </button>
          </div>

          {/* Test Vector Presets */}
          {showVectors && (
            <div className="mt-3 p-3 bg-deep border-4 border-black shadow-[4px_4px_0_#000]">
              <p className="font-pixel text-[11px] text-gold mb-2.5">
                PILIH CONTOH TEST VECTOR ({decrypt ? 'DEKRIPSI' : 'ENKRIPSI'}):
              </p>
              <div className="grid gap-2">
                {TEST_VECTORS.map((vec) => (
                  <button
                    key={vec.name}
                    type="button"
                    onClick={() => applyTestVector(vec)}
                    className="text-left bg-panel hover:bg-dark border-2 border-dark hover:border-gold p-2.5 cursor-pointer transition-colors"
                  >
                    <div className="font-pixel text-[11px] text-gold mb-1">{vec.name}</div>
                    <div className="text-lg text-ink leading-snug break-all">
                      <span className="text-steel">PT:</span> {vec.pt} <span className="text-steel">| Key:</span> {vec.key}{' '}
                      <span className="text-mint">→ CT: {vec.ct}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Result */}
        {result && (
          <section className="bg-panel border-4 border-black shadow-[4px_4px_0_#000] p-4">
            {result.shownText !== null ? (
              <>
                <h2 className="font-pixel text-sm text-gold mb-2">Plainteks (teks)</h2>
                <p className="text-3xl text-mint break-all whitespace-pre-wrap my-1.5">
                  {result.shownText}
                </p>
                <p className="text-xl text-steel mt-3 mb-1">Plainteks (hex):</p>
                <p className="text-2xl text-ink/90 break-all whitespace-pre-wrap mb-2">
                  {result.shown}
                </p>
              </>
            ) : (
              <>
                <h2 className="font-pixel text-sm text-gold mb-3">
                  {result.decrypt ? 'Plainteks (hex)' : result.title}
                </h2>
                <p className="text-3xl text-mint break-all whitespace-pre-wrap my-1.5">
                  {result.shown}
                </p>
              </>
            )}
            {result.note && <p className="text-xl text-steel mt-2">{result.note}</p>}
            {!showTrace && (
              <button onClick={handleShowTrace} className="pixel-btn font-pixel text-[13px] text-black bg-gold px-4 py-3 hover:bg-mint mt-3">
                Lihat pembahasan
              </button>
            )}
          </section>
        )}

        {/* Trace */}
        {showTrace && result && (
          <div ref={traceRef}>
            <TraceView
              ks={result.ks}
              keyHex={result.keyHex}
              keyText={result.keyText}
              trace={result.trace}
              decrypt={result.decrypt}
            />
          </div>
        )}
      </main>

      {/* FAB Guide Button */}
      <button
        onClick={() => setShowGuide(true)}
        aria-label="Buka panduan DES"
        className="fixed right-4 bottom-4 w-[68px] h-[68px] rounded-full border-4 border-black bg-gold text-black font-pixel text-2xl cursor-pointer shadow-[4px_4px_0_#000] z-40 hover:bg-mint active:translate-x-1 active:translate-y-1 active:shadow-none grid place-items-center"
      >
        ?
      </button>

      {/* Guide Modal */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Back to home (matching circular ? FAB style) */}
      <button
        onClick={() => navigate('/')}
        aria-label="Kembali ke Home"
        title="Home"
        className="fixed left-4 bottom-4 w-[68px] h-[68px] rounded-full border-4 border-black bg-gold text-black cursor-pointer shadow-[4px_4px_0_#000] z-40 hover:bg-mint active:translate-x-1 active:translate-y-1 active:shadow-none grid place-items-center"
      >
        <PixelHomeIcon />
      </button>
    </div>
  )
}
