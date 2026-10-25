/** @template T @param {T[]} phrases @param {()=>number} random @returns {T[]} */
export function buildRound(phrases,random=Math.random){
 if(phrases.length<2)throw Error('A listening round needs at least two expressions');
 const pool=[...phrases];
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 // Short scenes repeat one expression; longer scenes rotate through all their content.
 return Array.from({length:Math.max(3,Math.min(5,pool.length))},(_,i)=>pool[i%pool.length]);
}
