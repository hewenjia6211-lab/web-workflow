import { useId } from 'react'

export type BagArtProps = { kind: 'tote' | 'leather' | 'denim'; className?: string }

export default function BagArt({ kind, className }: BagArtProps) {
  const uid = `bag-${useId().replace(/:/g, '')}`
  const ref = (name: string) => `url(#${uid}-${name})`
  const tote = kind === 'tote'
  const denim = kind === 'denim'
  const label = tote ? '奶油帆布托特包' : denim ? '靛蓝牛仔肩包' : '焦糖皮革手提包'
  const body = tote
    ? 'M62 126Q157 139 259 124L277 316Q279 336 257 343Q158 359 66 343Q45 339 47 317Z'
    : denim
      ? 'M61 139Q158 119 260 137L276 309Q280 337 253 344Q159 360 67 344Q43 339 47 312Z'
      : 'M68 139Q160 125 250 139L276 299Q281 325 258 337Q159 362 62 338Q41 331 44 308Z'

  return <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380" width="320" height="380" role="img" aria-labelledby={`${uid}-title`} style={{ display: 'block', maxWidth: '100%', height: 'auto', overflow: 'visible' }}>
    <title id={`${uid}-title`}>{label}</title>
    <defs>
      <linearGradient id={`${uid}-canvas`} x1="0" y1="0" x2="1" y2=".7">
        <stop stopColor="#cbbd9f" /><stop offset=".2" stopColor="#f3e9d3" /><stop offset=".52" stopColor="#e6dac0" /><stop offset=".82" stopColor="#f5ecd8" /><stop offset="1" stopColor="#bbaa8a" />
      </linearGradient>
      <linearGradient id={`${uid}-leather`} x1="0" y1="0" x2=".85" y2="1">
        <stop stopColor="#c58d62" /><stop offset=".3" stopColor="#a96b44" /><stop offset=".65" stopColor="#925435" /><stop offset="1" stopColor="#633824" />
      </linearGradient>
      <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="1" y2=".6">
        <stop stopColor="#24435f" /><stop offset=".25" stopColor="#6889a5" /><stop offset=".56" stopColor="#527792" /><stop offset=".84" stopColor="#345973" /><stop offset="1" stopColor="#183650" />
      </linearGradient>
      <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2=".8" y2="1">
        <stop stopColor="#79522a" /><stop offset=".2" stopColor="#e5c48a" /><stop offset=".42" stopColor="#fff0c7" /><stop offset=".57" stopColor="#b78a49" /><stop offset=".78" stopColor="#e0bd7e" /><stop offset="1" stopColor="#74512f" />
      </linearGradient>
      <linearGradient id={`${uid}-silver`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#53606a" /><stop offset=".2" stopColor="#c5cbd0" /><stop offset=".4" stopColor="#f8f7ee" /><stop offset=".65" stopColor="#7c8992" /><stop offset=".83" stopColor="#d5dadd" /><stop offset="1" stopColor="#687179" />
      </linearGradient>
      <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
        <stop stopColor="#1b1820" stopOpacity=".27" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset=".63" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#241b19" stopOpacity=".2" />
      </linearGradient>
      <linearGradient id={`${uid}-strap`} x1="0" y1="0" x2="1" y2="0">
        <stop stopColor={denim ? '#233f55' : '#69432d'} /><stop offset=".45" stopColor={denim ? '#6488a1' : '#bd8659'} /><stop offset=".7" stopColor={denim ? '#486c85' : '#ae754b'} /><stop offset="1" stopColor={denim ? '#203c53' : '#74462d'} />
      </linearGradient>
      <pattern id={`${uid}-weave`} width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 1h5M0 3.5h5" stroke="#fff9e8" strokeWidth=".55" opacity=".6" /><path d="M1 0v5M3.5 0v5" stroke="#8d8069" strokeWidth=".45" opacity=".25" />
        <path d="M0 1h2M2.5 3.5H5" stroke="#a99b80" strokeWidth=".6" opacity=".4" />
      </pattern>
      <pattern id={`${uid}-twill`} width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M-2 2 2-2M0 7 7 0M5 9 9 5" stroke="#aec3ce" strokeWidth="1" opacity=".35" />
        <path d="M-1 5 5-1M2 9 9 2" stroke="#102c47" strokeWidth=".8" opacity=".35" />
        <path d="M0 2h7M0 5h7" stroke="#e1d9bd" strokeWidth=".4" opacity=".12" />
      </pattern>
      <pattern id={`${uid}-grain`} width="17" height="19" patternUnits="userSpaceOnUse">
        <path d="m2 3 2 1m6-2 2 2M5 9l-2 2m9-2 2 1M8 15l2-1m-8 3 2 1m11-3 1 2" stroke="#43291f" strokeWidth=".6" strokeLinecap="round" opacity=".25" />
        <path d="m3 5 2-1m5 8 2-1m-7 3 1 1m8-10 2-1" stroke="#fbd5a4" strokeWidth=".65" strokeLinecap="round" opacity=".2" />
      </pattern>
      <filter id={`${uid}-shadow`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
      <clipPath id={`${uid}-body`}><path d={body} /></clipPath>
    </defs>

    <ellipse cx="161" cy="355" rx="108" ry="8" fill="#43362e" opacity=".18" filter={ref('shadow')} />
    {/* Rear handle is drawn first, so the rim and front handle have actual depth. */}
    {tote ? <>
      <path d="M99 149 108 74Q111 30 158 30Q208 30 210 77L219 148" fill="none" stroke="#ad9d7e" strokeWidth="17" strokeLinecap="round" />
      <path d="M99 149 108 74Q111 30 158 30Q208 30 210 77L219 148" fill="none" stroke="#e3d6b8" strokeWidth="12" />
      <path d="M99 149 108 74Q111 30 158 30Q208 30 210 77L219 148" fill="none" stroke="#faf1de" strokeWidth="7" opacity=".35" />
    </> : denim ? <>
      <path d="M69 154Q51 26 150 24Q250 20 258 149" fill="none" stroke="#1c354b" strokeWidth="23" strokeLinecap="round" />
      <path d="M69 154Q51 26 150 24Q250 20 258 149" fill="none" stroke={ref('blue')} strokeWidth="19" />
      <path d="M69 154Q51 26 150 24Q250 20 258 149" fill="none" stroke={ref('twill')} strokeWidth="18" />
      <path d="M63 139Q48 35 148 30Q242 26 252 139" fill="none" stroke="#d7bd8a" strokeWidth="1.2" strokeDasharray="3 3" />
    </> : <>
      <path d="M100 148 104 82Q104 37 155 36Q206 34 211 82L218 147" fill="none" stroke="#523323" strokeWidth="17" strokeLinecap="round" />
      <path d="M100 148 104 82Q104 37 155 36Q206 34 211 82L218 147" fill="none" stroke={ref('leather')} strokeWidth="12" />
      <path d="M98 140 102 81Q104 34 155 33Q208 32 213 82L220 140" fill="none" stroke="#d4ae7b" strokeWidth="1" strokeDasharray="2.5 2.5" />
    </>}
    <path d={tote ? 'M62 126Q155 109 259 124Q162 153 62 126Z' : 'M64 140Q159 111 255 138Q162 164 64 140Z'} fill={tote ? '#8e8168' : denim ? '#182f43' : '#432b22'} />
    <path d={tote ? 'M74 127Q158 118 247 126' : 'M78 139Q162 123 241 138'} fill="none" stroke={tote ? '#fff1d3' : denim ? '#9aabb3' : '#d2a277'} strokeWidth="2.5" opacity=".65" />

    <path d={body} fill={ref(tote ? 'canvas' : denim ? 'blue' : 'leather')} stroke={tote ? '#b4a58a' : denim ? '#263e52' : '#623c2b'} strokeWidth="1.5" />
    <g clipPath={ref('body')}>
      <path d={body} fill={ref(tote ? 'weave' : denim ? 'twill' : 'grain')} />
      <path d="M62 130Q78 209 65 336L94 347Q85 248 96 134ZM252 130Q231 226 251 342L277 330 271 140Z" fill={ref('fold')} />
      <path d="M58 312Q153 333 273 308L278 343 48 353Z" fill="#2a2525" opacity=".09" />
      <path d="M77 159Q83 191 78 216M246 166Q238 215 249 250M91 314Q119 325 140 320" fill="none" stroke={tote ? '#fff9e9' : denim ? '#b1c4cf' : '#ebbc8d'} strokeWidth="3" strokeLinecap="round" opacity=".22" />
    </g>

    {tote && <>
      <path d="M61 129Q159 142 259 126L260 145Q159 158 60 146Z" fill={ref('canvas')} stroke="#baab8d" strokeWidth=".8" />
      <path d="M63 141Q160 154 256 139M59 322Q157 345 267 324M74 155 64 318M246 153 260 319" fill="none" stroke="#ac9a76" strokeWidth="1.1" strokeDasharray="2.6 2.6" />
      <path d="M93 173 104 84Q107 47 158 47Q207 47 213 87L225 174" fill="none" stroke="#baab8b" strokeWidth="18" />
      <path d="M93 173 104 84Q107 47 158 47Q207 47 213 87L225 174" fill="none" stroke={ref('canvas')} strokeWidth="14" />
      <path d="M93 173 104 84Q107 47 158 47Q207 47 213 87L225 174" fill="none" stroke={ref('weave')} strokeWidth="13" />
      <path d="M89 171 100 84Q103 43 158 43Q211 43 217 87L229 171M97 171 108 85Q111 51 158 51Q203 51 209 88L221 171" fill="none" stroke="#a99775" strokeWidth=".8" strokeDasharray="2 2.5" />
      <g fill="none" stroke="#a99775" strokeWidth=".9"><path d="M85 149h17v30H85Zm0 0 17 30m0-30-17 30M216 149h17v30h-17Zm0 0 17 30m0-30-17 30" /></g>
      <path d="M112 210Q161 217 207 210L204 285Q160 301 115 285Z" fill={ref('canvas')} stroke="#b6a486" strokeWidth="1.2" />
      <path d="M117 217Q162 223 202 217M118 224l3 56q39 12 78 0l3-56" fill="none" stroke="#ad9c7d" strokeWidth="1" strokeDasharray="2.5 2.8" />
      <path d="M144 242h34v22h-34z" fill="#eee5d1" stroke="#beaf90" strokeWidth=".7" />
      <path d="M149 248h24m-21 5h18m-16 5h14" fill="none" stroke="#867b65" strokeWidth="1.1" opacity=".7" />
      <g transform="translate(237 155)"><circle r="8" fill="none" stroke="#89724c" strokeWidth="4" /><circle r="8" fill="none" stroke={ref('gold')} strokeWidth="2.6" /><path d="M0 7v20" stroke={ref('gold')} strokeWidth="3" /><rect x="-7" y="22" width="14" height="21" rx="5" fill={ref('gold')} /><path d="M-3 27v11" stroke="#fff4d3" strokeWidth="1" opacity=".7" /></g>
    </>}

    {!tote && !denim && <>
      <path d="M68 142Q160 129 250 142L253 159Q160 146 65 160Z" fill="#75452d" stroke="#5c3827" strokeWidth="1" />
      <path d="M69 149Q159 136 249 149M58 311Q58 326 75 330Q161 349 250 329Q268 324 267 308" fill="none" stroke="#ddb88b" strokeWidth="1" strokeDasharray="2.5 2.5" opacity=".8" />
      <path d="M79 169 67 306Q64 320 80 325M239 169 257 303Q261 318 245 325" fill="none" stroke="#4f2f23" strokeWidth="3" opacity=".65" />
      <path d="M82 170 70 304Q68 318 81 320M236 170 254 303Q257 315 245 320" fill="none" stroke="#d5a475" strokeWidth=".9" strokeDasharray="2.5 2.5" />
      <path d="M67 158Q160 145 253 158L240 222Q160 246 80 221Z" fill={ref('leather')} stroke="#70452f" strokeWidth="1.2" />
      <path d="M73 163Q158 152 247 163L235 217Q160 237 85 216Z" fill={ref('grain')} />
      <path d="M75 166 85 215Q159 236 235 216L245 166" fill="none" stroke="#dab082" strokeWidth="1" strokeDasharray="2.5 2.5" />
      <path d="M78 164Q157 152 243 164" fill="none" stroke="#e7b88c" strokeWidth="1.5" opacity=".45" />
      <path d="M149 155h24l-2 110q-10 8-20 0Z" fill="#805033" stroke="#5f3927" strokeWidth="1" />
      <path d="M154 158v103m13-103v103" fill="none" stroke="#d9ad7a" strokeWidth=".8" strokeDasharray="2 2.5" />
      <rect x="146" y="211" width="30" height="27" rx="5" fill="#593d2c" />
      <rect x="148" y="210" width="26" height="25" rx="4" fill={ref('gold')} />
      <rect x="154" y="215" width="14" height="14" rx="2" fill="#69472d" />
      <path d="M161 217v10" stroke={ref('gold')} strokeWidth="3" strokeLinecap="round" />
      {[104, 218].map((x) => <g key={x} transform={`translate(${x} 147)`}>
        <rect x="-10" y="-10" width="20" height="30" rx="6" fill="none" stroke="#593b28" strokeWidth="5" />
        <rect x="-10" y="-10" width="20" height="30" rx="6" fill="none" stroke={ref('gold')} strokeWidth="3.7" />
        <path d="M-7 8h14v40q-7 6-14 0Z" fill={ref('leather')} stroke="#633b28" strokeWidth="1" /><circle cy="38" r="2.6" fill={ref('gold')} />
      </g>)}
      <path d="M104 141 110 91Q113 62 160 62Q201 62 206 92L218 140" fill="none" stroke="#593522" strokeWidth="16" strokeLinecap="round" />
      <path d="M104 141 110 91Q113 62 160 62Q201 62 206 92L218 140" fill="none" stroke={ref('strap')} strokeWidth="12" />
      <path d="M101 135 107 91Q110 58 160 58Q204 58 209 92L221 135M107 135 113 92Q116 66 160 66Q198 66 203 93L215 135" fill="none" stroke="#e0b584" strokeWidth=".75" strokeDasharray="2 2.5" />
      <path d="m227 164 11 3-15 65-11-3Z" fill={ref('leather')} stroke="#68432d" /><path d="m230 171-12 52" stroke="#dbb288" strokeWidth=".8" strokeDasharray="2 2" /><circle cx="229" cy="174" r="2" fill={ref('gold')} />
      <path d="M132 289q29 5 57 0" fill="none" stroke="#d8b18b" strokeWidth=".9" opacity=".7" />
      <text x="160" y="302" textAnchor="middle" fill="#d8b18b" fontFamily="Georgia, serif" fontSize="7" letterSpacing="2.4">ATELIER</text>
    </>}

    {denim && <>
      <path d="M60 140Q162 123 259 140L261 158Q158 143 58 159Z" fill={ref('blue')} stroke="#233e56" strokeWidth="1.2" />
      <path d="M64 145Q160 130 255 145M63 152Q159 138 256 152M58 328Q157 352 267 328M62 321Q159 344 264 321" fill="none" stroke="#d4b784" strokeWidth="1.1" strokeDasharray="3 2.5" />
      <path d="M73 164 65 316M79 164 71 317M243 165 259 316M237 165 253 317" fill="none" stroke="#c8aa77" strokeWidth="1" strokeDasharray="2.5 2.5" />
      <path d="M106 210 211 205 207 285Q161 316 111 288Z" fill="#2a4c68" stroke="#1d354a" strokeWidth="1.5" />
      <path d="M109 211 207 208 203 282Q160 309 115 285Z" fill={ref('blue')} />
      <path d="M109 211 207 208 203 282Q160 309 115 285Z" fill={ref('twill')} />
      <path d="M111 218 205 215M115 224 119 282Q161 305 199 280L202 222M120 225 123 279Q160 297 195 277L198 223" fill="none" stroke="#d8b780" strokeWidth="1" strokeDasharray="2.8 2.3" />
      <path d="M125 251q18-2 34 15q16-18 33-20" fill="none" stroke="#d2af76" strokeWidth="1.3" />
      <path d="M128 254q17 0 31 17q17-19 31-21" fill="none" stroke="#c09b64" strokeWidth=".8" />
      {[{ x: 112, y: 216 }, { x: 205, y: 212 }, { x: 69, y: 151 }, { x: 252, y: 151 }].map(({ x, y }) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="3.2" fill="#243b4d" /><circle cx={x} cy={y - .5} r="2.4" fill={ref('gold')} /><circle cx={x - .5} cy={y - 1.2} r=".7" fill="#fff0ca" /></g>)}
      <path d="M85 139h13l-2 43H83ZM224 139h13l3 43h-13Z" fill={ref('blue')} stroke="#223b51" strokeWidth="1.2" />
      <path d="m88 143-2 34m9-34-2 34m135-34 3 34m3-34 3 34" fill="none" stroke="#d7b985" strokeWidth=".8" strokeDasharray="2.5 2.5" />
      <rect x="145" y="143" width="34" height="16" rx="2" fill="#ac7851" stroke="#6c4c39" strokeWidth=".8" transform="rotate(-1 162 151)" />
      <path d="M149 147h26v8h-26Z" stroke="#e0b78a" strokeWidth=".65" strokeDasharray="1.5 1.5" fill="none" />
      <path d="M81 189 88 188M83 193l11-2M230 290l13-3M231 294l9-2M86 299l8 1" fill="none" stroke="#c0cdd0" strokeWidth=".8" strokeLinecap="round" opacity=".5" />
      <g transform="translate(238 158)"><ellipse rx="8" ry="11" fill="none" stroke="#1e3447" strokeWidth="4.5" /><ellipse rx="8" ry="11" fill="none" stroke={ref('silver')} strokeWidth="3" /><path d="M0 11v12" stroke={ref('silver')} strokeWidth="3" /><rect x="-5" y="20" width="10" height="24" rx="4" fill={ref('silver')} /><rect x="-2" y="25" width="4" height="11" rx="2" fill="#375770" /></g>
    </>}
  </svg>
}
