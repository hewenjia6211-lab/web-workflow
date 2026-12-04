/// <reference types="vite/client" />
import { useId, useState } from 'react'
import type { Character } from './data'

export type ToyArtProps = {
  character: Character
  className?: string
  silhouette?: boolean
  variant?: 'full' | 'face'
}

// Vite discovers actual files at startup/build time: no requests for absent art.
declare const __LOCAL_TOY_IMAGES__: string[]
const imageWhitelist = new Set<string>(__LOCAL_TOY_IMAGES__)

const hood = 'M74 122 C60 105 48 66 52 27 Q53 14 62 22 C82 36 103 66 113 94 Q129 87 144 87 L151 80 L158 86 L167 77 L175 85 L183 81 L190 90 Q199 90 208 95 C221 61 241 27 258 20 Q268 16 269 29 C276 64 260 106 247 124 L252 130 L249 137 L257 142 L253 151 L262 159 L258 167 L265 176 L260 185 L266 194 L259 202 L261 212 L252 219 L252 228 L241 232 L238 241 L226 242 L221 251 L207 250 L199 257 L186 253 L177 259 L164 255 L154 260 L141 255 L128 258 L117 251 L103 252 L96 244 L83 242 L80 233 L69 229 L69 219 L60 213 L63 202 L55 196 L60 185 L55 177 L61 167 L57 157 L65 150 L63 141 L71 135 Z'
const torso = 'M112 225 Q158 207 204 227 L210 235 L207 244 L217 253 L214 263 L222 272 L218 283 L226 293 L221 304 L225 315 L216 323 L217 335 L205 339 L201 348 L187 347 L177 353 L163 349 L150 353 L139 348 L124 349 L118 342 L106 341 L103 333 L93 329 L96 318 L90 308 L95 297 L91 287 L98 278 L95 267 L103 259 L101 247 Z'
const leftArm = 'M109 238 Q93 234 84 246 L80 244 L76 254 L70 257 L72 265 L64 273 L66 281 L60 291 L65 300 Q66 316 80 317 Q94 317 102 302 L108 300 L106 290 L114 284 L111 273 L117 266 Z'
const rightArm = 'M210 238 Q225 235 235 247 L240 245 L243 255 L249 260 L246 268 L255 276 L253 285 L259 296 L253 303 Q249 318 235 316 Q222 315 215 302 L208 299 L211 290 L204 283 L207 272 L201 264 Z'
const standingFoot = 'M0 -19 Q18 -23 27 -10 L32 -7 L30 0 L35 6 Q37 19 21 23 Q-6 29 -21 18 L-26 13 L-23 5 L-27 -2 L-20 -8 L-19 -15 L-10 -14 Z'
const sittingFoot = 'M0 -25 Q20 -24 28 -7 L33 -2 L31 6 L35 13 Q35 29 18 34 Q-5 40 -22 24 L-27 21 L-25 12 L-31 7 L-25 -1 L-27 -8 L-18 -13 L-16 -21 L-8 -19 Z'

function Fur({ seed, color, count = 110 }: { seed: number; color: string; count?: number }) {
  return <g fill="none" stroke={color} strokeLinecap="round" strokeWidth="1.1" opacity=".4">
    {Array.from({ length: count }, (_, i) => {
      const x = 43 + ((i * 67 + seed * 19) % 235)
      const y = 23 + ((i * 43 + seed * 29) % 336)
      const bend = (i % 5) - 2
      return <path key={i} d={`M${x} ${y} q${bend - 2} 3 ${bend} ${5 + i % 4}`} />
    })}
  </g>
}

