export default function VaultSvg() {
  return (
    <svg
      viewBox="0 0 256 256"
      role="img"
      aria-label="Brankas pixel"
      className="w-[min(78vw,300px)] h-auto"
      style={{ shapeRendering: 'crispEdges', imageRendering: 'pixelated' }}
    >
      <rect x="16" y="24" width="224" height="208" fill="#000" />
      <rect x="24" y="16" width="208" height="208" fill="#4a5a78" />
      <rect x="24" y="16" width="208" height="192" fill="#8fa3bf" />
      <rect x="24" y="16" width="208" height="8" fill="#c4d2e6" />
      <rect x="40" y="40" width="176" height="152" fill="#4a5a78" />
      <rect x="48" y="48" width="160" height="136" fill="#8fa3bf" />
      <rect x="56" y="56" width="144" height="8" fill="#c4d2e6" />
      <rect x="32" y="224" width="32" height="16" fill="#000" />
      <rect x="192" y="224" width="32" height="16" fill="#000" />
      <rect x="32" y="64" width="8" height="24" fill="#000" />
      <rect x="32" y="128" width="8" height="24" fill="#000" />
      <g className="dial-spin">
        <rect x="96" y="80" width="64" height="8" fill="#000" />
        <rect x="88" y="88" width="80" height="8" fill="#000" />
        <rect x="80" y="96" width="96" height="64" fill="#000" />
        <rect x="88" y="160" width="80" height="8" fill="#000" />
        <rect x="96" y="168" width="64" height="8" fill="#000" />
        <rect x="96" y="88" width="64" height="8" fill="#ffc93c" />
        <rect x="88" y="96" width="80" height="64" fill="#ffc93c" />
        <rect x="96" y="160" width="64" height="8" fill="#e0a800" />
        <rect x="104" y="104" width="48" height="48" fill="#4a5a78" />
        <rect x="124" y="92" width="8" height="16" fill="#000" />
        <rect x="124" y="148" width="8" height="12" fill="#000" />
        <rect x="92" y="124" width="12" height="8" fill="#000" />
        <rect x="152" y="124" width="12" height="8" fill="#000" />
        <rect x="120" y="120" width="16" height="16" fill="#ffc93c" />
      </g>
    </svg>
  )
}
