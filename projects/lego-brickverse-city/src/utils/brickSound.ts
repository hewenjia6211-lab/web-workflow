let context: AudioContext | null = null
let enabled = false
export async function setSoundEnabled(value: boolean) {
  enabled = value
  if (value) { context ??= new AudioContext(); await context.resume() }
}
export function isSoundEnabled() { return enabled }
function tone(time:number, frequency:number, end:number, duration:number, volume:number, type:OscillatorType='sine') {
  if (!context) return
  const osc=context.createOscillator(), gain=context.createGain()
  osc.type=type; osc.frequency.setValueAtTime(frequency,time); osc.frequency.exponentialRampToValueAtTime(end,time+duration)
  gain.gain.setValueAtTime(volume,time); gain.gain.exponentialRampToValueAtTime(.0001,time+duration)
  osc.connect(gain);gain.connect(context.destination);osc.start(time);osc.stop(time+duration)
}
export function playBrickSnap(pitchOffset=0) {
  if(!enabled||!context)return
  const t=context.currentTime, pitch=Math.pow(2,(pitchOffset+Math.random()*.8-.4)/12)
  tone(t,220*pitch,95*pitch,.13,.09,'triangle')
  const buffer=context.createBuffer(1,Math.floor(context.sampleRate*.045),context.sampleRate)
  const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/data.length*8)
  const noise=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain()
  noise.buffer=buffer;filter.type='bandpass';filter.frequency.value=(1800+Math.random()*1400)*pitch;filter.Q.value=1.8;gain.gain.value=.15
  noise.connect(filter);filter.connect(gain);gain.connect(context.destination);noise.start(t+.028)
}
export function playBrickPop(){if(enabled&&context)tone(context.currentTime,550,1300,.065,.06,'triangle')}
export function playFanfare(){if(!enabled||!context)return;const start=context.currentTime;[261.63,329.63,392,523.25].forEach((f,i)=>tone(start+i*.085,f,f,.32,.035,'triangle'))}
