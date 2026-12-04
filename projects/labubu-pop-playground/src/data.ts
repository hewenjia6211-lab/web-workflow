export type SeriesId = 'macaron' | 'seat' | 'energy'
export type Character = { id: string; series: SeriesId; name: string; en: string; color: string; accent: string; secret: boolean; pose: 'stand' | 'sit'; mood: number }
export type Series = { id: SeriesId; name: string; en: string; subtitle: string; color: string; release: string; characters: Character[] }
const rows: [SeriesId, string, string, string, string, string, [string, string, string, string][]][] = [
  ['macaron', '心动马卡龙', 'Exciting Macaron', '一口软萌，刚好心动。', '#ffb4c5', 'VOL. 01', [
    ['荔枝莓莓', 'Lychee Berry', '#eda2b7', '#f8cbd5'], ['海盐椰子', 'Sea Salt Coconut', '#9ccbd2', '#d5eceb'], ['豆乳酥酥', 'Soymilk', '#e9d9b7', '#fbf0d4'], ['太妃糖', 'Toffee', '#be9373', '#e4c4a3'], ['青提果果', 'Green Grape', '#b4cca4', '#d8e5c9'], ['芝麻豆豆', 'Sesame Bean', '#a9a5a7', '#d6cfd0'], ['栗子可可', 'Chestnut Cocoa', '#725143', '#b79075'],
  ]],
  ['seat', '坐坐派对', 'Have a Seat', '坐下来，和小情绪做朋友。', '#ffe08a', 'VOL. 02', [
    ['羞答答', 'SISI', '#e5b5c2', '#f6dce0'], ['闹哄哄', 'HEHE', '#b9c5b0', '#e0e6d6'], ['曲奇', 'BABA', '#d4b698', '#efdfc7'], ['巴巴', 'ZIZI', '#b9b3cd', '#e0daec'], ['嘻嘻', 'DADA', '#c9b4a0', '#e8daca'], ['思思', 'QUQU', '#d7cda4', '#f2edcf'], ['趣多多', 'DUODUO', '#a7856a', '#d1b593'],
  ]],
  ['energy', '前方高能', 'Big into Energy', '把好心情，随身携带。', '#b9d7bd', 'VOL. 03', [
    ['爱意', 'LOVE', '#dc868e', '#f5c5be'], ['快乐', 'HAPPINESS', '#eab06e', '#ffdb9b'], ['忠诚', 'LOYALTY', '#9ac6d1', '#d0e5f0'], ['平静', 'SERENITY', '#b8abd1', '#dfd4ed'], ['希望', 'HOPE', '#a6c2a0', '#d7e6c8'], ['幸运', 'LUCK', '#e5bd7c', '#f8dfad'], ['本我', 'ID', '#686874', '#c2b1d0'],
  ]],
]
export const SERIES: Series[] = rows.map(([id,name,en,subtitle,color,release,characters]) => ({ id,name,en,subtitle,color,release,characters: characters.map(([n,e,c,a],index) => ({ id: `${id}-${index === 6 ? 'secret' : index + 1}`,series:id,name:n,en:e,color:c,accent:a,secret:index===6,pose:id==='seat'?'sit':'stand',mood:index })) }))
export const CHARACTERS = SERIES.flatMap(s=>s.characters)
export const BY_ID = Object.fromEntries(CHARACTERS.map(c=>[c.id,c])) as Record<string,Character>
export const PRICE = 99
export const SET_PRICE = 594
/** Exactly 1/72 hidden, otherwise the six regulars share the remaining mass (71/432 each). */
export function drawSingle(series: SeriesId, lucky: boolean): Character {
  const list=SERIES.find(s=>s.id===series)!.characters
  return Math.random() < (lucky ? 0.5 : 1/72) ? list[6] : list[Math.floor(Math.random()*6)]
}
/** A sealed set: six distinct regulars; a 1/72 chance per set replaces one with the hidden. */
export function drawSet(series: SeriesId,lucky:boolean): Character[] {
  const list=SERIES.find(s=>s.id===series)!.characters
  const result=[...list.slice(0,6)]
  for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
  if(Math.random() < (lucky?1:1/72)) result[Math.floor(Math.random()*6)]=list[6]
  return result
}
