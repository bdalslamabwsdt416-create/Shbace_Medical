// Educational timing and vector model. QT is derived from the entered Bazett QTc setting (QT = QTc × √RR). Not a patient ECG or an electrophysiology solver.
export const DEFAULTS={rate:72,pr:160,qrs:90,qtc:410,axis:60};
export const LEADS=[['I',0],['II',60],['III',120],['aVR',-150],['aVL',-30],['aVF',90]];
export function normalize(input){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)));
 return {
  rate:clamp(input.rate??72,40,220),
  pr:clamp(input.pr??160,40,320),
  qrs:clamp(input.qrs??90,30,160),
  qtc:clamp(input.qtc??410,300,500),
  axis:clamp(input.axis??60,-180,180)
 };
}
export function timing(input){const s=normalize(input),rr=60/s.rate,pr=s.pr/1000,qrs=s.qrs/1000,qt=s.qtc/1000*Math.sqrt(rr),tDuration=Math.min(.16,qt-qrs-.025),pEnd=Math.min(.09,Math.max(.025,pr*.62));return {...s,rr,prS:pr,qrsS:qrs,qt,tDuration,pEnd,qrsEnd:pr+qrs,tStart:pr+qt-tDuration,tEnd:pr+qt};}
const smooth=x=>x<=0||x>=1?0:Math.sin(Math.PI*x)**2;
export function components(t,input){
 const s=timing(input),x=((t%s.rr)+s.rr)%s.rr,p=.14*smooth(x/s.pEnd),q=(x-s.prS)/s.qrsS;
 const points=[[0,0],[.14,-.15],[.34,1.05],[.65,-.28],[1,0]];
 let qrs=0;if(q>=0&&q<1){for(let i=1;i<points.length;i++)if(q<=points[i][0]){const [a,v]=points[i-1],[b,w]=points[i];qrs=v+(w-v)*(q-a)/(b-a);break;}}
 // At a fast rate, T-wave recovery can extend into the next RR cycle.
 // Wrap its phase rather than truncating it or silently shortening the PR interval.
 const tElapsed=((x-s.tStart)%s.rr+s.rr)%s.rr;
 const tWave=tElapsed<=s.tDuration ? .3*smooth(tElapsed/s.tDuration) : 0;
 return {p,qrs,t:tWave,qPhase:q};
}
export function voltage(t,input,lead=60){const c=components(t,input),axis=(input.axis??60)-lead,theta=axis*Math.PI/180;const transverse=c.qPhase>=0&&c.qPhase<=1?.12*Math.sin(theta)*Math.sin(2*Math.PI*c.qPhase):0;return c.p*Math.cos((60-lead)*Math.PI/180)+c.qrs*Math.cos(theta)+transverse+c.t*Math.cos(theta);}
export function stageAt(t,input){const s=timing(input),x=((t%s.rr)+s.rr)%s.rr;if(x<.008)return 0;if(x<s.pEnd)return 1;if(x<s.prS)return 2;if(x<s.prS+s.qrsS*.27)return 3;if(x<s.qrsEnd)return 4;if(x<s.tEnd)return 5;return 6;}
export function stageTime(index,input){const s=timing(input);return [0,.045,(.09+s.prS)/2,s.prS+s.qrsS*.13,s.prS+s.qrsS*.65,s.tStart+s.tDuration/2,s.tEnd+.01][index];}
export function interval(key,input){const s=timing(input);return {p:[0,s.pEnd],pr:[0,s.prS],qrs:[s.prS,s.qrsEnd],st:[s.qrsEnd,s.tStart],t:[s.tStart,s.tEnd],qt:[s.prS,s.tEnd],rr:[s.prS+s.qrsS*.34,s.prS+s.qrsS*.34+s.rr]}[key];}
export function axisLabel(degrees){return degrees>=-30&&degrees<=90?'Normal frontal axis':degrees< -30&&degrees>=-90?'Left axis deviation':degrees>90?'Right axis deviation':'Extreme axis deviation';}
export const PRESETS={normal:{...DEFAULTS},av:{...DEFAULTS,pr:280},brady:{...DEFAULTS,rate:48},tachy:{...DEFAULTS,rate:100},wide:{...DEFAULTS,qrs:150}};

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]