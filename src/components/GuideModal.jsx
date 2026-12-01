import { useState, useEffect } from 'react'
import { T, COLS } from '../lib/des'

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
              <td key={ci} className="border-2 border-dark px-1.5 py-0.5 text-center">
                {v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const TABS = ['Alur DES', 'Tabel permutasi', 'S-box', 'Rumus']

function FlowTab() {
  return (
    <div>
      <p className="text-steel text-xl my-2">
        Kiri: alur data. Kanan: pembuatan subkey. Setiap ronde memakai satu subkey Ki.
      </p>
      <div className="overflow-x-auto my-2">
        <svg className="w-full h-auto min-w-[420px]" viewBox="0 0 640 545" role="img" aria-label="Flowchart DES">
          <defs>
            <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0 0L8 4L0 8z" fill="#8fa3bf" stroke="none" />
            </marker>
          </defs>

          {/* Data flow (left) */}
          {[
            [10, 40, 'Plainteks 64 bit'],
            [70, 40, 'IP (permutasi awal)'],
            [130, 40, 'Bagi L0 (32) | R0 (32)'],
          ].map(([y, h, label], i) => (
            <g key={`l${i}`}>
              <rect className="fill-deep stroke-steel" strokeWidth="3" x="10" y={y} width="270" height={h} />
              <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x="145" y={y + h / 2 + 6}>
                {label}
              </text>
              {i < 2 && (
                <path
                  d={`M145 ${y + h}L145 ${y + h + 20}`}
                  stroke="#8fa3bf"
                  strokeWidth="3"
                  fill="none"
                  markerEnd="url(#ah)"
                />
              )}
            </g>
          ))}

          {/* Feistel box */}
          <rect className="fill-deep stroke-steel" strokeWidth="3" x="10" y="190" width="270" height="66" />
          <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x="145" y="210">
            16 ronde Feistel
          </text>
          <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x="145" y="230">
            Li=Ri-1, Ri=Li-1 XOR f(Ri-1,Ki)
          </text>
          <path d="M145 170L145 190" stroke="#8fa3bf" strokeWidth="3" fill="none" markerEnd="url(#ah)" />

          {/* After feistel */}
          {[
            [286, 40, 'Tukar: R16 | L16'],
            [346, 40, 'IP-1 (permutasi akhir)'],
            [406, 40, 'Cipherteks 64 bit'],
          ].map(([y, h, label], i) => (
            <g key={`l2${i}`}>
              <rect className="fill-deep stroke-steel" strokeWidth="3" x="10" y={y} width="270" height={h} />
              <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x="145" y={y + h / 2 + 6}>
                {label}
              </text>
              {i === 0 && (
                <path d="M145 256L145 286" stroke="#8fa3bf" strokeWidth="3" fill="none" markerEnd="url(#ah)" />
              )}
              {i < 2 && (
                <path
                  d={`M145 ${y + h}L145 ${y + h + 20}`}
                  stroke="#8fa3bf"
                  strokeWidth="3"
                  fill="none"
                  markerEnd="url(#ah)"
                />
              )}
            </g>
          ))}

          {/* Key schedule (right) */}
          {[
            [10, 'Kunci 64 bit'],
            [70, 'PC-1 (64 jadi 56 bit)'],
            [130, 'Bagi C0 (28) | D0 (28)'],
            [190, 'Geser kiri 1 atau 2 bit'],
            [286, 'PC-2 (56 jadi 48 bit)'],
          ].map(([y, label], i) => (
            <g key={`r${i}`}>
              <rect fill="#3a2a00" stroke="#ffc93c" strokeWidth="3" x="360" y={y} width="270" height="40" />
              <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x="495" y={y + 26}>
                {label}
              </text>
              {i < 4 && (
                <path
                  d={`M495 ${y + 40}L495 ${[70, 130, 190, 286][i]}`}
                  stroke="#8fa3bf"
                  strokeWidth="3"
                  fill="none"
                  markerEnd="url(#ah)"
                />
              )}
            </g>
          ))}

          <text x="560" y="262" textAnchor="start" fill="#ffc93c" fontFamily="VT323, monospace" fontSize="18">
            diulang 16 kali
          </text>
          <path d="M360 306H322V223H284" stroke="#8fa3bf" strokeWidth="3" fill="none" markerEnd="url(#ah)" />
          <text x="340" y="344" textAnchor="middle" fill="#ffc93c" fontFamily="VT323, monospace" fontSize="18">
            K1..K16
          </text>

          {/* F function */}
          <text fill="#ffc93c" fontFamily="VT323, monospace" fontSize="20" textAnchor="middle" x="320" y="462">
            Fungsi f(R, K) di tiap ronde
          </text>
          {['R (32 bit)', 'E: 32 jadi 48', 'XOR Ki (48)', '8 S-box 6→4', 'P (32 bit)'].map((label, i) => (
            <g key={`f${i}`}>
              <rect className="fill-deep stroke-steel" strokeWidth="3" x={i * 132} y="475" width="112" height="56" />
              <text fill="#f3eefc" fontFamily="VT323, monospace" fontSize="18" textAnchor="middle" x={i * 132 + 56} y="508">
                {label}
              </text>
              {i < 4 && (
                <path
                  d={`M${i * 132 + 112} 503L${i * 132 + 132} 503`}
                  stroke="#8fa3bf"
                  strokeWidth="3"
                  fill="none"
                  markerEnd="url(#ah)"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
      <p className="text-steel text-xl my-2">
        Dekripsi memakai alur yang sama, hanya urutan subkey dibalik (K16 sampai K1).
      </p>
    </div>
  )
}

function TablesTab() {
  const tables = [
    ['IP', 'IP (permutasi awal)'],
    ['FP', 'IP-1 (permutasi akhir)'],
    ['E', 'E (ekspansi 32 jadi 48)'],
    ['P', 'P (permutasi 32 bit)'],
    ['PC1', 'PC-1 (64 jadi 56)'],
    ['PC2', 'PC-2 (56 jadi 48)'],
  ]

  return (
    <div>
      {tables.map(([name, label]) => (
        <div key={name}>
          <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">{label}</h3>
          <div className="overflow-x-auto my-2">
            <PermTable name={name} />
          </div>
        </div>
      ))}

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Pergeseran bit (ronde 1-16)</h3>
      <div className="overflow-x-auto my-2">
        <table className="border-collapse text-lg">
          <thead>
            <tr>
              {T.SH.map((_, i) => (
                <th key={i} className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep">
                  {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {T.SH.map((s, i) => (
                <td
                  key={i}
                  className={`border-2 border-dark px-1.5 py-0.5 text-center ${
                    s === 1 ? 'bg-coral text-black' : 'bg-sky text-black'
                  }`}
                >
                  {s}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SboxTab() {
  return (
    <div>
      <p className="text-steel text-xl my-2">
        Masukan 6 bit: baris = bit pertama dan keenam, kolom = empat bit tengah. Keluaran 4 bit.
      </p>
      {T.S.map((s, n) => (
        <div key={n}>
          <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">S{n + 1}</h3>
          <div className="overflow-x-auto my-2">
            <table className="border-collapse text-lg">
              <thead>
                <tr>
                  <th className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep"></th>
                  {Array.from({ length: 16 }, (_, c) => (
                    <th key={c} className="border-2 border-dark px-1.5 py-0.5 text-gold bg-deep">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2, 3].map(r => (
                  <tr key={r}>
                    <th className="border-2 border-dark px-1.5 py-0.5 text-gold">{r}</th>
                    {s.slice(r * 16, r * 16 + 16).map((v, ci) => (
                      <td key={ci} className="border-2 border-dark px-1.5 py-0.5 text-center">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

function FormulasTab() {
  return (
    <div className="text-xl leading-relaxed">
      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Key schedule</h3>
      <p>C0|D0 = PC-1(K). Ci = ROTL(Ci-1, si), Di = ROTL(Di-1, si). Ki = PC-2(Ci|Di).</p>

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Satu ronde</h3>
      <p>Li = Ri-1<br />Ri = Li-1 XOR f(Ri-1, Ki)<br />f(R,K) = P( S( E(R) XOR K ) )</p>

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Blok</h3>
      <p>Cipherteks = IP-1( R16 | L16 ). Dekripsi: sama, subkey K16 sampai K1.</p>

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Padding PKCS#7</h3>
      <p>Tambahkan p = 8 - (n mod 8) byte bernilai p. Saat dekripsi, buang p byte terakhir.</p>

      <h3 className="font-pixel text-xs text-gold mt-3.5 mb-1.5">Test vector</h3>
      <p>Kunci 133457799BBCDFF1, plainteks 0123456789ABCDEF, cipherteks 85E813540F0AB405.</p>
    </div>
  )
}

export default function GuideModal({ onClose }) {
  const [tab, setTab] = useState(0)

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const tabContent = [<FlowTab />, <TablesTab />, <SboxTab />, <FormulasTab />]

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex justify-center items-end"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-panel border-4 border-black w-full max-w-[980px] max-h-[88vh] flex flex-col shadow-[0_0_0_4px_var(--color-dark)]">
        {/* Header */}
        <div className="flex justify-between items-center gap-2.5 px-3.5 py-3 bg-dark">
          <h2 className="font-pixel text-sm text-ink m-0">PANDUAN DES</h2>
          <button
            onClick={onClose}
            className="pixel-btn font-pixel text-[11px] text-black bg-steel px-2.5 py-2 hover:bg-mint"
          >
            X
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 px-3.5 pt-3">
          {TABS.map((name, i) => (
            <button
              key={name}
              onClick={() => setTab(i)}
              className={`pixel-btn font-pixel text-xs text-black px-3.5 py-2.5 ${
                tab === i ? 'bg-gold' : 'bg-steel'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-auto px-4 py-3.5 pb-6">
          {tabContent[tab]}
        </div>
      </div>
    </div>
  )
}