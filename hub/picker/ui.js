// The picker: main page, the seven steps, and the instructions it writes for Claude.
const TILES9=[['cafe',0,'#f8e58c','#0d3526','#14573a','#fff5c9'],['shop',1],['salon',2],['gym',3],['homes',4],['work',5],['app',6],['stay',7],['idea',8]];
const LABEL=['Café or food','Shop','Salon','Gym','Homes','My work','App','Place to stay','Something else'],TBG=['#ffd3da','#f8e58c','#ffd9b8','#cfeaf3','#dfe9d9','#d5c3ff','#e6ecfb','#f8e58c','#ffe08a'],TPOP=['#cf1230','#14573a','#b8431a','#08639a','#2f6b3a','#4a1fa8','#1557ff','#14573a','#c42b15'];
const TITLES=['What is your website for?','Which one feels like yours?','Pick your colors','What should people be able to do?','Which pages do you need?','Want to add something special?'];
const SUBS=['Tap the closest one.','','','We ticked the usual ones. Change anything you like.','Most small websites need three to five.','Add any you like, or skip this.'];
const S={step:0,kind:null,name:'',look:null,hue:0,feats:null,pages:null,extra:[]},SMALL=matchMedia('(max-width:800px)').matches;
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),im=v=>`<img alt="" src="${v}">`,opt=(c,v,on,h)=>`<button class="opt ${c}" data-v="${v}" aria-pressed="${on}">${h}</button>`;
/* a website at its real size, scaled to fit its frame. The page inside scrolls by itself. */
const fit=e=>{const w=+e.dataset.w||e.clientWidth,k=e.clientWidth/w,d=e.firstElementChild;if(!k||!d)return;Object.assign(d.style,{width:w+'px',height:e.clientHeight/k+'px',transform:k==1?'none':`scale(${k})`})};
const RO=new ResizeObserver(l=>l.forEach(x=>fit(x.target)));
function shot(e,o,w,live){const y=e.firstElementChild?.scrollTop||0;e.live?.stop();e.dataset.w=w;e.innerHTML=`<div class="page${live?' live':''}" ${live?'tabindex="0" role="region" aria-label="Your website"':'inert'}>${site(o)}</div>`;fit(e);RO.observe(e);if(live){e.firstElementChild.scrollTop=y;e.live=wire(e.firstElementChild,o)}else e.live=null}
const TILES=Array.from({length:9},(_,i)=>PH['kind_'+i]);
function drawHome(){[['gym',1,0],['cafe',0,0],['homes',2,0]].forEach(([k,l,h],i)=>setTimeout(()=>shot($('#fan').children[i],{kind:k,look:l,hue:h},390),i*40));$('#pile').innerHTML=['13-hem','03-mossa','15-twelve-eighty','14-rung'].map(n=>im(PH['lib-'+n])).join('')}
$('#find').onclick=()=>go(0);
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,3200)}
const full=()=>({...S,look:S.look??0});
function view(to){const v=$('#view .shot');if(!v)return;shot(v,full(),SMALL?390:1120,true);if(to)v.live.to(to)}
const END=`<h2 class="q" tabindex="-1">Here's your website</h2>`;let ft;
function render(){const n=S.step,K=KINDS[S.kind],m=$('#mid'),L=K?.styles[S.look??0];clearTimeout(ft);$('#view .shot')?.live?.stop();
 if(n>1&&!S.feats)S.feats=usual(S.kind,S.look);if(n>1&&!S.pages)S.pages=usualPages(S.kind,S.feats);
 $('#bar').innerHTML=Array.from({length:6},(_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('');$('#bar').setAttribute('aria-label',n<6?`Step ${n+1} of 6`:'Done');
 m.className=n>1?'split'+(n==2||n==6?' see':'')+(n==6?' end':''):'';const sub=n==1?'Each one works. Open it and tap around.':SUBS[n];
 const q=n<6?`<div><h2 class="q" tabindex="-1">${TITLES[n]}</h2>${sub?`<p class="sub">${sub}</p>`:''}</div>`:'';
 const body=[
 ()=>`<div class="kinds">${TILES9.map((t,i)=>opt('kind',t[0],S.kind===t[0],`<img alt="" data-k="${i}" src="${TILES[i]}"><span>${LABEL[i]}</span>`).replace('data-v',`style="background:${TBG[i]}" data-v`)).join('')}</div>`,
 ()=>`<div class="looks3">${K.styles.map((l,i)=>`<div class="lk3"><button class="opt look" data-v="${i}" aria-pressed="${S.look===i}" aria-label="Choose ${l.label}"><div class="shot"></div></button><div><b>${l.label}</b><p>${l.line}</p><button class="try" data-try="${i}">Try it</button></div></div>`).join('')}</div>`,
 ()=>`<div class="hues three">${L.hues.map((h,i)=>opt('hue',i,S.hue===i,`<i style="background:${h[1]};--c:${h[3]};--d:${h[2]}"></i>${h[0]}`)).join('')}</div>`,
 ()=>`<div class="ticks">${K.feats.filter(f=>!NO[L.id]?.includes(f[0])).map(f=>opt('tick',f[0],S.feats.includes(f[0]),IC[f[2]]+`<span>${f[1]}</span>`)).join('')}</div>`,
 ()=>`<div class="ticks">${K.pages.filter(p=>!NO[L.id]?.includes(p[1])).map(p=>opt('tick',p[0],S.pages.includes(p[0]),`<span>${p[0]}</span>`)).join('')}</div>`,
 ()=>`<div class="exs">${K.extra.filter(e=>!NOX[L.id]?.includes(e[0])).map(e=>opt('ex',e[0],S.extra.includes(e[0]),`<div>${{spin:im(TILES[K.obj]).replace('<img','<img class="tn"'),slides:`<span class="xf">${(S.kind=='homes'?['pool','light','blue']:['a','b','c'].map(x=>L.id+'_'+x+S.hue).map(k=>PH[k]?k:k+'m')).map(k=>im(PH[k])).join('')}</span>`,drift:`<span class="df">${im(PH[S.kind=='homes'?'white':L.id+'_b'+S.hue]||PH[L.id+'_b'+S.hue+'m'])}</span>`,strip:`<span class="st">${'Open today · '.repeat(12)}</span>`}[e[0]]}</div>${e[1]}`)).join('')}</div>`,
 ()=>`<div class="stack"><div>${SMALL?'':END}<p class="sub">The brand, words and prices are made up, to show how yours could look. Copy the instructions, paste them into Claude, and it builds the real one with yours.</p></div>
  <label class="fld">Its name, if it has one<input id="nm" maxlength="24" placeholder="${L.brand}" value="${esc(S.name)}"></label>
  <div class="sum">${[['For',K.label,0],['Style',L.label,1],['Colors',L.hues[S.hue][0],2],['People can',list(K.feats.filter(f=>S.feats.includes(f[0])&&!NO[L.id]?.includes(f[0])).map(f=>low(f[1])))||'just read',3],['Pages',S.pages.join(', ')||'One page',4],['Extras',list(K.extra.filter(e=>S.extra.includes(e[0])).map(e=>low(e[1])))||'None',5]].map(r=>`<button data-go="${r[2]}"><span>${r[0]}</span><b>${r[1]}</b><u>Edit</u></button>`).join('')}</div></div>`][n]();
 const V='<div id="view"><div class="shot"></div></div>';m.innerHTML=n>1?(SMALL&&m.classList.contains('see')?`${n==6?END:q}${V}<div class="stack">${body}</div>`:`<div class="stack">${q}${body}</div>${V}`):q+body;
 if(n>1&&(!SMALL||m.classList.contains('see')))view();if(n==1)fill(0);
 $('#see').hidden=n<2;const nx=$('#next');$('#foot').hidden=n==0;nx.disabled=n==1&&S.look==null;nx.textContent=n==6?'Copy for Claude':n==5?(S.extra.length?'Finish':'Skip and finish'):'Next';
 const a=$('#nm');if(a)a.oninput=()=>{S.name=a.value.trim();for(const e of document.querySelectorAll('#view [data-nm]')){e.textContent=S.name||L.brand;e.style.setProperty('--n',Math.max(4,...e.textContent.split(/\s+/).map(w=>w.length)))}}}
const low=t=>/^A 3D/.test(t)?'a'+t.slice(1):t[0].toLowerCase()+t.slice(1);
function fill(i){const e=$('#mid').querySelectorAll('.look .shot')[i];if(!e)return;shot(e,{kind:S.kind,look:i,hue:0,name:S.name},390);ft=setTimeout(()=>fill(i+1),16)}
function go(n,back){S.step=n;$('#home').hidden=true;$('#make').hidden=false;if(!back)history.pushState({n},'');render();scrollTo(0,0);$('.q')?.focus({preventScroll:true})}
const flip=(a,v)=>a.includes(v)?a.filter(x=>x!=v):[...a,v];
function choose(i){if(S.look!==i){S.look=i;S.hue=0;S.feats=S.pages=null}$('#next').disabled=false;document.querySelectorAll('.look').forEach((x,j)=>x.setAttribute('aria-pressed',j==i))}
let trying=null;
$('#mid').onclick=e=>{const g=e.target.closest('[data-go]');if(g)return go(+g.dataset.go);const t=e.target.closest('[data-try]');if(t){trying=+t.dataset.try;return openIt({kind:S.kind,look:trying,hue:trying===S.look?S.hue:0,name:S.name})}if(e.target.closest('#view'))return;const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v,n=S.step,K=KINDS[S.kind];let to;
 if(n==0){if(S.kind!==v){S.kind=v;S.look=null;S.hue=0;S.feats=S.pages=null;S.extra=[]}return go(1)}
 if(n==1)return choose(+v);
 if(n==2){S.hue=+v;view()}
 if(n==3){const was=S.feats;S.feats=K.feats.map(f=>f[0]).filter(f=>flip(was,v).includes(f));const on=S.feats.includes(v),p=K.pages.find(p=>p[1]==v)?.[0];if(p)S.pages=K.pages.map(x=>x[0]).filter(x=>x==p?on:S.pages.includes(x));if(!SMALL)view(on?v:0)}
 if(n==4){S.pages=K.pages.map(p=>p[0]).filter(p=>flip(S.pages,v).includes(p));const id=K.pages.find(p=>p[0]==v)[1],on=S.pages.includes(v);if(!on)S.feats=S.feats.filter(f=>f!=id);else if(K.feats.some(f=>f[0]==id)&&!S.feats.includes(id))S.feats.push(id);if(!SMALL)view(on?id:0)}
 if(n==5){S.extra=flip(S.extra,v);if(!SMALL){view();const x=v=='spin'?'spin':v=='strip'||v=='slides'?'top':0;if(x&&S.extra.includes(v)){const s=$('#view .p-spin');x=='spin'?$('#view .page').scrollTop=s.offsetTop-60:$('#view .page').scrollTop=v=='strip'?$('#view .strip').offsetTop-300:0}}$('#next').textContent=S.extra.length?'Finish':'Skip and finish'}
 for(const x of $('#mid').querySelectorAll('.opt')){const d=x.dataset.v;x.setAttribute('aria-pressed',n==2?S.hue==d:n==3?S.feats.includes(d):n==4?S.pages.includes(d):S.extra.includes(d))}};
function openIt(o){$('#over').hidden=false;document.documentElement.style.overflow='hidden';$('#take').hidden=trying===null;shot($('#over .shot'),o,0,true);fit($('#over .shot'));$('#shut').focus()}
function shut(){const v=$('#over .shot');v.live?.stop();v.live=null;v.innerHTML='';$('#over').hidden=true;document.documentElement.style.overflow='';const t=trying;trying=null;(t!==null?$(`[data-try="${t}"]`):$('#see'))?.focus()}
$('#see').onclick=()=>{trying=null;openIt(full())};$('#shut').onclick=shut;$('#take').onclick=()=>{const t=trying;shut();choose(t);go(2)};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#over').hidden)shut()});
$('#next').onclick=async()=>{if(S.step<6)return go(S.step+1);const t=prompt();try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();document.execCommand('copy');a.remove()}toast('Copied. Now paste it into Claude.')};
function home(){$('#view .shot')?.live?.stop();$('#make').hidden=true;$('#home').hidden=false;scrollTo(0,0)}
$('#back').onclick=()=>history.back();
/* the phone's own back button walks back through the steps too */
addEventListener('popstate',e=>{if(!$('#over').hidden){shut();return history.pushState({n:S.step},'')}const n=e.state?.n;n==null||n&&!S.kind||n>1&&S.look==null?home():go(n,true)});
const prompt=()=>{const K=KINDS[S.kind],L=K.styles[S.look],h=L.hues[S.hue],f=K.feats.filter(f=>S.feats.includes(f[0])&&!NO[L.id]?.includes(f[0])).map(f=>low(f[1]));if(L.id=='tour')f.unshift('walk around a 3D house');return`Build me a website for ${K.word}${S.name?`, called ${S.name}`:''}.\n\nStyle: ${L.brief}.\nColors: ${h[0].toLowerCase()} (background ${h[1]}, text ${h[2]}, buttons ${h[3]}).\nPages: ${S.pages.join(', ')||'one page'}.\nPeople can: ${list(f)||'just read'}. These have to really work, not just look like it.${S.extra.length?`\nExtras: ${list(K.extra.filter(e=>S.extra.includes(e[0])).map(e=>low(e[1])))}.`:''}\n\nGive it a real brand first: a name mark, one short line people remember, and one set of pictures with the same light and colors, with the mark on the things in them. Big pictures, few words. Make it original, never a copy of another brand.\n\nUse the design skills in https://github.com/kylev202/UIUX-Skills and follow its CLAUDE.md. Look at the best real websites for this kind of business first. Ask me for my real words, prices and photos before you build. Make it work well on phones.`};
document.fonts.load('700 40px Gab').finally(()=>{drawHome();});
