// A header and a zero-filled payload for offline validation only. Never sent to Sarvam.
export function wav(sec=12){
 const b=Buffer.alloc(44+16000*2*sec)
 b.write('RIFF');b.write('WAVEfmt ',8);b.write('data',36)
 for(const [off,n] of [[4,b.length-8],[16,16],[24,16000],[28,32000],[40,b.length-44]])b.writeUInt32LE(n,off)
 for(const [off,n] of [[20,1],[22,1],[32,2],[34,16]])b.writeUInt16LE(n,off)
 return new Blob([b],{type:'audio/wav'})
}
export const mockDB={prepare:()=>({bind:()=>({first:()=>({hits:1})})})}
