export type Model = { pi: number[]; a: number[][]; heads: number[] };
export const defaults: Model = {pi:[.5,.5],a:[[.95,.05],[.2,.8]],heads:[.5,.1]};
export function validate(m: Model) {
  if(m.pi.length!==2 || m.a.length!==2 || m.heads.length!==2 || m.a.some(r=>r.length!==2)) throw Error('Two states are required.');
  for(const row of [m.pi,...m.a,m.heads]) if(row.some(x=>!Number.isFinite(x)||x<0||x>1)) throw Error('Probabilities must be between 0 and 1.');
  for(const row of [m.pi,...m.a]) if(Math.abs(row[0]+row[1]-1)>1e-12) throw Error('Probability rows must sum to 1.');
}
export function parse(text: string) {
  if(/[^HTht\s,]/.test(text)) throw Error('Use H and T only; spaces and commas are allowed.');
  const o=text.toUpperCase().replace(/[\s,]/g,'');
  if(!o.length || o.length>50) throw Error('Enter 1-50 observations.');
  return o;
}
export function infer(text: string,m: Model=defaults) {
  validate(m); const o=parse(text); const n=o.length;
  const emission=(t:number,j:number)=>o[t]==='H'?m.heads[j]:1-m.heads[j];
  const scores:number[][]=[], pointers:number[][]=[], candidates:number[][][]=[];
  scores.push(m.pi.map((p,j)=>Math.log(p)+Math.log(emission(0,j)))); pointers.push([-1,-1]); candidates.push([[],[]]);
  for(let t=1;t<n;t++) {
    const c=[0,1].map(j=>[0,1].map(i=>scores[t-1][i]+Math.log(m.a[i][j])));
    const p=c.map(r=>r[0]>=r[1]?0:1);
    candidates.push(c); pointers.push(p); scores.push(c.map((r,j)=>r[p[j]]+Math.log(emission(t,j))));
  }
  const last=scores[n-1][0]>=scores[n-1][1]?0:1; const best=scores[n-1][last];
  const path:number[]=[];
  if(Number.isFinite(best)) {path[n-1]=last; for(let t=n-1;t>0;t--) path[t-1]=pointers[t][path[t]];}
  const alpha:number[][]=[], beta:number[][]=[], gamma:number[][]=[], scales:number[]=[];
  for(let t=0;t<n;t++) {
    const u=[0,1].map(j=>emission(t,j)*(t===0?m.pi[j]:alpha[t-1][0]*m.a[0][j]+alpha[t-1][1]*m.a[1][j]));
    const c=u[0]+u[1]; scales.push(c);
    if(c===0) return {o,scores,pointers,candidates,path,best,alpha,beta,gamma,scales,logLikelihood:-Infinity,possible:false};
    alpha.push(u.map(x=>x/c));
  }
  beta[n-1]=[1,1];
  for(let t=n-2;t>=0;t--) beta[t]=[0,1].map(i=>(m.a[i][0]*emission(t+1,0)*beta[t+1][0]+m.a[i][1]*emission(t+1,1)*beta[t+1][1])/scales[t+1]);
  for(let t=0;t<n;t++) {const r=alpha[t].map((x,j)=>x*beta[t][j]); gamma.push(r.map(x=>x/(r[0]+r[1])));}
  return {o,scores,pointers,candidates,path,best,alpha,beta,gamma,scales,logLikelihood:scales.reduce((s,c)=>s+Math.log(c),0),possible:true};
}
export function simulate(n:number,seed:number,m:Model=defaults) {
  validate(m); if(!Number.isInteger(n)||n<1||n>50||!Number.isInteger(seed)) throw Error('Length must be 1-50 and seed an integer.');
  let s=seed>>>0; const rand=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296;};
  let state=rand()<m.pi[0]?0:1; let observations=''; const truth:number[]=[];
  for(let t=0;t<n;t++){if(t) state=rand()<m.a[state][0]?0:1; truth.push(state); observations+=rand()<m.heads[state]?'H':'T';}
  return {observations,truth};
}
