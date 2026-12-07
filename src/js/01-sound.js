// ---------- Sound: generated with Web Audio, no files. Toggle with the speaker button. ----------
function soundOn(){try{return localStorage.getItem('northHallSound')!=='off'}catch{return true}}
let audioCtx=null;
function audio(){if(!soundOn())return null;try{audioCtx||=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch{audioCtx=null}return audioCtx}
function tone(freq,start,len,vol=.12,type='sine'){const a=audio();if(!a)return;vol*=volumeScale();if(vol<=0)return;const o=a.createOscillator(),v=a.createGain(),t0=a.currentTime+start;o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(vol,t0+.01);v.gain.exponentialRampToValueAtTime(.0008,t0+len);o.connect(v).connect(a.destination);o.start(t0);o.stop(t0+len+.05)}
function noise(start,len,vol=.08){const a=audio();if(!a)return;vol*=volumeScale();if(vol<=0)return;const b=a.createBuffer(1,Math.floor(a.sampleRate*len),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.3?1:.3);const src=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain(),t0=a.currentTime+start;f.type='bandpass';f.frequency.value=1800;v.gain.setValueAtTime(vol,t0);v.gain.exponentialRampToValueAtTime(.001,t0+len);src.buffer=b;src.connect(f).connect(v).connect(a.destination);src.start(t0)}
function sfx(name){try{({
 tap:()=>tone(660,0,.05,.035,'triangle'),
 bell:()=>{tone(659,0,.9,.1);tone(523,.35,1.1,.1)},
 tardy:()=>{tone(150,0,.35,.09,'square');tone(140,.38,.4,.09,'square')},
 coin:()=>{tone(988,0,.12,.08,'square');tone(1319,.09,.3,.07,'square')},
 good:()=>{tone(523,0,.15,.08);tone(659,.08,.15,.08);tone(784,.16,.3,.08)},
 bad:()=>{tone(311,0,.25,.07,'triangle');tone(262,.15,.35,.07,'triangle')},
 applause:()=>{for(let k=0;k<6;k++)noise(k*.12,.25,.06)},
 tick:()=>tone(1200,0,.04,.05,'square'),
 fanfare:()=>{[523,659,784,1047].forEach((f,k)=>tone(f,k*.14,.5,.09,'triangle'));tone(1047,.6,1.2,.08,'triangle');tone(784,.6,1.2,.06);noise(.7,.8,.05)},
 lose:()=>{tone(392,0,.6,.07);tone(330,.3,.8,.07);tone(262,.6,1.2,.07)}
})[name]()}catch{}}
function toggleSound(){try{localStorage.setItem('northHallSound',soundOn()?'off':'on')}catch{}$('soundBtn').textContent=soundOn()?'🔊 Sound on':'🔈 Sound off';if(soundOn())sfx('good')}
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('.pads'))sfx('tap')},true);
