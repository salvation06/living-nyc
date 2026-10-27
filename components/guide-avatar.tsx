/** Original decorative vector; no external image or model asset required. */
export function GuideAvatar() {
  return (
    <svg
      className="guide-avatar"
      viewBox="0 0 320 340"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="shell"
          x1="95"
          y1="35"
          x2="235"
          y2="265"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" />
          <stop offset=".25" stopColor="#c6cbd6" />
          <stop offset=".52" stopColor="#f7f7fa" />
          <stop offset=".8" stopColor="#878c9c" />
          <stop offset="1" stopColor="#d5d7e0" />
        </linearGradient>
        <linearGradient
          id="neck"
          x1="110"
          y1="245"
          x2="220"
          y2="330"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8d95a8" />
          <stop offset="1" stopColor="#141927" />
        </linearGradient>
        <radialGradient id="core">
          <stop stopColor="#ff99cd" />
          <stop offset=".3" stopColor="#ff087d" />
          <stop offset="1" stopColor="#ff087d" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="visor"
          x1="110"
          y1="100"
          x2="213"
          y2="225"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2e3345" />
          <stop offset=".5" stopColor="#070910" />
          <stop offset="1" stopColor="#262d3d" />
        </linearGradient>
      </defs>
      <ellipse
        cx="163"
        cy="312"
        rx="117"
        ry="20"
        fill="#ff087d"
        fillOpacity=".09"
      />
      <path
        d="M83 316c11-39 31-55 55-66h49c26 11 46 31 54 66"
        fill="url(#neck)"
        stroke="#4b5365"
      />
      <path
        d="m140 248-9 63m52-63 11 63m-36-62-2 68m16-67 4 67"
        stroke="#9499ad"
        strokeOpacity=".4"
        strokeWidth="3"
      />
      <path
        d="M157 39c-45 0-72 36-72 85v43c0 44 29 92 72 108 44-14 77-61 77-108v-44c0-49-30-84-77-84Z"
        fill="url(#shell)"
      />
      <path
        d="M107 111c2-28 22-48 51-48 31 0 53 22 54 50l-3 62c-2 31-19 57-50 72-28-13-47-39-49-70Z"
        fill="url(#visor)"
        stroke="#666e80"
        strokeWidth="2"
      />
      <path
        d="M116 118c2-25 17-42 42-42"
        stroke="#dce0eb"
        strokeOpacity=".45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="76"
        y="120"
        width="14"
        height="58"
        rx="7"
        fill="#bbc0ce"
        stroke="#666e80"
      />
      <rect
        x="229"
        y="120"
        width="14"
        height="58"
        rx="7"
        fill="#cbd0db"
        stroke="#666e80"
      />
      <circle cx="160" cy="147" r="46" fill="url(#core)" />
      <path
        d="M135 145h11l7-15 10 34 8-24 6 5h12"
        stroke="#ffafd7"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M143 206h33"
        stroke="#697586"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m92 192 11-3m113 1 12 4"
        stroke="#ff087d"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="161" cy="53" r="3" fill="#ff087d" />
      <path
        d="M30 96h25m-12-12v25m214 108h25m-12-12v25"
        stroke="#737c92"
        strokeWidth="1"
      />
      <circle cx="278" cy="89" r="4" fill="#ff087d" />
      <path
        d="m47 240 32-11m165-144 23-16"
        stroke="#ff087d"
        strokeOpacity=".6"
      />
      <circle cx="46" cy="241" r="3" fill="#ff087d" />
    </svg>
  );
}
