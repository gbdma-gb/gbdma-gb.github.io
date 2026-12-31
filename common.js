// Shared by index.html and lite.html: language, route check, age of reports.
const GB=(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const q=new URLSearchParams(location.search).get('lang');if(q==='ur'||q==='en')put('gblang',q);
const ur=(q||get('gblang'))==='ur';let W={};
const M={Dec:'دسمبر',Jan:'جنوری',Feb:'فروری',Mar:'مارچ',December:'دسمبر',January:'جنوری',February:'فروری'};
const tm=(t,p)=>{const h=+t.split(':')[0],a=/^a/i.test(p);return `${a?(h===12||h<4?'رات':'صبح'):h===12||h<4?'دوپہر':h<8?'شام':'رات'} ${t}`};
const un={ft:'فٹ',in:'انچ',cm:'سینٹی میٹر'};
const R=[
[/^(\d+) (Dec|Jan|Feb|Mar|December|January|February)(?: \d{4})?(?:, (\d+:\d\d) ?(am|pm)(?: PKT)?)?$/i,m=>`${m[1]} ${M[m[2]]}${m[3]?'، '+tm(m[3],m[4]):''}`],
[/^(\d+) min ago$/,m=>`${m[1]} منٹ پہلے`],[/^(\d+) h (\d+) min ago$/,m=>`${m[1]} گھنٹے ${m[2]} منٹ پہلے`],[/^(\d+) days ago$/,m=>`${m[1]} دن پہلے`],
[/^(\d+) shown$/,m=>`${m[1]} دکھائے گئے`],[/^(\d+) resolved$/,m=>`${m[1]} حل شدہ`],[/^(\d+) in progress$/,m=>`${m[1]} پر کام جاری`],[/^of (\d+) reported$/,m=>`کل ${m[1]} رپورٹ شدہ`],[/^of (\d+) open$/,m=>`کھلی، کل ${m[1]}`],
[/^(\d+) roads$/,m=>`${m[1]} سڑکیں`],[/^(\d+) roads in (.+)$/,m=>`${T(m[2])}: ${m[1]} سڑکیں`],
[/^(\d+) active incidents, (\d+) of (\d+) roads open, including highways$/,m=>`${m[1]} جاری واقعات، شاہراہوں سمیت ${m[3]} میں سے ${m[2]} سڑکیں کھلی`],
[/^Expected time: (.+)$/,m=>'متوقع وقت: '+T(m[1])],[/^(\d+) days? from (.+)$/,m=>`${T(m[2])} سے ${m[1]} دن`],
[/^([\d.]+)(?: to ([\d.]+))? (ft|in|cm)$/,m=>`${m[1]}${m[2]?' تا '+m[2]:''} ${un[m[3]]}`],
[/^(\d+) of (\d+) km open$/,m=>`${m[2]} میں سے ${m[1]} کلومیٹر کھلی`],[/^of (\d+) km reported$/,m=>`کل ${m[1]} کلومیٹر رپورٹ شدہ`],[/^Snow depth (.+)$/,m=>'برف کی گہرائی '+T(m[1])],[/^([\d.]+) km$/,m=>`${m[1]} کلومیٹر`],[/^Wind (\d+) km\/h$/,m=>`ہوا ${m[1]} کلومیٹر فی گھنٹہ`],[/^Snowfall ([\d.]+) cm in the last hour$/,m=>`گزشتہ گھنٹے میں ${m[1]} سینٹی میٹر برف باری`],[/^As of (\d+:\d\d) PKT$/,m=>`${m[1]} بجے`],[/^Source: (.+)$/,m=>'ذریعہ: '+T(m[1])],
[/^(\d{4})-(\d\d)-(\d\d), (\d\d:\d\d)$/,m=>`${m[3]}-${m[2]}-${m[1]}، ${m[4]}`],
[/^(.+), machinery$/,m=>T(m[1])+'، مشینری'],[/^Total: (\d+), (.+)$/,m=>`کل: ${m[1]}، ${T(m[2])}`],[/^(.+) total: (\d+), (.+)$/,m=>`${T(m[1])} کل: ${m[2]}، ${T(m[3])}`],[/^Machinery: (\d+)$/,m=>`مشینری: ${m[1]}`],
[/^(.+): (\d+) of (\d+) roads$/,m=>`${T(m[1])}: ${m[3]} میں سے ${m[2]}`],[/^(.+): (\d+) (closed|in progress|open|active|resolved)$/,m=>`${T(m[1])}: ${m[2]} ${{closed:'بند','in progress':'کام جاری',open:'کھلی',active:'جاری',resolved:'حل شدہ'}[m[3]]}`],
[/^([^.:]+): (\d+)(?:\. (.+))?$/,m=>`${T(m[1])}: ${m[2]}${m[3]?'۔ '+T(m[3]):''}`],[/^(.+): (−?-?\d+) °C$/,m=>`${T(m[1])}: ${m[2]} °C`],[/^([^.:]+): ([\d.]+ [^:]+)$/,m=>`${T(m[1])}: ${T(m[2])}`],
[/^([^.]+), (\d+ (?:Dec|Jan|Feb|Mar)(?:, \d+:\d\d [AP]M)?)$/,m=>`${T(m[1])}، ${T(m[2])}`]];
const miss=new Set(),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function T(s){const a=s.trim(),k=a.replace(/\.$/,'');if(!k||!/[A-Za-z]/.test(k))return s.trim();if(own(W,k))return W[k]+(k!==a?'۔':'');for(const[r,f]of R){const m=k.match(r);if(m)return f(m)+(k!==a?'۔':'')}
 let p=a.split(/\.\s+/);if(p.length>1)return p.map(x=>T(x).replace(/۔$/,'')).join('۔ ')+(/\.$/.test(a)?'۔':'');p=k.split(', ');if(p.length>1&&p.every(x=>own(W,x)||R.some(([r])=>r.test(x))))return p.map(T).join('، ')+(k!==a?'۔':'');miss.add(k);return s.trim()}
const node=n=>{const v=n.nodeValue;if(!/[A-Za-z]/.test(v)||/[\u0600-\u06ff]/.test(v)||n.parentElement?.closest('script,style,[data-en]'))return;const m=v.match(/^([\s.,]*)([\s\S]*?)(\s*)$/),t=T(m[2]);if(t!==m[2])n.nodeValue=m[1]+t+m[3]};
const walk=r=>{if(r.nodeType===3)return node(r);if(r.nodeType!==1)return;const w=document.createTreeWalker(r,4);let n;while(n=w.nextNode())node(n);for(const e of[r,...r.querySelectorAll('[placeholder],[data-t]')])if(e.placeholder)e.placeholder=T(e.placeholder)};
async function start(){const b=document.getElementById('lang');if(b){b.textContent=ur?'English':'اردو';b.lang=ur?'en':'ur';b.onclick=()=>{put('gblang',ur?'en':'ur');put('gbsk','1');location.href=location.pathname}}
 if(!ur)return;try{W=await(await fetch('ur.json?t='+Math.floor(Date.now()/3e5))).json()}catch(e){return}
 const h=document.documentElement;h.lang='ur';h.dir='rtl';walk(document.body);new MutationObserver(l=>{for(const m of l)if(m.type==='characterData')node(m.target);else m.addedNodes.forEach(walk)}).observe(document.body,{childList:true,subtree:true,characterData:true})}
// What changed in the latest update. It flashes for 2 hours after that update.
let fresh=false;const nset=D=>fresh=Date.now()-new Date(D.updated)<72e5;
const nw=x=>x.chg?`<i class="nw${fresh?' fl':''}">${x.chg==='new'?'New':'Updated'}</i>`:'';
const was=(x,f)=>x.was?`<span class="was"><s>${f({...x,status:x.was})}</s><i class="ar"></i></span>`:'';
const fl=x=>x.chg&&fresh?' fc':'';
const RT=[['Gilgit to Skardu',['kkh_l','jsr_open','jsr']],['Chilas to Skardu',['kkh_l','jsr_open','jsr']],['Gilgit to Chilas',['kkh_l']],['Gilgit to Hunza and Khunjerab',['kkh_u']],['Gilgit to Nagar',['kkh_u','nagark']],['Gilgit to Naltar',['kkh_u','naltar']],['Gilgit to Bagrote',['bagrote']],['Gilgit to Gahkuch and Phander',['gsr']],['Gilgit to Yasin',['gsr','yasin']],['Gilgit to Astore',['kkh_l','avr']],['Astore to Chilum',['avr2','chilum']],['Chilas to Darel',['kkh_l','darel']],['Chilas to Tangir',['kkh_l','tangir']],['Skardu to Shigar',['sermik','shigar']],['Skardu to Khaplu',['sermik','siachen1','siachen2']],['Skardu to Kharmang Khas',['sermik','khm1']]];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),st=r=>r.status==='blocked'||r.status==='open'?r.status:'working',lb=r=>({blocked:'Closed',open:'Open',partial:'Partly open'}[r.status]||'In progress');
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function hours(s){const m=String(s??'').match(/^(\d+) ([A-Z][a-z]{2})(?:, (\d+):(\d\d) ([AP])M)?/);if(!m||MN.indexOf(m[2])<0)return 0;const n=new Date();let h=23,i=59;if(m[3]){h=+m[3]%12+(m[5]==='P'?12:0);i=+m[4]}let y=n.getUTCFullYear(),t=Date.UTC(y,MN.indexOf(m[2]),+m[1],h-5,i);if(t-n>2*864e5)t=Date.UTC(y-1,MN.indexOf(m[2]),+m[1],h-5,i);return(n-t)/36e5}
const old=s=>hours(s)>24?'<em class="od">Older than 24 hours</em>':'';
function route(D,sel,out){const n=RT.filter(r=>r[1].every(k=>D.roads.some(x=>x.line===k)));if(!sel.options.length){for(const r of n){const o=document.createElement('option');o.value=o.textContent=r[0];sel.append(o)}const p=get('gbrt');if(n.some(r=>r[0]===p))sel.value=p;sel.onchange=()=>{put('gbrt',sel.value);route.show()}}
 route.show=()=>{const r=n.find(x=>x[0]===sel.value);if(!r)return;const L=r[1].map(k=>D.roads.find(x=>x.line===k)),s=L.some(x=>st(x)==='blocked')?'blocked':L.every(x=>st(x)==='open')?'open':'working';
 out.innerHTML=`<p class="tv ${s}"><b>${{blocked:'Closed',working:'Not fully open',open:'Open'}[s]}</b><span>${{blocked:'Do not start this journey now.',working:'Work is still going on along this route.',open:'All parts of this route are reported open.'}[s]}</span> <span>Call the control room before you leave:</span> <a href="tel:${E(String(D.contacts[1][1]).replace(/[^\d+]/g,''))}">${E(D.contacts[1][1])}</a></p><ul>${L.map(x=>`<li class="${st(x)}"><b>${E(x.name)}</b>${nw(x)} <span class="st">${was(x,lb)}${lb(x)}</span><p>${E(x.detail)}</p>${x.eta?`<p>Expected time: ${E(x.eta)}</p>`:''}<small>${E(x.asof)}</small> ${old(x.asof)}</li>`).join('')}</ul>`};route.show()}
{const s=document.createElement('style');s.textContent='.wb{background:#fff3cd;border-inline-start:6px solid #e08a00;color:#2b1d00;padding:12px 18px;font-size:16px;line-height:1.45}.wb b{display:block;font-size:19px}.wb.on{background:#fde1e1;border-color:#c4222f}.wb small{color:#5c4300}.wb p{margin:2px 0;max-width:95ch}.kb{display:block;height:8px;border-radius:4px;background:#e3b7b7;overflow:hidden;margin:7px 0 3px}.kb i{display:block;height:100%;background:#1a9a5a;border-radius:4px 0 0 4px}.kt{font-size:14px;font-weight:700}';document.head.append(s)}
const warn=(D,dn)=>{const w=D.warning,n=Date.now();if(!w||n>new Date(w.end)||(dn&&!w.areas.includes(dn)))return'';return `<div class="wb${n>=new Date(w.start)?' on':''}" role="alert"><b>${E(w.title)}</b><p>${E(w.text)}</p><p><span>Areas:</span> <span>${E(w.areas)}</span></p><p>${E(w.risk)}</p><p>${E(w.advice)}</p><small>${E(w.source)}</small></div>`};
const km=r=>Array.isArray(r.km)&&r.km[1]>0?`<span class="kb" role="img" aria-label="${+r.km[0]} of ${+r.km[1]} km open"><i style="width:${100*r.km[0]/r.km[1]}%"></i></span><span class="kt">${+r.km[0]} of ${+r.km[1]} km open</span>`:'';
const shl=x=>`<b>${E(x.kind)}, ${E(x.place)}</b><p>${E(x.detail)}</p>${x.names?`<ul>${x.names.map(n=>`<li>${E(n)}</li>`).join('')}</ul>`:''}${x.more?`<p>${E(x.more)}</p>`:''}<small>${E(x.district)}. ${E(x.asof)}</small> ${old(x.asof)}`;
return{warn,km,shl,T:s=>ur?T(s):s,nset,nw,was,fl,ur,start,route,old,st,lb,E,get,put,miss}})();
