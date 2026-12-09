// ZCT-6: maskot kucing animasi untuk slide terakhir tutor
export function ZcCat() {
  return (
    <svg className="zct-cat" viewBox="0 0 240 180" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="zcFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9b46f" />
          <stop offset="1" stopColor="#ec8540" />
        </linearGradient>
        <linearGradient id="zcFurD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ec8a45" />
          <stop offset="1" stopColor="#d96f2e" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="171" rx="74" ry="7" fill="rgba(0,0,0,.16)" />
      <g transform="translate(44 64)"><path className="zc-sp" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" /></g>
      <g transform="translate(202 58) scale(.8)"><path className="zc-sp d2" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" /></g>
      <g transform="translate(28 112) scale(.6)"><path className="zc-sp d3" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" /></g>
      <g className="zc-tail">
        <path d="M150 154 C 190 158 204 132 192 110 C 188 103 191 99 198 100" fill="none" stroke="#ee8c47" strokeWidth="13" strokeLinecap="round" />
        <circle cx="198" cy="100" r="7" fill="#fff0dc" />
      </g>
      <g className="zc-breath">
        <path d="M120 92 C 88 92 74 124 76 148 C 77 162 90 168 120 168 C 150 168 163 162 164 148 C 166 124 152 92 120 92Z" fill="url(#zcFur)" />
        <ellipse cx="85" cy="150" rx="17" ry="20" fill="url(#zcFurD)" />
        <ellipse cx="155" cy="150" rx="17" ry="20" fill="url(#zcFurD)" />
        <g fill="none" stroke="#cf6a2c" strokeWidth="3" strokeLinecap="round" opacity=".55">
          <path d="M80 134 q8 1 13 7" />
          <path d="M78 146 q9 0 14 5" />
          <path d="M160 134 q-8 1 -13 7" />
          <path d="M162 146 q-9 0 -14 5" />
        </g>
        <ellipse cx="120" cy="142" rx="22" ry="24" fill="#fff0dc" />
        <ellipse cx="104" cy="164" rx="13" ry="8" fill="#fff0dc" />
        <ellipse cx="136" cy="164" rx="13" ry="8" fill="#fff0dc" />
        <path d="M99 161 v6 M105 160 v7 M111 161 v6 M129 161 v6 M135 160 v7 M141 161 v6" stroke="#e2c6a4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path className="zc-collar" d="M91 104 Q120 126 149 104" fill="none" strokeWidth="6" strokeLinecap="round" />
        <g className="zc-tag">
          <circle cx="120" cy="122" r="5.5" fill="#ffcf5a" stroke="#e0a52c" strokeWidth="1.6" />
          <path d="M118 120.5 q2 -2 4 0" stroke="#fff3c4" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>
        <g className="zc-head">
          <path d="M86 58 L84 28 L112 46Z" fill="#f0904a" stroke="#f0904a" strokeWidth="6" strokeLinejoin="round" />
          <path d="M91 52 L90 38 L103 47Z" fill="#f4a6a0" stroke="#f4a6a0" strokeWidth="3" strokeLinejoin="round" />
          <g className="zc-ear-r">
            <path d="M154 58 L156 28 L128 46Z" fill="#f0904a" stroke="#f0904a" strokeWidth="6" strokeLinejoin="round" />
            <path d="M149 52 L150 38 L137 47Z" fill="#f4a6a0" stroke="#f4a6a0" strokeWidth="3" strokeLinejoin="round" />
          </g>
          <ellipse cx="120" cy="76" rx="41" ry="33" fill="url(#zcFur)" />
          <path d="M120 44 v9 M110 46 l2 7 M130 46 l-2 7" stroke="#cf6a2c" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="120" cy="88" rx="19" ry="13" fill="#fff0dc" />
          <ellipse cx="90" cy="88" rx="7" ry="4.5" fill="#f4a6a0" opacity=".5" />
          <ellipse cx="150" cy="88" rx="7" ry="4.5" fill="#f4a6a0" opacity=".5" />
          <g className="zc-eyes">
            <g className="zc-eye l">
              <ellipse cx="103" cy="72" rx="5.8" ry="6.8" fill="#2a2233" />
              <circle cx="105" cy="69.5" r="2.2" fill="#fff" />
              <circle cx="101.5" cy="75" r="1.1" fill="#fff" />
            </g>
            <g className="zc-eye r">
              <ellipse cx="137" cy="72" rx="5.8" ry="6.8" fill="#2a2233" />
              <circle cx="139" cy="69.5" r="2.2" fill="#fff" />
              <circle cx="135.5" cy="75" r="1.1" fill="#fff" />
            </g>
          </g>
          <path d="M116 83 h8 l-4 5z" fill="#f08a8a" stroke="#f08a8a" strokeWidth="2" strokeLinejoin="round" />
          <path d="M120 88 v3 M120 91 q-4 4 -8 1 M120 91 q4 4 8 1" stroke="#7a4a35" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".7">
            <path d="M99 88 L64 82 M99 92 L62 92 M99 96 L66 102" />
            <path d="M141 88 L176 82 M141 92 L178 92 M141 96 L174 102" />
          </g>
        </g>
      </g>
    </svg>
  )
}
