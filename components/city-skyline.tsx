/** Original stylized Manhattan skyline, drawn locally without external assets. */
export function CitySkyline() {
  const buildings = Array.from({ length: 32 }, (_, i) => ({
    x: i * 40,
    h: 55 + ((i * 73) % 145),
  }));
  return (
    <svg
      className="city-skyline"
      viewBox="0 0 1280 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="city-haze" x2="0" y2="1">
          <stop stopColor="#ff087d" stopOpacity="0" />
          <stop offset="1" stopColor="#ff087d" stopOpacity=".22" />
        </linearGradient>
        <pattern
          id="city-windows"
          width="13"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <rect x="4" y="5" width="3" height="5" fill="#8ecbe0" opacity=".38" />
        </pattern>
      </defs>
      <ellipse
        className="city-haze"
        cx="950"
        cy="300"
        rx="380"
        ry="160"
        fill="url(#city-haze)"
      />
      <g fill="#202c43" opacity=".65">
        {buildings.map(({ x, h }, i) => (
          <rect
            key={x}
            x={x + 15}
            y={350 - h}
            width="35"
            height={h + 10 + (i % 2) * 20}
          />
        ))}
      </g>
      <g fill="#111c30" stroke="#496184" strokeWidth="1">
        {buildings.map(({ x, h }) => (
          <g key={x}>
            <rect x={x} y={395 - h} width="34" height={h} />
            <rect
              x={x + 2}
              y={398 - h}
              width="30"
              height={h - 5}
              fill="url(#city-windows)"
              stroke="none"
            />
          </g>
        ))}
        {/* One World Trade Center and Empire State-inspired silhouettes. */}
        <path d="M770 395V181l14-35 14 35v214Z M784 146V78" />
        <path d="M966 395V192h10v-30h10v-28h9V96h8v38h9v28h10v30h10v203Z M999 96V48" />
        <path d="M1113 395V219h10v-25l18-32 18 32v25h10v176Z" />
      </g>
      <g fill="url(#city-windows)">
        <path d="M775 190h18v198h-18Z M981 199h36v189h-36Z M1128 226h26v162h-26Z" />
      </g>
      <g className="city-lights" fill="#ff70b3">
        <circle cx="784" cy="78" r="2" />
        <circle cx="999" cy="48" r="2" />
        <rect x="1007" y="238" width="4" height="7" />
        <rect x="835" y="314" width="4" height="7" />
        <rect x="1144" y="270" width="4" height="7" />
      </g>
      <path d="M0 399H1280" stroke="#ff087d" strokeOpacity=".35" />
      <g className="city-traffic" fill="#ff87bc">
        <rect x="800" y="402" width="16" height="2" rx="1" />
        <rect x="1050" y="407" width="10" height="2" rx="1" />
      </g>
    </svg>
  );
}
