/** Six axes at 60° intervals, each value supplied on a 0–100 scale. */
export function StatRadar({
  labels: stats,
  values,
}: {
  labels: readonly string[]
  values: readonly number[]
}) {
  if (stats.length !== 6 || values.length !== 6) return null
  const scores = values.map((v) => Math.min(100, Math.max(0, v)))
  const dots = (values: readonly number[]) =>
    values.map((v, i) => {
      const a = (i * Math.PI) / 3
      return [125 + v * 0.51 * Math.sin(a), 69 - v * 0.51 * Math.cos(a)]
    })
  return (
    <svg
      className="sp-radar"
      viewBox="0 0 250 140"
      role="img"
      aria-label={stats.map((s, i) => s + scores[i]).join('，')}
    >
      {[25, 50, 75, 100].map((r) => (
        <polygon key={r} points={dots(stats.map(() => r)).join(' ')} stroke="#bebede" fill="none" />
      ))}
      {dots(stats.map(() => 100)).map(([x, y], i) => (
        <line key={stats[i]} x1={125} y1={69} x2={x} y2={y} stroke="#bebede" strokeDasharray="3 2" />
      ))}
      <g className="sp-plot" fill="currentColor">
        <polygon
          points={dots(scores).join(' ')}
          fillOpacity=".26"
          stroke="currentColor"
          strokeWidth="2"
        />
        {dots(scores).map(([x, y], i) => (
          <circle key={stats[i]} cx={x} cy={y} r={2.7} />
        ))}
      </g>
      {stats.map((name, i) => (
        <text
          textAnchor="middle"
          key={name}
          x={[125, 207, 207, 125, 43, 43][i]}
          y={[12, 44, 102, 137, 102, 44][i]}
          fontSize="12"
          fontWeight="600"
          fill="#414465"
        >
          {name}{' '}
          <tspan fill="currentColor" fontWeight="900">
            {scores[i]}
          </tspan>
        </text>
      ))}
    </svg>
  )
}
