/* ---------- contenido de Instagram ----------
   Calendario de piezas (reels y carruseles). Los datos van en la colección "contenido"
   de la planilla, igual que alumnos y pagos. No necesita ninguna otra cuenta. */
const CT=(()=>{
const TP={real:"Reel",carrusel:"Carrusel",anim:"Reel animado"},ES={revisar:"Para revisar",cambios:"Cambios pedidos",aprobado:"Aprobado",publicado:"Publicado"};
const FER={"12-24":"Nochebuena","12-25":"Navidad","12-31":"Fin de año","01-01":"Año Nuevo"};
const RXF=/^\d{4}-\d{2}-\d{2}$/;
let fil="todo",vista="cal",ab=null,edit=false,raf=0,thumbs={},fuentes=false;
const lista=()=>Object.values(contenido).filter(p=>p&&RXF.test(String(p.fecha||""))).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0);
const tipo=p=>TP[p.tipo]?p.tipo:"real",est=p=>ES[p.estado]?p.estado:"revisar",falta=p=>(p.falta||[]).filter(f=>!f.ok);
const pasa=p=>fil==="todo"||fil===tipo(p)||fil===est(p);
const largo=k=>parse(k).toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"});
const listo=()=>perfil.contenido===true;
if(document.fonts&&document.fonts.load)Promise.all(["40px Anton","40px Barlow","600 40px Barlow","700 40px 'Barlow Condensed'"].map(f=>document.fonts.load(f))).then(()=>{fuentes=true;thumbs={};if(tab==="contenido")safeRender()},()=>{fuentes=true});else fuentes=true;

/* ---- dibujo de placas ---- */
const M='#D61E8D',A='#4CA4D7';
function fuente(c,t,f){c.font=`${t}px ${f}`}
function lineas(c,txt,w){const out=[];for(const par of String(txt).split('\n')){let l='';for(const p of par.split(/\s+/)){const n=l?l+' '+p:p;if(l&&c.measureText(n.replace(/\*/g,'')).width>w){out.push(l);l=p}else l=n}out.push(l)}return out}
function parrafo(c,txt,x,y,w,t,col,f='Barlow',lh=1.36,cen){fuente(c,t,f);c.fillStyle=col;c.textAlign=cen?'center':'left';for(const l of lineas(c,txt,w)){c.fillText(l,x,y);y+=t*lh}c.textAlign='left';return y}
// Título en Anton inclinado; lo que va entre *asteriscos* sale en magenta.
function titulo(c,txt,x,y,w,max,maxL,cen,esc1=1){txt=String(txt).toUpperCase();let t=max,ls;for(;t>44;t-=4){fuente(c,t,'Anton');ls=lineas(c,txt,w);if(ls.length<=maxL&&ls.every(l=>c.measureText(l.replace(/\*/g,'')).width<=w))break}
 let on=false;c.save();c.translate(x,y);c.scale(esc1,esc1);c.transform(1,0,-.105,1,0,0);let yy=t;for(const l of ls){let xx=cen?-c.measureText(l.replace(/\*/g,'')).width/2:0;for(const s of l.split(/(\*)/)){if(s==='*'){on=!on;continue}c.fillStyle=on?'#F0329F':'#fff';c.fillText(s,xx,yy);xx+=c.measureText(s).width}yy+=t*1.17}c.restore();return y+ls.length*t*1.17+t*.12}
const barra=(c,x,y,w,h=12)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,M);g.addColorStop(1,A);c.fillStyle=g;c.fillRect(x,y,w,h)};
const caja=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=3;c.stroke()}};
function fondo(c,W,H,k,t=0){c.fillStyle='#0B0B12';c.fillRect(0,0,W,H);for(const[x,y,r,q]of[[W*.95,H*(.05+.03*Math.sin(t)),W*.85,'214,30,141'],[0,H*(.97+.03*Math.cos(t)),W*.85,'76,164,215']]){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${q},.36)`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(0,0,W,H)}
 const m=String(k).slice(5),R=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)};
 if(m>='12-01'&&m<='12-25'){c.strokeStyle='#2f5b3c';c.lineWidth=5;c.beginPath();for(let x=0;x<=W;x+=20){const y=16+26*Math.abs(Math.sin(x/W*Math.PI*4));x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();for(let i=0;i<16;i++){const x=(i+.5)*W/16;c.fillStyle=['#FFC446',M,A,'#3CBE6E'][i%4];c.globalAlpha=.7+.3*Math.sin(t*4+i);c.beginPath();c.arc(x,28+26*Math.abs(Math.sin(x/W*Math.PI*4)),10,0,7);c.fill()}c.fillStyle='#fff';c.globalAlpha=.3;for(let i=0;i<46;i++){c.beginPath();c.arc(R(i)*W,(R(i+99)*H+t*60)%H,3+R(i+5)*4,0,7);c.fill()}c.globalAlpha=1}
 else if(m>='12-26'||m<='01-06'||(m>='02-06'&&m<='02-09')){c.globalAlpha=.55;for(let i=0;i<54;i++){c.save();c.translate(R(i)*W,(R(i+50)*H+t*70)%H);c.rotate(R(i+7)*6+t);c.fillStyle=[M,A,'#FFC446','#D8D8E2'][i%4];c.fillRect(-9,-4,18,8);c.restore()}c.globalAlpha=1}
 else if(m<='02-28'){const g=c.createRadialGradient(W*.5,H*1.08,0,W*.5,H*1.08,W*.62);g.addColorStop(0,'rgba(255,138,61,.42)');g.addColorStop(1,'rgba(255,138,61,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}}
function logo(c,x,y){c.save();c.translate(x,y);c.transform(1,0,-.14,1,0,0);fuente(c,46,'Anton');c.fillStyle='#fff';c.fillText('FACK',0,0);const w=c.measureText('FACK').width;fuente(c,34,'Anton');c.fillStyle=A;c.fillText('MUSIC',w+10,0);barra(c,0,14,w+10+c.measureText('MUSIC').width,7);c.restore()}
function placa(cv,p,i,z=1){const W=1080,H=1350,s=p.placas[i],n=p.placas.length,c=cv.getContext('2d');cv.width=W*z;cv.height=H*z;c.scale(z,z);fondo(c,W,H,p.fecha);logo(c,80,142);
 fuente(c,30,"700 1px 'Barlow Condensed'");c.font="700 32px 'Barlow Condensed'";c.fillStyle='#D8D8E2';c.textAlign='right';c.fillText(`${i+1} / ${n}`,1000,138);c.textAlign='left';
 const et=(y)=>{c.font="700 36px 'Barlow Condensed'";c.letterSpacing='6px';c.fillStyle=A;c.fillText(String(s.et||'').toUpperCase(),80,y);c.letterSpacing='0px'};
 const it=(s.i||[]).filter(Boolean);
 if(s.k==='portada'){et(370);let y=titulo(c,s.t,80,400,900,172,3);barra(c,80,y+22,300,16);if(s.b)parrafo(c,s.b,80,y+115,860,44,'#D8D8E2')}
 else if(s.k==='cta'){et(290);titulo(c,'Mandame',80,305,920,210,1);c.save();fuente(c,190,'Anton');let t=190,q=String(s.t).toUpperCase();while(c.measureText(q).width>830&&t>60){t-=6;fuente(c,t,'Anton')}const w=c.measureText(q).width;c.translate(80,590);c.transform(1,0,-.105,1,0,0);caja(c,0,0,w+80,t*1.36,18,M);c.fillStyle='#fff';c.fillText(q,40,t*1.13);c.restore();let y=590+t*1.36+76;y=parrafo(c,s.b,80,y,900,46,'#fff',"'Barlow'")+18;for(const x of it){c.fillStyle=A;c.font='600 40px Barlow';c.fillText('✓',84,y);y=parrafo(c,x,140,y,840,38,'#D8D8E2')+10}}
 else{et(290);let y=titulo(c,s.t,80,310,920,112,3);barra(c,80,y+12,200,12);y+=66;
  if(s.b)y=parrafo(c,s.b,80,y+(it.length?34:56),920,it.length?46:58,'#E8E8F0','Barlow',1.42)+4;
  if(it.length){let t=46,g=22;const med=()=>{fuente(c,t,'Barlow');return it.map(x=>lineas(c,x,770).length*t*1.3+44)};let hs=med();while(t>28&&y+hs.reduce((a,b)=>a+b+g,0)>1235){t-=2;g=14;hs=med()}
   it.forEach((x,j)=>{caja(c,80,y,920,hs[j],20,'#15151F','#2A2A3A');const cy=y+hs[j]/2;c.textAlign='center';if(s.k==='pasos'){fuente(c,46,'Anton');c.fillStyle='#F0329F';c.fillText(j+1,136,cy+18)}else{c.font='600 42px Barlow';c.fillStyle=s.k==='errores'?'#F0329F':A;c.fillText(s.k==='errores'?'✕':'✓',136,cy+15)}c.textAlign='left';parrafo(c,x,190,y+22+t*.95,770,t,'#fff','Barlow',1.3);y+=hs[j]+g})}}
 c.font='400 30px Barlow';c.fillStyle='#B8B8C8';c.fillText('@fackmusic',80,1298);if(i<n-1){c.textAlign='right';c.fillText('Deslizá →',1000,1298);c.textAlign='left'}}
const seg=e=>{const m=String(e.t).match(/(\d+)\D+(\d+)/);return m?Math.min(6,Math.max(2,m[2]-m[1])):3};
// Boceto del reel: muestra el ritmo, el texto en pantalla y lo que se dice. No es el video final.
function cuadro(cv,p,i,u,dur,t){const W=1080,H=1920,c=cv.getContext('2d'),s=p.escenas[i];if(cv.width!==W){cv.width=W;cv.height=H}fondo(c,W,H,p.fecha,t);const pop=u<.22?2.0-u/.22*1:1+.015*Math.sin(t*15);c.globalAlpha=Math.min(1,u/.12);
 if(s.txt){const h=/^(MANDAME|COMENTÁ) \*/.test(s.txt)?190:158;titulo(c,s.txt,W/2+20,620,880,h,4,true,pop)}c.globalAlpha=1;
 if(s.voz){c.font='600 50px Barlow';const n=Math.min(8,lineas(c,s.voz,860).length);if(!s.txt){caja(c,70,760,940,n*70+80,24,'rgba(21,21,31,.9)');parrafo(c,s.voz,W/2,850,860,50,'#fff','Barlow',1.4,true)}else parrafo(c,s.voz,W/2,1310,860,44,'#fff','Barlow',1.36,true)}
 c.font="700 36px 'Barlow Condensed'";c.fillStyle='#FFC446';c.textAlign='center';c.fillText('SE VE',W/2,1600);c.textAlign='left';parrafo(c,s.ve,W/2,1650,880,36,'#B8B8C8','Barlow',1.3,true);barra(c,0,H-14,W*((i+Math.min(1,u/dur))/p.escenas.length),14)}
function mini(p){const k=[p.fecha,p.titulo,p.placas&&p.placas[0]&&p.placas[0].t,tipo(p),fuentes].join("|");if(thumbs[p.id]&&thumbs[p.id].k===k)return thumbs[p.id].u;
 let u="";try{const cv=document.createElement("canvas");if(p.placas&&p.placas.length)placa(cv,p,0,.25);else{cv.width=270;cv.height=338;const c=cv.getContext("2d");c.scale(.25,.25);fondo(c,1080,1350,p.fecha);const y=titulo(c,p.titulo,100,350,860,150,3);barra(c,100,y+20,320,18)}u=cv.toDataURL("image/jpeg",.82)}catch(e){}
 thumbs[p.id]={k,u};return u}

/* ---- pestaña ---- */
function html(){
  const l=lista(),n=f=>l.filter(f).length;
  if(!listo()&&!l.length)return `<div class="card" style="align-items:flex-start"><h2>Falta un paso para usar Contenido</h2><p class="muted" style="margin:0">El servidor de Google de Felipe todavía no tiene esta función. Si ya pegó el cargador, se actualiza solo en unos 10 minutos: tocá "Probar de nuevo". Si no, tiene que seguir la sección 2f de la guía (LEEME).</p><button class="btn" data-ct="probar">Probar de nuevo</button></div>`;
  if(!l.length)return `<div class="card" style="align-items:flex-start"><h2>Todavía no hay contenido cargado</h2><p class="muted" style="margin:0">Importá el archivo con las piezas: guiones, placas y textos listos para revisar.</p><button class="btn" data-ct="importar">Importar contenido</button></div>`;
  const B=(k,v,t,c,q)=>`<button class="btn sm ghost" data-ct="${k}" data-v="${v}" aria-pressed="${(k==="vista"?vista:fil)===v}">${c?`<i style="background:${c}"></i>`:""}${t}${q!=null?" "+q:""}</button>`;
  const ped=n(p=>est(p)==="cambios");
  return `<div class="ct-bar">${B("vista","cal","Calendario")}${B("vista","falta","Qué falta","",n(p=>falta(p).length&&est(p)!=="publicado"))}${B("fil","todo","Todo","",l.length)}${B("fil","real","Reels",M,n(p=>tipo(p)==="real"))}${B("fil","anim","Animados","#FFC446",n(p=>tipo(p)==="anim"))}${B("fil","carrusel","Carruseles",A,n(p=>tipo(p)==="carrusel"))}${Object.keys(ES).map(e=>B("fil",e,ES[e],"",n(p=>est(p)===e))).join("")}</div>
  ${vista==="falta"?faltaHTML(l):calHTML(l)}
  <div class="toolbar" style="margin-top:14px"><button class="btn sm ghost" data-ct="importar">Importar contenido</button>${ped?`<button class="btn sm ghost" data-ct="pedidos">Copiar pedidos de cambio (${ped})</button>`:""}</div>`;
}
const pieza=p=>{const f=falta(p).length,e=est(p);return `<button class="ct-pz ct-${tipo(p)}" data-ctid="${esc(p.id)}"><img src="${mini(p)}" alt=""><div><small class="tp">${TP[tipo(p)]}</small><strong>${esc(p.titulo)}</strong><small class="es ${e}">${ES[e]}${f&&e!=="publicado"?`<br>${f===1?"Falta 1 cosa":`Faltan ${f} cosas`}`:""}</small></div></button>`};
function calHTML(l){
  const y=cur.y,m=cur.m,k=mk(y,m),d=new Date(y,m,1),T=iso(today());d.setDate(1-(d.getDay()+6)%7);
  const vis=l.filter(pasa);let h="";
  while(d<=new Date(y,m+1,0)){let fs="",hay=false,alguna=false,s=`<div class="ct-sem">`;
    for(let i=0;i<7;i++){const f=iso(d),ps=vis.filter(p=>p.fecha===f),lab=`<span>${DIAS[i].toLowerCase()} <b>${d.getDate()}</b></span>`,en=f.startsWith(k);alguna=alguna||ps.length>0;
      if(i<5)s+=`<div class="ct-dia${ps.length?"":" no"}${f===T?" hoy":""}${en?"":" fuera"}">${lab}${ps.map(pieza).join("")||FER[f.slice(5)]||""}</div>`;else{fs+=lab+ps.map(pieza).join("");hay=hay||ps.length>0}
      d.setDate(d.getDate()+1)}
    s+=`<div class="ct-dia ct-finde${hay?"":" no"}">${fs}</div></div>`;
    if(alguna||iso(addD(d,-1))>=T)h+=s} // las semanas pasadas sin piezas no se muestran
  if(!vis.some(p=>p.fecha.startsWith(k))){const s=vis.find(p=>p.fecha>k)||vis[vis.length-1];h=`<div class="empty">No hay piezas ${fil==="todo"?"":"con este filtro "}en este mes.${s?`<br><button class="btn sm" style="margin-top:10px" data-ct="ir" data-v="${s.fecha}">Ir a ${esc(parse(s.fecha).toLocaleDateString("es-AR",{month:"long",year:"numeric"}))}</button>`:""}</div>`}
  return h}
function faltaHTML(l){const g={};l.forEach(p=>{if(est(p)!=="publicado"&&pasa(p))(p.falta||[]).forEach((f,i)=>{if(!f.ok)(g[f.quien||"Equipo"]=g[f.quien||"Equipo"]||[]).push([p,f,i])})});
  const ks=Object.keys(g);if(!ks.length)return `<div class="empty">No falta nada en este filtro.</div>`;
  return `<div class="ct-cols">${ks.map(q=>`<section><h2>${esc(q)}</h2>${g[q].map(([p,f,i])=>`<div class="ct-f"><input type="checkbox" id="ctf-${esc(p.id)}-${i}" data-ctok="${esc(p.id)}|${i}"><label for="ctf-${esc(p.id)}-${i}">${esc(f.q)}</label><button class="btn sm ghost" data-ctid="${esc(p.id)}">${parse(p.fecha).getDate()}/${parse(p.fecha).getMonth()+1}</button></div>`).join("")}</section>`).join("")}</div>`}

/* ---- detalle ---- */
const mk2=s=>esc(s).replace(/\*([^*]+)\*/g,"<mark>$1</mark>");
const campo=(t,k,v,lar)=>`<div class="field"><label for="cte-${k}">${t}</label>${lar?`<textarea id="cte-${k}" data-ctk="${k}">${esc(v)}</textarea>`:`<input id="cte-${k}" data-ctk="${k}" value="${esc(v)}">`}</div>`;
const esAndroidApp=()=>typeof esNativo==="function"&&esNativo()&&/Android/i.test(navigator.userAgent||"");
function abrir(id){ab=id;edit=false;detalle(true)}
function detalle(arriba){
  const p=contenido[ab],viejo=$(".ctp"),y=viejo&&!arriba?viejo.scrollTop:0;cancelAnimationFrame(raf);if(!p){closePanel();return}
  const e=est(p),b=(a,t,c="btn sm ghost",x="")=>`<button class="${c}" data-ct="${a}" ${x}>${t}</button>`;let h;
  if(edit)h=`<div class="toolbar"><h2 style="font-size:22px">Editar textos</h2></div>${campo("Título de la pieza","titulo",p.titulo)}${(p.escenas||[]).map((s,i)=>`<fieldset><legend>${esc(s.t)}</legend>${campo("Qué se ve","escenas."+i+".ve",s.ve,1)}${campo("Qué se dice","escenas."+i+".voz",s.voz,1)}${campo("Texto en pantalla (entre *asteriscos* sale en magenta)","escenas."+i+".txt",s.txt)}</fieldset>`).join("")}${(p.placas||[]).map((s,i)=>`<fieldset><legend>Placa ${i+1}</legend>${campo("Etiqueta","placas."+i+".et",s.et)}${campo(s.k==="cta"?"Palabra clave":"Título (entre *asteriscos* sale en magenta)","placas."+i+".t",s.t)}${campo("Texto","placas."+i+".b",s.b,1)}${campo("Puntos, uno por renglón","placas."+i+".i",(s.i||[]).join("\n"),1)}</fieldset>`).join("")}${campo("Texto de la publicación","caption",p.caption,1)}<div class="actions">${b("cancelar","Cancelar","btn ghost")}${b("guardar","Guardar","btn")}</div>`;
  else{
    h=`<div class="toolbar" style="flex-wrap:nowrap"><div class="lbl">${esc(largo(p.fecha))} · ${TP[tipo(p)]}</div>${b("cerrar","✕","btn sm ghost",'aria-label="Cerrar"')}</div><h2 style="font-size:24px">${esc(p.titulo)}</h2><p class="se">${esc(p.objetivo)}${p.palabra?` Palabra clave: ${esc(p.palabra)}.`:""}</p>
    <div class="toolbar" style="justify-content:flex-start">${e==="aprobado"?b("estado","✓ Aprobado","btn sm paid",'data-v="revisar"')+b("estado","Ya se publicó","btn sm ghost",'data-v="publicado"'):e==="publicado"?b("estado","✓ Publicado","btn sm paid",'data-v="aprobado"'):b("estado","Aprobar","btn sm",'data-v="aprobado"')}${b("editar","Editar textos")}</div>`;
    if(p.placas&&p.placas.length)h+=`<div class="ct-sw" tabindex="0" aria-label="Placas del carrusel">${p.placas.map((s,i)=>`<canvas data-ctp="${i}" role="img" aria-label="Placa ${i+1}: ${esc(String(s.t||"").replace(/\*/g,""))}"></canvas>`).join("")}</div><div class="toolbar" style="justify-content:flex-start">${b("mover","←","btn sm ghost",'data-v="-1" aria-label="Placa anterior"')}${b("mover","→","btn sm ghost",'data-v="1" aria-label="Placa siguiente"')}${p.link?"":esAndroidApp()?"":b("bajar","Bajar las placas")}</div>${p.link?`<p class="se">Acá se ven solo los títulos. El diseño final de esta pieza está aparte.</p>`:esAndroidApp()?`<p class="se">Para bajar las placas, abrí la app en la computadora o en un iPhone.</p>`:""}`;
    if(p.escenas&&p.escenas.length)h+=`<div class="ct-rl"><canvas id="ctRl" role="img" aria-label="Boceto del reel"></canvas><div style="margin-top:8px">${b("play","Ver el boceto")}</div><p class="se" style="margin-top:6px">Boceto para ver el ritmo y los textos. No es el video final.</p></div><h3>Guion</h3><div>${p.escenas.map(s=>`<div class="ct-ec"><b>${esc(s.t)}</b>${s.voz?`<p class="vz">${esc(s.voz)}</p>`:""}${s.txt?`<p class="tx">${mk2(s.txt)}</p>`:""}<p class="se">Se ve: ${esc(s.ve)}</p></div>`).join("")}</div>`;
    if(p.falta&&p.falta.length)h+=`<h3>Qué falta</h3><div>${p.falta.map((f,i)=>`<div class="ct-f"><input type="checkbox" id="ctc${i}" data-ctok="${esc(p.id)}|${i}" ${f.ok?"checked":""}><label for="ctc${i}">${esc(f.q)} <span class="se">· ${esc(f.quien)}</span></label></div>`).join("")}</div>`;
    if(p.caption)h+=`<h3>Texto de la publicación</h3><div class="ct-cap">${esc(p.caption)}</div><div>${b("copiar","Copiar texto")}</div>`;
    h+=`<h3>¿Qué le cambiarías?</h3><textarea id="ctPed" aria-label="Qué le cambiarías" placeholder="Ej.: más corto, otro gancho, que lo diga Licha">${esc(p.pedido)}</textarea><div>${b("pedir","Guardar pedido")}</div>${p.nota?`<h3>Nota</h3><p class="se">${esc(p.nota)}</p>`:""}<div class="field"><label for="ctFec">Cambiar de fecha</label><input type="date" id="ctFec" value="${esc(p.fecha)}"></div><div>${b("borrar","Borrar pieza","btn sm ghost",'style="color:var(--late);border-color:var(--late)"')}</div>`}
  panel(h);const P=$("#panelRoot .panel");P.classList.add("ctp");P.scrollTop=y;$("#scrim").onclick=ev=>{if(ev.target.id==="scrim"&&!edit){cancelAnimationFrame(raf);closePanel()}};
  P.querySelectorAll("[data-ctp]").forEach(cv=>placa(cv,p,+cv.dataset.ctp));if($("#ctRl"))cuadro($("#ctRl"),p,0,1,3,1)}
function play(){const p=contenido[ab],t0=performance.now(),ds=p.escenas.map(seg);cancelAnimationFrame(raf);const f=n=>{let u=(n-t0)/1000,i=0;const t=u,cv=$("#ctRl");if(!cv)return;while(i<ds.length&&u>=ds[i])u-=ds[i++];if(i>=ds.length){cuadro(cv,p,ds.length-1,9,1,t);return}cuadro(cv,p,i,u,ds[i],t);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function grabar(id,x,msg){const p=contenido[id];if(!p)return false;if(!listo()){toast("El servidor de Felipe todavía no se actualizó. No se guardó.");return false}put("contenido",id,{...strip(p),...x});if(msg)toast(msg);return true}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand("copy")}catch(x){}a.remove();if(!r){toast("No se pudo copiar");return}}toast(ok)}
// ZIP sin compresión: los PNG ya vienen comprimidos.
function zip(fs){const T=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return ~c>>>0};let o=0;const L=[],C=[];for(const[n,b]of fs){const N=new TextEncoder().encode(n),h=(cen)=>{const v=new DataView(new ArrayBuffer(cen?46:30));let q=0;const s=x=>{v.setUint16(q,x,true);q+=2},l=x=>{v.setUint32(q,x,true);q+=4};l(cen?0x02014b50:0x04034b50);if(cen)s(20);s(20);s(0x800);s(0);s(0);s(0x5C21);l(crc(b));l(b.length);l(b.length);s(N.length);s(0);if(cen){s(0);s(0);s(0);l(0);l(o)}return v.buffer};L.push(h(0),N,b);C.push(h(1),N);o+=30+N.length+b.length}const cs=C.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,fs.length,true);e.setUint16(10,fs.length,true);e.setUint32(12,cs,true);e.setUint32(16,o,true);return new Blob([...L,...C,e.buffer],{type:'application/zip'})}
async function bajar(){const p=contenido[ab],cs=[...document.querySelectorAll(".ct-sw canvas")],bl=[];for(const c of cs)bl.push(await new Promise(r=>c.toBlob(r,"image/png")));
  const nom=i=>`FACK_${p.fecha}_placa_${i+1}.png`;
  if(typeof esEscritorio==="function"&&!esEscritorio()&&/iPhone|iPad/i.test(navigator.userAgent)&&navigator.canShare){const fs=bl.map((b,i)=>new File([b],nom(i),{type:"image/png"}));if(navigator.canShare({files:fs})){try{await navigator.share({files:fs})}catch(e){if(e.name!=="AbortError")toast("No se pudieron compartir las placas.")}return}}
  const f=[];for(let i=0;i<bl.length;i++)f.push([nom(i),new Uint8Array(await bl[i].arrayBuffer())]);f.push(["descripcion.txt",new TextEncoder().encode(p.caption||"")]);
  const u=URL.createObjectURL(zip(f)),a=document.createElement("a");a.href=u;a.download=`FACK_${p.fecha}_carrusel.zip`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);toast("Placas y texto en Descargas")}

/* ---- importar ---- */
// Suma las piezas nuevas. Una que ya está solo se reemplaza si el archivo trae una revisión más nueva
// y todavía no está aprobada ni publicada: lo que ustedes decidieron no se pisa.
function limpia(x){const s=(v,n)=>String(v==null?"":v).slice(0,n),L=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
  if(!x||!RXF.test(String(x.fecha||""))||!TP[x.tipo]||!x.titulo)return null;
  return {fecha:x.fecha,tipo:x.tipo,titulo:s(x.titulo,160),objetivo:s(x.objetivo,300),palabra:s(x.palabra,40),serie:s(x.serie,60),caption:s(x.caption,2200),nota:s(x.nota,900),link:/^https:\/\//.test(x.link||"")?s(x.link,300):"",pedido:"",estado:"revisar",rev:Number(x.rev)||1,
    falta:L(x.falta,20).map(f=>({q:s(f.q,200),quien:s(f.quien,40),ok:f.ok===true})),escenas:L(x.escenas,16).map(e=>({t:s(e.t,20),ve:s(e.ve,500),voz:s(e.voz,900),txt:s(e.txt,120)})),placas:L(x.placas,10).map(p=>({k:s(p.k,12),et:s(p.et,60),t:s(p.t,120),b:s(p.b,500),i:L(p.i,8).map(v=>s(v,200))}))}}
function importarTexto(t){let j;try{j=JSON.parse(t)}catch(e){toast("Ese archivo no es de contenido de FACK.");return}
  const l=Array.isArray(j)?j:j&&j.piezas;if(!Array.isArray(l)||!l.length){toast("El archivo no tiene piezas.");return}
  let n=0,a=0,ig=0;for(const x of l.slice(0,300)){const id=String(x&&x.id||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40),v=limpia(x);if(!id||!v){ig++;continue}const q=contenido[id];if(q){if(v.rev>(Number(q.rev)||1)&&!["aprobado","publicado"].includes(est(q))){put("contenido",id,{...v,fecha:q.fecha});a++}else ig++}else{put("contenido",id,v);n++}}
  closePanel();toast(n||a?`${n?n+(n===1?" pieza nueva":" piezas nuevas"):""}${n&&a?" y ":""}${a?a+(a===1?" actualizada":" actualizadas"):""}`:"No había nada nuevo para sumar")}
function panelImportar(){if(!listo()){toast("Primero se tiene que actualizar el servidor de Felipe.");return}
  panel(`<h2 style="font-size:24px">Importar contenido</h2><p class="muted" style="margin:0">Elegí el archivo de contenido (.json). Se suman las piezas nuevas; las que ya aprobaron o publicaron no se tocan.</p><input type="file" id="ctArch" accept=".json,application/json,text/plain" aria-label="Archivo de contenido"><div class="field"><label for="ctTxt">O pegá el texto acá</label><textarea id="ctTxt" style="min-height:90px;width:100%"></textarea></div><div class="actions"><button class="btn ghost" id="ctIX">Cancelar</button><button class="btn" id="ctIOk">Importar</button></div>`);
  $("#ctIX").onclick=closePanel;$("#ctIOk").onclick=async()=>{const f=$("#ctArch").files[0],t=f?await f.text():$("#ctTxt").value;if(!t.trim()){toast("Elegí un archivo o pegá el texto.");return}importarTexto(t)}}
function pedidos(){copiar("Pedidos de cambio del calendario de contenido de FACK. Devolveme un archivo para importar en la app con estas piezas corregidas (mismo id, rev + 1):\n\n"+JSON.stringify(lista().filter(p=>est(p)==="cambios"),null,1),"Pedidos copiados: pegalos en el chat de Claude")}

/* ---- eventos ---- */
const leer=()=>{const p=JSON.parse(JSON.stringify(contenido[ab]));document.querySelectorAll(".ctp [data-ctk]").forEach(e=>{const k=e.dataset.ctk.split(".");let o=p;while(k.length>1)o=o[k.shift()];o[k[0]]=k[0]==="i"?e.value.split("\n").map(s=>s.trim()).filter(Boolean):e.value});return p};
const A2={vista:v=>{vista=v;render()},fil:v=>{fil=v;render()},ir:v=>{const d=parse(v);cur={y:d.getFullYear(),m:d.getMonth()};render()},importar:panelImportar,pedidos,play,copiar:()=>copiar(contenido[ab].caption,"Texto copiado"),
  probar:async()=>{toast("Consultando el servidor…");await sync.ciclo();render();if(!listo())toast("Todavía no se actualizó.")},
  cerrar:()=>{cancelAnimationFrame(raf);closePanel()},editar:()=>{edit=true;detalle(true)},cancelar:()=>{edit=false;detalle(true)},
  guardar:()=>{const q=leer();if(!q.titulo.trim()){toast("Poné un título.");return}if(grabar(ab,{titulo:q.titulo.trim(),caption:q.caption,escenas:q.escenas||[],placas:q.placas||[]},"Cambios guardados")){edit=false;detalle(true)}},
  estado:v=>{if(grabar(ab,{estado:v},ES[v]))detalle()},pedir:()=>{const v=$("#ctPed").value.trim(),e=est(contenido[ab]);if(grabar(ab,v?{pedido:v,estado:"cambios"}:{pedido:"",estado:e==="cambios"?"revisar":e},v?"Pedido guardado":"Pedido borrado"))detalle()},
  mover:v=>{const s=$(".ct-sw");s.scrollBy({left:s.clientWidth*.87*v,behavior:"smooth"})},bajar:()=>bajar().catch(()=>toast("No se pudieron bajar las placas.")),
  borrar:()=>{const id=ab,p=contenido[id];if(!listo()){toast("El servidor de Felipe todavía no se actualizó.");return}panel(`<h2>¿Borrar esta pieza?</h2><p class="muted" style="margin:0">Se borra "${esc(p.titulo)}" para los dos. No se puede deshacer.</p><div class="actions"><button class="btn ghost" id="ctBN">No</button><button class="btn" id="ctBS" style="background:var(--late)">Borrar</button></div>`);$("#ctBN").onclick=()=>detalle(true);$("#ctBS").onclick=()=>{del("contenido",id);closePanel();toast("Pieza borrada")}}};
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-ct],[data-ctid]");if(!t)return;if(t.dataset.ctid)abrir(t.dataset.ctid);else if(A2[t.dataset.ct])A2[t.dataset.ct](t.dataset.v)});
document.addEventListener("change",ev=>{const t=ev.target;if(!t.dataset)return;
  if(t.dataset.ctok){const [id,i]=t.dataset.ctok.split("|"),p=contenido[id],v=t.checked;if(!p||!grabar(id,{falta:p.falta.map((f,j)=>j==i?{...f,ok:v}:f)},v?"Resuelto":"Vuelve a la lista"))t.checked=!v}
  else if(t.id==="ctFec"&&RXF.test(t.value)){if(grabar(ab,{fecha:t.value},"Pasó al "+largo(t.value)))detalle()}});
return {html};
})();