function GuardHairs({ part, color }: { part: 'head' | 'body'; color: string }) {
  const head = part === 'head'
  return <g fill="none" stroke={color} strokeWidth=".85" strokeLinecap="round" opacity=".72">
    {Array.from({ length: head ? 94 : 54 }, (_, i) => {
      const angle = (i / (head ? 94 : 54)) * Math.PI * 2
      const nx = Math.cos(angle)
      const ny = Math.sin(angle)
      const x = 160 + nx * (head ? 101 : 64)
      const y = (head ? 175 : 290) + ny * (head ? 76 : 59)
      const length = 3 + i % 4
      return <path key={i} d={`M${x - nx * 2} ${y - ny * 2} Q${x + nx * 3 - ny * 2} ${y + ny * 3 + nx * 2} ${x + nx * length} ${y + ny * length}`} />
    })}
  </g>
}

export default function ToyArt({ character, className, silhouette = false, variant = 'full' }: ToyArtProps) {
  const uid = `toy-${useId().replace(/:/g, '')}`
  const ref = (name: string) => `url(#${uid}-${name})`
  const [loadedSource, setLoadedSource] = useState('')
  const file = `${character.id}.png`
  const hasImage = imageWhitelist.has(character.id) || imageWhitelist.has(file) || imageWhitelist.has(`/images/${file}`)
  const imageSource = !silhouette && hasImage ? `${import.meta.env.BASE_URL}images/${file}` : ''
  const sitting = character.pose === 'sit'
  const mood = ((character.mood % 7) + 7) % 7
  const faceOnly = variant === 'face'
  const eyeOffset = mood === 1 ? 2 : mood === 4 ? -2 : 0
  const ears = `M70 107 Q60 79 61 38 Q81 57 99 104 Q83 99 70 107 Z M222 106 Q239 60 258 36 Q259 78 243 111 Q233 104 222 106 Z`
  const title = `${character.name} · ${character.en}${silhouette ? ' · 神秘剪影' : ''}`

  return <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox={faceOnly ? '47 76 226 190' : '0 0 320 380'} width="320" height="380" role="img" aria-labelledby={`${uid}-title`} style={{ display: 'block', maxWidth: '100%', height: 'auto', overflow: 'visible' }}>
    <title id={`${uid}-title`}>{title}</title>
    <defs>
      <radialGradient id={`${uid}-fur`} cx="34%" cy="23%" r="85%">
        <stop stopColor={character.accent} /><stop offset=".42" stopColor={character.color} /><stop offset="1" stopColor={character.color} />
      </radialGradient>
      <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2=".85" y2="1">
        <stop stopColor="#fff" stopOpacity=".24" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#352638" stopOpacity=".32" />
      </linearGradient>
      <radialGradient id={`${uid}-skin`} cx="43%" cy="30%" r="76%">
        <stop stopColor="#fff4df" /><stop offset=".48" stopColor="#f4d7b9" /><stop offset=".8" stopColor="#dcae8e" /><stop offset="1" stopColor="#b87a64" />
      </radialGradient>
      <linearGradient id={`${uid}-ear`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#b77978" /><stop offset=".48" stopColor="#e6b5a9" /><stop offset="1" stopColor="#f7d8c4" />
      </linearGradient>
      <radialGradient id={`${uid}-blush`}>
        <stop stopColor="#e58d8b" stopOpacity=".75" /><stop offset="1" stopColor="#e9a09a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-eye`} cx="35%" cy="25%" r="80%">
        <stop stopColor="#886950" /><stop offset=".36" stopColor="#483226" /><stop offset=".75" stopColor="#251b1b" /><stop offset="1" stopColor="#120f14" />
      </radialGradient>
      <linearGradient id={`${uid}-tooth`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fffefa" /><stop offset=".8" stopColor="#fff9ec" /><stop offset="1" stopColor="#e0cab2" />
      </linearGradient>
      <radialGradient id={`${uid}-belly`} cx="45%" cy="30%" r="70%">
        <stop stopColor="#fff6e8" stopOpacity=".8" /><stop offset="1" stopColor={character.accent} stopOpacity=".15" />
      </radialGradient>
      <filter id={`${uid}-shadow`} x="-40%" y="-70%" width="180%" height="240%"><feGaussianBlur stdDeviation="5" /></filter>
      <filter id={`${uid}-inset`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
        <feOffset dy="3" /><feComposite in2="SourceAlpha" operator="out" />
        <feColorMatrix values="0 0 0 0 .3 0 0 0 0 .15 0 0 0 0 .13 0 0 0 .28 0" />
        <feComposite in2="SourceGraphic" operator="atop" />
      </filter>
      <clipPath id={`${uid}-hood-clip`}><path d={hood} /></clipPath>
      <clipPath id={`${uid}-body-clip`}><path d={torso} /></clipPath>
      <clipPath id={`${uid}-left-arm-clip`}><path d={leftArm} /></clipPath>
      <clipPath id={`${uid}-right-arm-clip`}><path d={rightArm} /></clipPath>
      <clipPath id={`${uid}-mouth-clip`}><path d="M111 197 Q158 210 208 194 Q197 229 159 232 Q125 231 111 197 Z" /></clipPath>
      <pattern id={`${uid}-nap`} patternUnits="userSpaceOnUse" width="12" height="13" patternTransform="rotate(-13)">
        <path d="M2 2q-2 3 0 5M8 7q2 2 1 5" fill="none" stroke="#fff5e9" strokeWidth=".65" strokeLinecap="round" opacity=".26" />
        <path d="M5 0q-1 2 0 3M11 3q-2 2-1 4" fill="none" stroke="#453342" strokeWidth=".5" opacity=".12" />
      </pattern>
    </defs>

    {!faceOnly && <ellipse cx="160" cy={sitting ? 349 : 364} rx={sitting ? 91 : 69} ry="8" fill="#453442" opacity=".16" filter={ref('shadow')} />}
    <g style={{ visibility: imageSource && loadedSource === imageSource ? 'hidden' : 'visible' }}>
      {/* All plush boundaries use tufted paths, with light, nap and curved guard hairs. */}
      {!faceOnly && <g transform={sitting ? 'translate(0 21) scale(1 .89)' : undefined}>
        <path d="M205 290 Q241 275 247 298 Q254 319 229 324 Q219 324 212 319" fill={silhouette ? '#302b39' : ref('fur')} stroke={silhouette ? '#302b39' : character.color} strokeWidth="3" />
        {[{ d: leftArm, clip: 'left-arm-clip' }, { d: rightArm, clip: 'right-arm-clip' }].map(({ d, clip }, index) => <g key={clip}>
          <path d={d} fill={silhouette ? '#302b39' : ref('fur')} />
          {!silhouette && <g clipPath={ref(clip)}><path d={d} fill={ref('shade')} /><path d={d} fill={ref('nap')} /><Fur seed={index + mood} color={character.accent} count={90} /></g>}
        </g>)}
        <path d={torso} fill={silhouette ? '#302b39' : ref('fur')} />
        {!silhouette && <GuardHairs part="body" color={character.accent} />}
        {!silhouette && <g clipPath={ref('body-clip')}>
          <path d={torso} fill={ref('shade')} />
          <ellipse cx="158" cy="289" rx="42" ry="51" fill={ref('belly')} />
          <path d={torso} fill={ref('nap')} />
          <Fur seed={mood + 3} color={character.accent} count={240} />
          <path d="M126 265q-6 8-3 14m64-16q7 11 4 19m-57 36q24 12 47-2" fill="none" stroke="#fff6eb" strokeWidth="2" strokeLinecap="round" opacity=".3" />
          <path d="M158 317q-4 3 0 5" fill="none" stroke={character.color} strokeWidth="1.5" />
        </g>}
        {!silhouette && <g fill={ref('skin')} stroke="#b78972" strokeWidth=".65">
          <path d="M64 297q4-9 13-8q10 1 15 9q-1 14-13 15q-13-1-15-16Z" />
          <path d="M228 297q5-9 14-8q9 1 13 9q-2 14-14 15q-12-2-13-16Z" />
          <g fill="none" stroke="#b6816e" opacity=".6"><path d="M71 300l2 5m4-7 2 6m6-5 1 5M235 299l-1 6m7-7-1 6m7-4-1 5" /></g>
        </g>}
        {(sitting ? [{ x: 106, y: 332, angle: -23 }, { x: 215, y: 332, angle: 23 }] : [{ x: 125, y: 343, angle: -8 }, { x: 195, y: 343, angle: 8 }]).map(({ x, y, angle }, index) => <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path d={sitting ? sittingFoot : standingFoot} fill={silhouette ? '#302b39' : ref('fur')} />
          {!silhouette && <>
            <path d={sitting ? sittingFoot : standingFoot} fill={ref('shade')} />
            <path d={sitting ? sittingFoot : standingFoot} fill={ref('nap')} />
            <ellipse cx="2" cy={sitting ? 12 : 8} rx={sitting ? 19 : 18} ry={sitting ? 22 : 12} fill={ref('skin')} stroke="#b78972" strokeWidth=".65" />
            <path d={sitting ? 'M-11-1q-2 4 0 7M-2-5q-2 5 0 8M8-4q-1 5 1 8M16 1q-1 4 0 6' : 'M-9 2v5M0 0v6M10 1v5'} fill="none" stroke="#bc8b75" strokeLinecap="round" strokeWidth="1.1" opacity=".75" />
            {sitting && <ellipse cx="3" cy="19" rx="10" ry="9" fill="#daa48d" opacity=".25" />}
          </>}
        </g>)}
      </g>}

      <path d={hood} fill={silhouette ? '#302b39' : ref('fur')} />
      {!silhouette && <>
        <GuardHairs part="head" color={character.accent} />
        <g clipPath={ref('hood-clip')}>
          <path d={hood} fill={ref('shade')} />
          <path d={hood} fill={ref('nap')} />
          <Fur seed={mood} color={character.accent} count={300} />
          <Fur seed={mood + 5} color="#fff8eb" count={100} />
          <path d="M57 33q-2 31 12 61M261 29q3 35-15 70M73 150q-9 26-3 48M247 152q11 24 6 40" stroke={character.accent} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".65" />
        </g>
        <path d={ears} fill={ref('ear')} stroke={character.color} strokeWidth="4" strokeLinejoin="round" />
        <path d="M69 51q1 27 9 43M251 49q-3 23-14 46" fill="none" stroke="#fff0dc" strokeWidth="2.5" strokeLinecap="round" opacity=".48" />
        <path d="M72 116q17-13 31-7M218 110q16-10 27 8" fill="none" stroke={character.accent} strokeWidth="5" strokeLinecap="round" />
        <path d="M85 144 C85 119 107 113 130 118 Q158 124 184 117 C209 111 234 125 237 149 L243 175 Q245 207 223 227 Q198 248 160 247 Q117 249 92 223 Q72 202 78 177 Z" fill="#674d49" opacity=".2" transform="translate(0 4)" />
        <path d="M85 142 C88 121 109 115 129 120 Q158 126 185 119 C210 113 232 128 235 149 L241 177 Q241 207 220 226 Q197 245 160 244 Q121 246 96 224 Q77 205 80 179 Z" fill={ref('skin')} stroke="#b98a70" strokeWidth="1.2" />
        <path d="M85 142 C88 121 109 115 129 120 Q158 126 185 119 C210 113 232 128 235 149 L241 177 Q241 207 220 226 Q197 245 160 244 Q121 246 96 224 Q77 205 80 179 Z" fill="transparent" filter={ref('inset')} />
        <path d="M97 141q12-19 35-12M190 128q23-5 34 16" fill="none" stroke="#fff8e7" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        <ellipse cx="105" cy="196" rx="24" ry="17" fill={ref('blush')} />
        <ellipse cx="218" cy="194" rx="23" ry="17" fill={ref('blush')} />

        {[{ x: 124, tilt: -5 }, { x: 196, tilt: 5 }].map(({ x, tilt }, index) => <g key={x} transform={`translate(${x} ${167 + (index === 1 && mood === 5 ? -2 : 0)}) rotate(${tilt})`}>
          <ellipse cy="2" rx="23" ry="26" fill="#b77e64" opacity=".3" />
          <ellipse rx="22" ry="25" fill="#fffaf0" stroke="#875b48" strokeWidth="1.2" />
          <ellipse cx={eyeOffset} cy="1" rx="16.3" ry="20.5" fill={ref('eye')} />
          <ellipse cx={eyeOffset + 1} cy="1" rx="9.5" ry="14" fill="#17141a" />
          <path d="M-12 9q10 13 22 0" fill="none" stroke="#be976b" strokeWidth="1.5" opacity=".45" />
          <ellipse cx={eyeOffset - 5} cy="-9" rx="6.1" ry="7.1" fill="#fff" transform="rotate(-18)" />
          <circle cx={eyeOffset + 7} cy="7" r="3" fill="#fff6e2" opacity=".9" />
          <circle cx={eyeOffset - 4} cy="13" r="1.5" fill="#fff" opacity=".55" />
          <path d="M-21-5q2-23 22-22q14 0 21 17" fill="none" stroke="#725044" strokeWidth="2.6" strokeLinecap="round" />
        </g>)}
        <path d={mood === 2 ? 'M102 134q14-8 27-4M185 131q14-7 27 3' : 'M103 134q13-6 24-3M186 131q13-5 25 3'} fill="none" stroke="#795344" strokeWidth="2.3" strokeLinecap="round" />
        <ellipse cx="161" cy="191" rx="10" ry="5.5" fill="#b98165" opacity=".25" />
        <path d="M152 188q9-6 18 0q-4 10-9 10q-6-1-9-10Z" fill="#9a6a51" />
        <path d="M155 187q6-3 11 0" fill="none" stroke="#fff1d4" strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
        <path d="M111 197 Q158 210 208 194 Q197 229 159 232 Q125 231 111 197 Z" fill="#56342f" stroke="#865142" strokeWidth="1.4" strokeLinejoin="round" />
        <g clipPath={ref('mouth-clip')}>
          <ellipse cx="166" cy="234" rx="24" ry="11" fill="#bc7771" />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 112 + i * 10.5
            const y = 198 + Math.sin((i / 8) * Math.PI) * 6 - i * .35
            return <path key={i} data-tooth={i + 1} d={`M${x} ${y - 3} Q${x + 5} ${y - 1} ${x + 10.5} ${y - 3} L${x + 5.4} ${y + 15 + (i % 2)} Q${x + 4.8} ${y + 16} ${x + 4.2} ${y + 14} Z`} fill={ref('tooth')} stroke="#c8ab91" strokeWidth=".55" strokeLinejoin="round" />
          })}
        </g>
        <path d="M107 195q4 5 8 1M205 193q4 3 7-2" fill="none" stroke="#96644f" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M138 237q22 6 43-2" stroke="#fff4dc" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".5" />
        <g fill="#b47b62" opacity=".4"><circle cx="96" cy="195" r="1.2" /><circle cx="102" cy="201" r=".9" /><circle cx="220" cy="198" r="1.2" /><circle cx="226" cy="192" r=".9" /></g>
        <path d="M83 223l5 7 3-3 6 9 5-4 8 9 4-4 10 7 5-3M199 244l6-6 5 3 8-9 5 3 7-10 4 1 6-9" fill="none" stroke={character.accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
        {character.secret && <g transform="translate(163 101)" fill="#fff6d9" stroke="#9a785a" strokeWidth=".65"><path d="M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z" /><circle cx="13" cy="-6" r="1.6" /><circle cx="-12" cy="3" r="1" /></g>}
      </>}
    </g>
    {imageSource && <image key={imageSource} href={imageSource} width="320" height="380" preserveAspectRatio="xMidYMid meet" style={{ visibility: loadedSource === imageSource ? 'visible' : 'hidden' }} onLoad={() => setLoadedSource(imageSource)} onError={() => setLoadedSource('')} />}
  </svg>
}
