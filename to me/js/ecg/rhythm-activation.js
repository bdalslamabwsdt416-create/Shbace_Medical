// Schematic electrical landmarks, in unchanged BodyParts3D mesh coordinates.
// These are teaching overlays, not segmented or patient-specific conduction tissue.
export const LANDMARKS={
 sa:[-.43,.27,.015],av:[-.18,-.015,.07],his:[-.10,-.13,.10],
 upperNode:[-.18,.075,.08],lowerNode:[-.18,-.055,.08],
 accessoryVentricle:[.36,-.27,.25],accessoryAtrium:[.18,.08,-.20],
 interatrial:[-.22,.12,-.20]
};
// Multiple early subendocardial/septal sites; not a single wave from the apex.
// Qualitative order informed by human activation mapping (Durrer et al.).
export const VENTRICULAR_SITES=[
 {position:[-.075,-.19,.06],delay:.002},
 {position:[.035,-.26,-.12],delay:.006},
 {position:[.19,-.38,.04],delay:.009},
 {position:[-.20,-.28,.18],delay:.012}
];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export function ventricularArrival(position){
 const spread=Math.min(...VENTRICULAR_SITES.map(s=>s.delay+distance(position,s.position)*.105));
 // Late basal tissue; maximum timing remains inside the 85 ms teaching QRS.
 const basalDelay=Math.max(0,position[1]+.03)*.05;
 return Math.min(.074,spread+basalDelay);
}
export function atrialOrigin(id,region){
 if(id==='avrt')return LANDMARKS.accessoryAtrium;
 if(id==='avnrt')return LANDMARKS.upperNode;
 if(id==='flutter'&&region==='leftAtrium')return LANDMARKS.interatrial;
 return LANDMARKS.sa;
}

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]