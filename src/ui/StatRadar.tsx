/** Five or six clockwise axes, starting at twelve o'clock. */
export function StatRadar({
  labels: stats,
  values,
}: {
  labels: readonly string[]
  values: readonly number[]
}) {
  const five = stats.length === 5
  if ((!five && stats.length !== 6) || stats.length !== values.length) return null
  const scores = values.map(v => Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0)
  const cx = five ? 140 : 125
  const cy = five ? 84 : 69
  const radius = five ? 53 : 51
  const polar = (r: number, i: number) => {
    const a = (i * 2 * Math.PI) / stats.length
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)]
  }
  const point = (score: number, i: number) => polar(radius * score / 100, i)
  const vertices = stats.map((_, i) => point(100, i))
  const dots = scores.map(point)
  // The centre of every label/value pair continues its own spoke. The top
  // pair fits on a single line, the other four straddle their anchor.
  const labels = five
    ? stats.map((_, i) => polar(i ? radius + 39 : radius + 21, i))
    : [[125, 12], [207, 44], [207, 102], [125, 137], [43, 102], [43, 44]]
  const grid = 'var(--sp-radar-grid, #bebede)'
  return (
    <svg
      className="sp-radar"
      data-axes={stats.length}
      viewBox={five ? '0 0 280 180' : '0 0 250 140'}
      role="img"
      aria-label={stats.map((s, i) => s + scores[i]).join('，')}
    >
      {five && (
        <g fill="none" stroke="currentColor" transform={`translate(${cx} ${cy})`}>
          <circle r={radius + 8} opacity=".35" strokeWidth=".7" />
          <circle r={radius + 4} opacity=".65" strokeWidth="2.6" pathLength="100" strokeDasharray=".24 1.76" />
          {vertices.map((_, i) => (
            <path key={i} d={`M0 -${radius + 3}v-5`} strokeWidth="1.6" transform={`rotate(${i * 72})`} />
          ))}
        </g>
      )}
      {[25, 50, 75, 100].map(r => (
        <polygon key={r} points={stats.map((_, i) => point(r, i)).join(' ')}
          stroke={five && r === 100 ? 'currentColor' : grid} strokeOpacity={five && r === 100 ? .65 : 1} fill="none" />
      ))}
      {vertices.map(([x, y], i) => (
        <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={grid} strokeDasharray={five ? undefined : '3 2'} />
      ))}
      <g className="sp-plot" fill="currentColor" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {five && dots.map((dot, i) => (
          <path key={i} d={`M${cx},${cy}L${dot} ${dots[(i + 1) % dots.length]}Z`}
            fillOpacity={[.38, .22, .29, .18, .32][i]} />
        ))}
        <polygon points={dots.join(' ')} fillOpacity={five ? 0 : .26}
          stroke="currentColor" strokeWidth={five ? 2.6 : 2} strokeLinejoin="round" />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={five ? 4.1 : 2.7} stroke={five ? 'var(--sp-radar-edge, #fff9e8)' : 'none'} strokeWidth="1.3" />
        ))}
      </g>
      {stats.map((name, i) => (
        <text
          textAnchor="middle"
          key={i}
          x={labels[i][0]}
          y={labels[i][1]}
          dy={five ? (i ? -4 : 7) : 0}
          fontSize={five ? 16 : 12}
          fontWeight="600"
          fill="var(--sp-radar-label, #414465)"
        >
          {name}{five && i ? '' : ' '}
          <tspan
            x={five && i ? labels[i][0] : undefined}
            dy={five && i ? 22 : 0}
            fill="currentColor"
            fontSize={five ? 22 : 12}
            fontWeight="900"
          >{scores[i]}</tspan>
        </text>
      ))}
    </svg>
  )
}
