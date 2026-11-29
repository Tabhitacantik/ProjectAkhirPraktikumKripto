import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { runDES, utf8hex, bin2hex } from '../lib/des'
import TraceView from '../components/TraceView'
import GuideModal from '../components/GuideModal'

export default function VaultPage() {
  const navigate = useNavigate()
  const [decrypt, setDecrypt] = useState(false)
  const [hexMode, setHexMode] = useState(true)
  const [key, setKey] = useState('133457799BBCDFF1')
  const [input, setInput] = useState('0123456789ABCDEF')
  const [keyHint, setKeyHint] = useState({ ok: true, msg: 'Kunci valid: 64 bit.' })
  const [inputHint, setInputHint] = useState({ ok: true, msg: '' })
  const [result, setResult] = useState(null)
  const [showTrace, setShowTrace] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const traceRef = useRef(null)

  function checkKey(v) {
    const ok = /^[0-9a-fA-F]{16}$/.test(v)
    setKeyHint({
      ok,
      msg: ok
        ? 'Kunci valid: 64 bit.'
        : `Kunci harus 16 karakter hex (0-9, A-F). Sekarang ${v.length}.`
    })
    return ok
  }

  function getInputLabel() {
    if (decrypt) return 'Cipherteks (hex, kelipatan 16 karakter)'
    return hexMode
      ? 'Plainteks (hex, kelipatan 16 karakter)'
      : 'Plainteks (teks apa saja, mis. 8 karakter)'
  }

  function getInputSubHint() {
    if (decrypt) return ''
    return hexMode
      ? '16 hex = 1 blok 64-bit, tanpa padding.'
      : 'Teks diubah ke UTF-8, lalu diberi padding PKCS#7 (mode ECB).'
  }

  function handleRun() {
    if (!checkKey(key)) return
    const keyUp = key.toUpperCase()
    let hex, note = ''

    if (decrypt || hexMode) {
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
    const desResult = runDES(keyUp, hex, decrypt)
    let shown = desResult.output
    let title = decrypt ? 'Plainteks' : 'Cipherteks'

    if (decrypt && !hexMode) {
      const bytes = shown.match(/../g).map(x => parseInt(x, 16))
      const pad = bytes[bytes.length - 1]
      if (pad < 1 || pad > 8 || bytes.slice(-pad).some(x => x !== pad)) {
        setInputHint({ ok: false, msg: 'Padding tidak valid. Kunci salah, atau cipherteks bukan hasil mode teks.' })
        setResult(null)
        return
      }
      try {
        shown = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes.slice(0, bytes.length - pad)))
      } catch {
        setInputHint({ ok: false, msg: 'Hasil bukan teks UTF-8 yang valid. Coba format Hexadecimal.' })
        setResult(null)
        return
      }
      title += ' (teks)'
    } else {
      title += ' (hex)'
    }

    if (desResult.numBlocks > 1) {
      note += (note ? ' ' : '') + `Trace menampilkan blok pertama dari ${desResult.numBlocks} blok.`
    }

    setResult({ title, shown, note, ks: desResult.ks, keyHex: keyUp, trace: desResult.firstTrace, decrypt })
    setShowTrace(false)
  }

  function handleTestVector() {
    setKey('133457799BBCDFF1')
    setHexMode(true)
    setInput(decrypt ? '85E813540F0AB405' : '0123456789ABCDEF')
    checkKey('133457799BBCDFF1')
    setResult(null)
    setShowTrace(false)
  }

  function handleShowTrace() {
    setShowTrace(true)
    setTimeout(() => traceRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  function handleModeChange(isDec) {
    setDecrypt(isDec)
    setInput('')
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

          {/* Key */}
          <label htmlFor="key" className="block mt-3.5 mb-1 text-steel">
            Kunci (16 karakter hex = 64 bit)
          </label>
          <input
            id="key"
            value={key}
            onChange={e => { setKey(e.target.value); checkKey(e.target.value) }}
            maxLength={16}
            spellCheck={false}
            autoComplete="off"
            className="w-full font-retro text-2xl text-ink bg-deep border-4 border-dark px-2.5 py-2 tracking-wider"
          />
          <p className={`text-lg mt-1 min-h-[1.3em] ${keyHint.ok ? 'text-mint' : 'text-coral'}`}>
            {keyHint.msg}
          </p>

          {/* Format tabs */}
          <span className="block mt-3.5 mb-1 text-steel">
            {decrypt ? 'Format hasil plainteks' : 'Format plainteks'}
          </span>
          <div className="flex flex-wrap gap-2 mb-1">
            <button
              onClick={() => { setHexMode(true); setResult(null); setShowTrace(false) }}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${hexMode ? 'bg-gold' : 'bg-steel'}`}
            >
              Hexadecimal
            </button>
            <button
              onClick={() => { setHexMode(false); setResult(null); setShowTrace(false) }}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${!hexMode ? 'bg-gold' : 'bg-steel'}`}
            >
              Teks
            </button>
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

          {/* Buttons */}
          <div className="flex flex-wrap gap-3 items-center mt-4">
            <button onClick={handleRun} className="pixel-btn font-pixel text-base text-black bg-gold px-6 py-3.5 hover:bg-mint">
              KUNCI!
            </button>
            <button onClick={handleTestVector} className="pixel-btn font-pixel text-[11px] text-black bg-steel px-2.5 py-2 hover:bg-mint">
              Isi test vector
            </button>
          </div>
        </section>

        {/* Result */}
        {result && (
          <section className="bg-panel border-4 border-black shadow-[4px_4px_0_#000] p-4">
            <h2 className="font-pixel text-sm text-gold mb-3">{result.title}</h2>
            <p className="text-3xl text-mint break-all whitespace-pre-wrap my-1.5">
              {result.shown}
            </p>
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
              trace={result.trace}
              decrypt={result.decrypt}
            />
          </div>
        )}
      </main>

      {/* FAB Guide Button */}
      <button
        onClick={() => setShowGuide(true)}
        className="fixed right-4 bottom-4 w-[68px] h-[68px] rounded-full border-4 border-black bg-gold text-black font-pixel text-2xl cursor-pointer shadow-[4px_4px_0_#000] z-40 hover:bg-mint active:translate-x-1 active:translate-y-1 active:shadow-none"
      >
        ?
      </button>

      {/* Guide Modal */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Back to home */}
      <button
        onClick={() => navigate('/')}
        className="fixed left-4 bottom-4 pixel-btn font-pixel text-[11px] text-black bg-steel px-3 py-2.5 z-40 hover:bg-mint"
      >
        ← HOME
      </button>
    </div>
  )
}
