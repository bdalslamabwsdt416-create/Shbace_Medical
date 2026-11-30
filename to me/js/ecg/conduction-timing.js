import './shbace-ecg-ui.js?v=shbace-design-system-12';
// One shared educational clock for pathways, phase labels and ECG overlays.
// His activation precedes QRS; Purkinje activity overlaps ventricular activation.
import {timing} from './ecg-model.js?v=integrated-5';
export const CONDUCTION_COLORS={sa:'#8ef05d',atrial:'#45e3d5',av:'#ff526f',his:'#ff9b38',bundle:'#ffe35e',purkinje:'#d879ff',recovery:'#e5e9ed',rest:'#82938e'};
export function conductionWindows(input){const s=timing(input),avStart=s.pEnd,avEnd=Math.max(avStart+.004,s.prS-.025),hisEnd=Math.max(avEnd+.006,s.prS-.012),bundleEnd=Math.max(hisEnd+.006,Math.min(s.prS+s.qrsS*.22,s.qrsEnd-.006)),recoveryEnd=Math.min(s.tEnd,s.rr);return {sa:[0,.012],atrial:[0,s.pEnd],av:[avStart,avEnd],his:[avEnd,hisEnd],bundle:[hisEnd,bundleEnd],purkinje:[s.prS,s.qrsEnd],recovery:[s.tStart,s.tEnd],rest:[recoveryEnd,s.rr],hasRest:recoveryEnd<s.rr-.002,rr:s.rr};}
export function conductionStage(t,input){const s=timing(input),w=conductionWindows(input),x=((t%s.rr)+s.rr)%s.rr;if(x<.008)return 0;if(x<s.pEnd)return 1;if(x<w.his[0])return 2;if(x<w.bundle[0])return 3;if(x<w.bundle[1])return 4;if(x<s.qrsEnd)return 5;if(x<Math.min(s.tEnd,s.rr))return 6;return 7;}
export function conductionStageTime(i,input){const s=timing(input),w=conductionWindows(input),restTime=w.hasRest?(w.rest[0]+w.rest[1])/2:s.rr-.001;return [0,s.pEnd*.5,(w.av[0]+w.av[1])/2,(w.his[0]+w.his[1])/2,(w.bundle[0]+w.bundle[1])/2,(w.bundle[1]+s.qrsEnd)/2,(s.qrsEnd+Math.min(s.tEnd,s.rr))/2,restTime][i];}
export const STAGE_KEYS=['sa','atrial','av','his','bundle','purkinje','recovery','rest'];
export function pathwayProgress(kind,t,input,branchDelay=0){const w=conductionWindows(input),range=w[kind];if(!range)return -1;const duration=range[1]-range[0],a=range[0]+branchDelay*duration,b=range[1];if(kind==='recovery'){const elapsed=((t-a)%w.rr+w.rr)%w.rr,visibleDuration=Math.max(.001,b-a);return elapsed<=visibleDuration?elapsed/visibleDuration:-1;}return (t-a)/(b-a);}
