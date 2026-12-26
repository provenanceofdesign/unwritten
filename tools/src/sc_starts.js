/* Score, wider (Rin 12-26 "Work on score please", after the Glyphs round): starting points from nearly silent to very full.
   Each one is only settings the visible controls reach. Order: quiet first, full last. How far Surprise may take each one is in family_sc.js. */
(()=>{const B={kind:'score',bloom:0,svApCfg:'independent',svApN:'standard',svApA:'flat',svPl:'free',svPhr:'phrased'},on=(sc,p)=>({svScf:sc,svSP:{[sc]:p}});
 const N={
 score12:{n:'Fermata',palette:'ink',svNot:['fermatas'],svAbs:[],svArr:'scattered',svScf:'none',svDen:.1,svEmpty:.8,svSzN:1,svMot:1,svFocus:1},
 score13:{n:'Whole note',palette:'klein',svNot:['notes'],svAbs:['circles'],svArr:'scattered',svScf:'none',svDen:.05,svEmpty:.9,svSzN:1,svSzA:1,svVar:'dramatic',svMot:1,svFocus:1},
 score14:{n:'Lullaby',palette:'pastel',svNot:['notes'],svAbs:['circles','semicircles'],svApA:'soft',svArr:'scattered',...on('bend',{n:5,sp:.6,curv:.8}),svDen:.35,svEmpty:.4,svLnA:.4,svSzA:.8,svSzN:.6,svMot:2,svFocus:1},
 score15:{n:'Moonrise',palette:'tide',svNot:['notes'],svAbs:['circles'],svArr:'scattered',...on('wave',{n:20,sp:1.1,amp:1,freq:1.6}),svPl:'on',svDen:.3,svEmpty:.4,svLnA:.8,svSzN:.7,svSzA:.4,svBal:.45,svMot:2,svFocus:1},
 score16:{n:'Midnight squares',palette:'ultra',svSys:'jeong',svNot:['notes'],svAbs:['circles'],svArr:'columns',...on('grid',{rows:5,cols:5}),svPl:'between',svDen:.75,svEmpty:.3,svSzN:1,svSzA:.6,svBal:.85,svLnA:.4},
 score17:{n:'Madrigal',palette:'gilt',svSys:'mensural',svNot:['notes','clefs'],svAbs:[],svArr:'rows',...on('wave',{n:12,sp:1.1,amp:.7,freq:1.5}),svPl:'on',svOrN:'follow',svDen:1,svEmpty:.1,svLnA:.6,svSzN:.7,svMot:3,svDev:.6},
 score18:{n:'Canon',palette:'neon',svSys:'pianoroll',svNot:['notes'],svAbs:[],svArr:'cascade',...on('grid',{rows:16,cols:12,sp:1}),svPl:'between',svPhr:'even',svDen:1,svEmpty:0,svSzN:.9,svLnA:.25,svMot:3,svDev:.5,svFill:'next'},
 score19:{n:'Punch card',palette:'news',svNot:[],svAbs:['bars'],svAsp:-1.3,svArr:'grid',svScf:'none',svDen:.6,svEmpty:.15,svSzA:.6,svVar:'even'},
 score20:{n:'Player piano',palette:'news',svSys:'pianoroll',svNot:['notes'],svAbs:[],svArr:'rows',...on('staff',{count:8,lines:1}),svPl:'on',svDen:1,svEmpty:.05,svLnA:.4,svSzN:.5,svMot:3,svDev:.6},
 score21:{n:'Rainfall',palette:'tide',svNot:[],svAbs:['bars'],svAsp:-2.4,svPropVar:.8,svArr:'columns',svScf:'none',svDen:.9,svEmpty:.15,svSzA:.35,svVar:'some',svFill:'fade'},
 score22:{n:'Sketchbook',palette:'paper',svNot:['notes','clefs','curves','gest'],svAbs:['circles','waves'],svApN:'hand',svApA:'hand',svArr:'rows',...on('staff',{count:3,lines:5,lsp:1.8}),svPl:'on',svLn:'sketch',svLnA:.7,svDen:.7,svEmpty:.2,svSzN:.9,svBal:.8,svMot:3,svDev:.8},
 score23:{n:'Loud and soft',palette:'tomato',svNot:['dynamics'],svAbs:[],svArr:'scattered',svScf:'none',svDen:.6,svEmpty:.2,svSzN:1,svVar:'dramatic',svFocus:3,svMot:2},
 score24:{n:'Time after time',palette:'klein',svNot:['repeats','timesig'],svAbs:[],svArr:'diagonal',svScf:'none',svDen:.8,svEmpty:.1,svSzN:1,svVar:'dramatic',svMot:2,svDev:.3,svFocus:1},
 score25:{n:'Crescendo',palette:'ink',svNot:['notes'],svAbs:[],svArr:'rows',svScf:'none',svDen:1,svEmpty:0,svSzN:.35,svVar:'some',svPhr:'accel'},
 score26:{n:'Whirlpool',palette:'paper',svNot:['notes','accidentals'],svAbs:[],svArr:'scattered',...on('spiral',{turns:5,sp:1}),svPl:'on',svOrN:'follow',svPhr:'even',svDen:.9,svEmpty:0,svLnA:.5,svSzN:.45},
 score27:{n:'Nautilus',palette:'jungle',svNot:[],svAbs:['circles','semicircles'],svArr:'scattered',...on('spiral',{turns:4,sp:1.3}),svPl:'on',svOrA:'follow',svPhr:'even',svDen:1,svEmpty:0,svLnA:.2,svSzA:.6,svVar:'some',svFill:'piece'},
 score28:{n:'Carousel',palette:'jungle',svNot:[],svAbs:['semicircles','triangles','arches'],svArr:'scattered',...on('rings',{n:6,sp:1.1}),svPl:'on',svOrA:'follow',svPhr:'even',svDen:1,svEmpty:0,svLnA:.3,svSzA:.75,svVar:'even'},
 score29:{n:'Fanfare',palette:'bauhaus',svNot:['notes'],svAbs:['bars','circles','triangles','semicircles'],svAsp:1.5,svArr:'scattered',...on('fan',{n:21,spread:170}),svPl:'on',svOrN:'follow',svOrA:'follow',svPhr:'decel',svDen:1,svEmpty:.05,svLnA:.5,svSzA:.55,svBal:.3,svVar:'dramatic'},
 score30:{n:'Roof tiles',palette:'tide',svNot:[],svAbs:['semicircles'],svArr:'rows',...on('staff',{count:8,lines:1}),svPl:'on',svPhr:'even',svDen:1,svEmpty:0,svSzA:.9,svVar:'some',svFill:'lighter',svLn:'invisible'},
 score31:{n:'Clef wall',palette:'paper',svNot:['clefs'],svAbs:[],svArr:'grid',svScf:'none',svPhr:'even',svDen:1,svEmpty:0,svSzN:1,svVar:'dramatic'},
 score32:{n:'Paper moon',palette:'jungle',svNot:[],svAbs:['semicircles','triangles','squares','stripes'],svForm:'circle',svFormC:'marks',svArr:'scattered',svScf:'none',svOrA:'random',svPhr:'even',svDen:1,svEmpty:0,svSzA:.8,svVar:'some'},
 score33:{n:'Sirens',palette:'neon',svNot:[],svAbs:['waves','zigzags'],svApA:'outline',svAsp:2,svArr:'rows',...on('wave',{n:9,sp:1,amp:.8,freq:3}),svDen:1,svEmpty:0,svSzA:.7,svLnA:.4},
 score34:{n:'Equaliser',palette:'neon',svNot:[],svAbs:['bars','stripes'],svAsp:-2.6,svArr:'rows',svScf:'none',svPhr:'accel',svDen:1,svEmpty:0,svSzA:1,svVar:'dramatic',svFill:'fade'},
 score35:{n:'Patchwork',palette:'bauhaus',svNot:[],svAbs:['semicircles','triangles','squares','arches','stripes'],svArr:'grid',svScf:'none',svOrA:'random',svPhr:'even',svDen:1,svEmpty:0,svSzA:1,svVar:'even'},
 score36:{n:'Carnival',palette:'process',svNot:['notes','clefs','dynamics','artic','alt'],svAbs:['circles','semicircles','bars','triangles','squares','arches','stripes','diamonds','crosses','waves','zigzags'],svArr:'scattered',svScf:'none',svOrN:'random',svOrA:'random',svPhr:'even',svDen:1,svEmpty:0,svSzN:.6,svSzA:.6,svVar:'dramatic',svBal:.4},
 score37:{n:'Thunder',palette:'ink',svSys:'graphic',svNot:['notes'],svAbs:['bars','waves','zigzags'],svApN:'hand',svApA:'hatched',svArr:'diagonal',...on('contour',{n:18,sp:1,cx:1}),svDen:1,svEmpty:0,svLn:'sketch',svLnA:.7,svSzN:.7,svSzA:.7,svVar:'dramatic'}};
 const old={...PRESETS};for(const k in PRESETS)delete PRESETS[k];let last='';for(const k in old)if(old[k].kind==='score')last=k;
 for(const k in old){PRESETS[k]=old[k];if(k===last)for(const q in N)PRESETS[q]={...B,...N[q]}}
})();
