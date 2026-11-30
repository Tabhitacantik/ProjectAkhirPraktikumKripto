import { useState, useRef, useEffect } from 'react'
import { T, COLS, groupBits, bin2hex } from '../lib/des'

function PermTable({ name }) {
  const t = T[name]
  const c = COLS[name]
  const rows = []
  for (let i = 0; i < t.length; i += c) {
    rows.push(t.slice(i, i + c))
  }
  return (
    <table className="border-collapse text-lg">
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri}>
            {row.map((v, ci) => (
              <td key={ci} className="border-2 border-dark px-1.5 py-0.5 text-center">{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SboxMiniTable({ index }) {
  const s = T.S[index]
  return (
    <table className="border-collapse text-base">
      <thead>
        <tr>
          <th className="border-2 border-dark px-1 py-0.5 text-gold bg-deep"></th>
          {Array.from({ length: 16 }, (_, c) => (
            <th key={c} className="border-2 border-dark px-1 py-0.5 text-gold bg-deep">{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[0, 1, 2, 3].map(r => (
          <tr key={r}>
            <th className="border-2 border-dark px-1 py-0.5 text-gold bg-deep">{r}</th>
            {s.slice(r * 16, r * 16 + 16).map((v, ci) => (
              <td key={ci} className="border-2 border-dark px-1 py-0.5 text-center">{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TableTip({ name, label, sboxIndex = null }) {
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const wrapRef = useRef(null)
  const isOpen = pinned || hovered

  useEffect(() => {
    if (!pinned) return
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setPinned(false)
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') setPinned(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [pinned])

  return (
    <span
      ref={wrapRef}
      className="relative inline-block ml-2 align-middle"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => setPinned(p => !p)}
        aria-expanded={isOpen}
        aria-label={`Tabel ${label}`}
        className={`inline-grid place-items-center w-6 h-6 border-[3px] border-black font-pixel text-[11px] leading-none cursor-pointer transition-colors ${
          pinned ? 'bg-mint text-black' : 'bg-gold text-black hover:bg-mint'
        }`}
      >
        i
      </button>
      {isOpen && (
        <span
          className="absolute z-30 top-[30px] left-0 bg-deep border-4 border-black shadow-[4px_4px_0_#000] p-2.5 text-ink max-w-[min(88vw,460px)] overflow-x-auto block"
          role="region"
          aria-label={`Tabel ${label}`}
        >
          <b className="block text-gold font-normal mb-1.5 whitespace-nowrap">Tabel {label}</b>
          {sboxIndex !== null ? <SboxMiniTable index={sboxIndex} /> : <PermTable name={name} />}
        </span>
      )}
    </span>
  )
}

function Row({ label, value, color, tooltip }) {
  const cls = color === 'new' ? 'text-coral' : color === 'res' ? 'text-mint' : ''
  return (
    <div className="grid grid-cols-[minmax(120px,220px)_1fr] gap-3 py-1 border-b-2 border-dashed border-white/10 max-sm:grid-cols-1 max-sm:gap-0">
      <b className="font-normal text-steel">{label}{tooltip}</b>
      <code className={`font-[inherit] break-words ${cls}`}>{value}</code>
    </div>
  )
}

function Detail({ title, children, defaultOpen = false }) {
  return (
    <details open={defaultOpen} className="mb-2.5">
      <summary>{title}</summary>
      <div className="p-2.5 px-3.5">{children}</div>
    </details>
  )
}

function mark(bits, shift) {
  if (!shift) return bits
  const t = bits.length - shift
  return (
    <>
      {bits.slice(0, t)}
      <span className={shift === 1 ? 'bg-coral text-black' : 'bg-sky text-black'}>
        {bits.slice(t)}
      </span>
    </>
  )
}

function KeyScheduleSection({ ks, keyHex, keyText }) {
  return (
    <>
      {keyText && <Row label="Key (teks)" value={keyText} />}
      <Row label="Key (hex)" value={keyHex} />
      <Row label="Key (biner) 64 bit" value={groupBits(ks.bin, 8)} />
      <div className="py-1.5 text-gold">
        ↓ PC-1 <TableTip name="PC1" label="PC-1" />
      </div>
      <Row label="Setelah PC-1 (56 bit)" value={groupBits(ks.k56, 7)} />
      <Row label="C0 (28 bit)" value={groupBits(ks.C[0], 7)} />
      <Row label="D0 (28 bit)" value={groupBits(ks.D[0], 7)} />

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Tabel pergeseran bit</h3>
      <div className="overflow-x-auto my-2">
        <table className="border-collapse text-lg">
          <thead>
            <tr>
              <th className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep">Ronde</th>
              {T.SH.map((_, i) => (
                <th key={i} className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep">{i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep">Geser kiri</th>
              {T.SH.map((s, i) => (
                <td key={i} className={`border-2 border-dark px-1.5 py-0.5 text-center ${s === 1 ? 'bg-coral text-black' : 'bg-sky text-black'}`}>{s}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-3.5 my-2">
        <span className="bg-coral text-black px-2">geser 1 bit</span>
        <span className="bg-sky text-black px-2">geser 2 bit</span>
      </div>

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">C1-C16, D1-D16, K1-K16</h3>
      <Row label="C1 + D1 (56 bit)" value={groupBits(ks.C[1] + ks.D[1], 7)} />
      <Row
        label="K1 = PC-2 (48 bit)"
        value={groupBits(ks.K[0], 6)}
        color="res"
        tooltip={<TableTip name="PC2" label="PC-2" />}
      />

      <div className="overflow-x-auto my-2">
        <table className="border-collapse text-lg whitespace-nowrap">
          <thead>
            <tr>
              <th className="border-2 border-dark px-2 py-0.5 text-gold">Ronde</th>
              <th className="border-2 border-dark px-2 py-0.5 text-gold">Geser</th>
              <th className="border-2 border-dark px-2 py-0.5 text-gold">Ci (28 bit)</th>
              <th className="border-2 border-dark px-2 py-0.5 text-gold">Di (28 bit)</th>
              <th className="border-2 border-dark px-2 py-0.5 text-gold">Ki (48 bit)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-2 border-dark px-2 py-0.5 text-left">0</td>
              <td className="border-2 border-dark px-2 py-0.5 text-left">-</td>
              <td className="border-2 border-dark px-2 py-0.5 text-left">{groupBits(ks.C[0], 7)}</td>
              <td className="border-2 border-dark px-2 py-0.5 text-left">{groupBits(ks.D[0], 7)}</td>
              <td className="border-2 border-dark px-2 py-0.5 text-left">-</td>
            </tr>
            {Array.from({ length: 16 }, (_, i) => i + 1).map(i => {
              const s = T.SH[i - 1]
              return (
                <tr key={i}>
                  <td className="border-2 border-dark px-2 py-0.5 text-left">{i}</td>
                  <td className={`border-2 border-dark px-2 py-0.5 text-left ${s === 1 ? 'bg-coral text-black' : 'bg-sky text-black'}`}>{s}</td>
                  <td className="border-2 border-dark px-2 py-0.5 text-left">{mark(ks.C[i], s)}</td>
                  <td className="border-2 border-dark px-2 py-0.5 text-left">{mark(ks.D[i], s)}</td>
                  <td className="border-2 border-dark px-2 py-0.5 text-left text-mint">{groupBits(ks.K[i - 1], 6)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

function RoundSection({ data, roundNum, decrypt }) {
  return (
    <>
      <Row label="Subkey dipakai" value={`K${data.ki}${decrypt ? ' (urutan dibalik)' : ''}`} />
      <Row label={`L${roundNum - 1}`} value={groupBits(data.L, 4)} />
      <Row label={`R${roundNum - 1}`} value={groupBits(data.R, 4)} />
      <Row
        label={`E(R${roundNum - 1}) 48 bit`}
        value={groupBits(data.ER, 6)}
        tooltip={<TableTip name="E" label="E (ekspansi)" />}
      />
      <Row label={`XOR K${data.ki}`} value={groupBits(data.X, 6)} />
      {data.sel.map((s, i) => (
        <Row
          key={i}
          label={`S${i + 1}`}
          value={`${s[0]} : baris ${s[1]}, kolom ${s[2]} = ${s[3]} (${s[3].toString(2).padStart(4, '0')})`}
          tooltip={<TableTip label={`S${i + 1} (S-box)`} sboxIndex={i} />}
        />
      ))}
      <Row label="Gabung output S-box" value={groupBits(data.o, 4)} />
      <Row
        label={`Setelah P = f(R${roundNum - 1},K${data.ki})`}
        value={groupBits(data.P, 4)}
        tooltip={<TableTip name="P" label="P (f(R,K))" />}
      />
      <Row label={`L${roundNum} = R${roundNum - 1}`} value={groupBits(data.R, 4)} />
      <Row label={`R${roundNum} = L${roundNum - 1} XOR f`} value={groupBits(data.nR, 4)} color="new" />
    </>
  )
}

function formatBlockText(hex16) {
  const bytes = hex16.match(/../g).map(h => parseInt(h, 16))
  let printableCount = 0
  let decoded = ''
  try {
    decoded = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes))
  } catch {
    decoded = ''
  }
  const clean = Array.from(decoded).map(ch => {
    const cp = ch.codePointAt(0)
    if (cp >= 0x20 && cp !== 0x7f && !(cp >= 0x80 && cp <= 0x9f) && cp !== 0xfffd) {
      printableCount++
      return ch
    }
    return '·'
  }).join('')
  if (printableCount === 0) return `${clean} (non-printable)`
  if (clean.includes('·')) return `${clean} (· = padding / byte kontrol)`
  return clean
}

export default function TraceView({ ks, keyHex, keyText, trace, decrypt }) {
  const t = trace.trace
  return (
    <section>
      <h2 className="font-pixel text-sm text-gold mb-3">TRACE BLOK PERTAMA</h2>

      <Detail title="1. Key schedule" defaultOpen>
        <KeyScheduleSection ks={ks} keyHex={keyHex} keyText={keyText} />
      </Detail>

      <Detail title="2. Initial permutation (IP)" defaultOpen>
        <Row label="Blok masukan (text)" value={formatBlockText(trace.block)} />
        <Row label="Blok masukan (hex)" value={trace.block} />
        <Row label="Blok masukan (biner)" value={groupBits(t.b, 8)} />
        <div className="py-1.5 text-gold">
          ↓ IP <TableTip name="IP" label="IP" />
        </div>
        <Row label="Setelah IP" value={groupBits(t.ip, 8)} />
        <Row label="L0" value={groupBits(t.L0, 4)} />
        <Row label="R0" value={groupBits(t.R0, 4)} />
      </Detail>

      <Detail title="3. Ronde 1 (lengkap)" defaultOpen>
        <RoundSection data={t.r1} roundNum={1} decrypt={decrypt} />
      </Detail>

      <Detail title="4. Ronde 16 (akhir)">
        <RoundSection data={t.r16} roundNum={16} decrypt={decrypt} />
      </Detail>

      <Detail title="5. Final: tukar + IP⁻¹">
        <Row label="R16 L16 (tukar)" value={groupBits(t.pre, 8)} />
        <div className="py-1.5 text-gold">
          ↓ IP⁻¹ (permutasi akhir) <TableTip name="FP" label="IP-1 (permutasi akhir)" />
        </div>
        <Row label="Output (biner)" value={groupBits(t.o, 8)} />
        <Row label="Output (hex)" value={bin2hex(t.o)} color="res" />
      </Detail>
    </section>
  )
}
