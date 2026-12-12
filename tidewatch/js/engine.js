/* Tidewatch deterministic simulation. No browser dependencies. */
(function(root){
'use strict';
const upgrades={bow:{name:'Reinforced Ice Bow',cost:12},winch:{name:'Steam Winch',cost:10},tank:{name:'Auxiliary Tank',cost:9},sonar:{name:'Sonar Ping',cost:8},lantern:{name:'Storm Lantern',cost:8}};
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
function create(seed=1847,mode='expedition'){
 const s={version:1,mode:Rules.mode(mode),rng:seed>>>0,seed:seed>>>0,day:1,watch:0,x:0,y:3,hull:100,fuel:44,warmth:90,cargo:0,scrap:0,bank:0,upgrades:[],status:'sailing',log:['Orders: recover cargo and return to the western beacon.'],cells:[]};
 for(let y=0;y<7;y++)for(let x=0;x<9;x++){let n=random(s);s.cells.push({x,y,kind:x===0&&y===3?'beacon':(x===1&&y===3)||(x===7&&y===1)?'fjord':n<.17?'rock':n<.38?'wreck':'sea',ice:random(s)<.22,stock:2});}
 for(const c of s.cells)if(c.kind==='beacon'||c.kind==='fjord')c.ice=false;return s;
}
const cell=(s,x=s.x,y=s.y)=>s.cells.find(c=>c.x===x&&c.y===y);
const has=(s,k)=>s.upgrades.includes(k);
const capacity=s=>has(s,'tank')?70:48;
function note(s,t){s.log.push(t);s.log=s.log.slice(-35);}
function drift(s){for(const c of s.cells){if(c.kind==='sea'||c.kind==='wreck')c.ice=random(s)<Math.min(.52,.12+s.day*.045);}note(s,'Ice report: channels shifted overnight.');}
function tick(s){s.watch++;s.warmth-=has(s,'lantern')?2:5;if(s.watch===4){s.watch=0;s.day++;drift(s);let hit=Math.floor(random(s)*(4+s.day));s.hull-=hit;note(s,`Squall: ${hit} hull damage.`);}s.hull=Math.max(0,s.hull);s.warmth=Math.max(0,s.warmth);if(s.hull<=0||s.warmth<=0){s.status='lost';note(s,'Expedition lost to the polar sea.');}else Rules.deadline(s,note);}
function act(s,action,arg){if(s.status!=='sailing')return false;const c=cell(s);let ok=true;
 if(action==='move'){const t=cell(s,arg?.x,arg?.y);if(!t||Math.abs(t.x-s.x)+Math.abs(t.y-s.y)!==1||t.kind==='rock')return false;let cost=2+Math.floor(s.cargo/15)+(t.ice?2:0);if(s.fuel<cost)return false;s.fuel-=cost;if(t.ice)s.hull-=has(s,'bow')?3:12;s.x=t.x;s.y=t.y;note(s,`Underway: ${cost} diesel${t.ice?', ice contact':''}.`);}
 else if(action==='salvage'){if(c.kind!=='wreck'||!c.stock||s.cargo>=45)return false;c.stock--;let r=random(s),weight=Math.min(45-s.cargo,has(s,'winch')?12:8),scrap=has(s,'winch')?9:6;if(r<(has(s,'sonar')?.1:.3)){s.hull-=14;note(s,'Fouled cable. Hull struck the wreck.');}else{s.cargo+=weight;s.scrap+=scrap;note(s,`Recovered ${weight} tonnes and ${scrap} scrap.`);}}
 else if(action==='anchor'){let sheltered=['fjord','beacon'].includes(c.kind);s.warmth=Math.min(100,s.warmth+(sheltered?25:9));if(sheltered)s.hull=Math.min(100,s.hull+5);else s.hull-=3;note(s,sheltered?'Sheltered anchorage: crew and hull restored.':'Open-water anchorage: heavy swell.');}
 else if(action==='refuel'){if(!['fjord','beacon'].includes(c.kind)||s.scrap<3)return false;s.scrap-=3;s.fuel=Math.min(capacity(s),s.fuel+16);note(s,'Traded 3 scrap for 16 diesel.');}
 else if(action==='repair'){if(s.scrap<4)return false;s.scrap-=4;s.hull=Math.min(100,s.hull+24);note(s,'Patch crew restored 24 hull.');}
 else if(action==='upgrade'){if(!upgrades[arg]||has(s,arg)||s.scrap<upgrades[arg].cost||!['fjord','beacon'].includes(c.kind))return false;s.scrap-=upgrades[arg].cost;s.upgrades.push(arg);if(arg==='tank')s.fuel+=22;note(s,`Installed ${upgrades[arg].name}.`);}
 else if(action==='unload'){if(c.kind!=='beacon'||s.cargo===0)return false;s.bank+=s.cargo;s.cargo=0;note(s,'Cargo secured at the beacon.');}
 else if(action==='extract'){if(c.kind!=='beacon'||s.bank+s.cargo===0)return false;s.bank+=s.cargo;s.cargo=0;s.status='won';note(s,'Beacon extraction complete. All hands accounted for.');return true;}
 else ok=false;if(ok)tick(s);return ok;
}
function score(s){return Math.max(0,s.bank*100+s.cargo*25+s.scrap*10+s.hull+s.warmth);}
function save(s){return JSON.stringify(s);}
const kinds=new Set(['beacon','fjord','rock','wreck','sea']);
function load(raw){
 let s=JSON.parse(raw);
 if(!s||typeof s!=='object'||s.version!==1||!Array.isArray(s.cells)||s.cells.length!==63||!['sailing','won','lost'].includes(s.status)||![s.rng,s.seed,s.day,s.watch,s.x,s.y,s.hull,s.fuel,s.warmth,s.cargo,s.scrap,s.bank].every(Number.isInteger)||s.rng<0||s.seed<0||s.day<1||s.watch<0||s.watch>3||s.x<0||s.x>8||s.y<0||s.y>6||s.hull<0||s.hull>100||s.fuel<0||s.warmth<0||s.warmth>100||s.cargo<0||s.cargo>45||s.scrap<0||s.bank<0||!Array.isArray(s.upgrades)||!s.upgrades.every(u=>typeof u==='string'&&Object.hasOwn(upgrades,u))||new Set(s.upgrades).size!==s.upgrades.length||s.fuel>capacity(s)||!Array.isArray(s.log)||!s.log.every(l=>typeof l==='string')||Rules.mode(s.mode)!==s.mode)throw Error('Invalid expedition');
 const seen=new Set();
 for(const c of s.cells){if(!c||typeof c!=='object'||!Number.isInteger(c.x)||!Number.isInteger(c.y)||c.x<0||c.x>8||c.y<0||c.y>6||!kinds.has(c.kind)||typeof c.ice!=='boolean'||!Number.isInteger(c.stock)||c.stock<0||c.stock>2)throw Error('Invalid expedition');seen.add(c.y*9+c.x);}
 if(seen.size!==63||!cell(s)||cell(s).kind==='rock')throw Error('Invalid expedition');
 return s;
}
root.Tidewatch={create,act,cell,drift,score,save,load,upgrades,capacity};
})(typeof globalThis!=='undefined'?globalThis:this);
