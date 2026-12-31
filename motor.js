/* Motor: biblioteca, preparación, turnos, partidas guardadas y pantallas */
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('#dlg');
const FICHA=[['Círculo','M22 2a20 20 0 1 1 0 40 20 20 0 0 1 0-40z','#f2b632'],['Triángulo','M22 3l21 37H1z','#6fbfe3'],['Cuadrado','M4 4h36v36H4z','#b3a2ee'],['Rombo','M22 1l21 21-21 21L1 22z','#4fae97']];
const ficha=(i,t=40)=>`<svg width="${t}" height="${t}" viewBox="0 0 44 44" aria-hidden="true"><path d="${FICHA[i][1]}" fill="${FICHA[i][2]}" stroke="#0e2f33" stroke-width="1.5"/></svg>`;
AVS.faro.room=$('#sala').innerHTML;
const IDS=Object.keys(AVS);

/* ---------- Estado: S es la partida abierta; L, las guardadas por número de grupo ---------- */
const CLAVE='faro-apagado-v2';
const nuevo=()=>({g:0,d:0,av:'faro',ver:0,sem:Math.floor(Math.random()*1e6),tm:0,scr:'biblio',on:false,pl:[{p:0,f:0,n:1,c:0}],min:45,done:{},cur:null,rot:0,fin:[],chU:0,z:0,oc:false,ser:{},med:{}});
let S=nuevo(),L={},F={c:[],p:[],n:[]},U={};
try{const x=JSON.parse(localStorage.getItem(CLAVE)),v1=x?0:JSON.parse(localStorage.getItem('faro-apagado-v1'));
 if(x){S={...S,...x.S};L=x.L||{}}else if(v1?.pl?.length)S={...S,...v1,g:v1.on?1:0}}catch(e){}
if(!AVS[S.av]||!S.on&&S.scr!=='prep')S={...nuevo(),z:S.z||0};
const av=()=>AVS[S.av], fin=()=>S.ver?{...av().fin,...AVB[S.av].fin}:av().fin, solo=()=>S.pl.length===1;
const PRI=(a=av())=>Object.keys(a.tests).filter(k=>!a.tests[k].extra), EXT=(a=av())=>Object.keys(a.tests).filter(k=>a.tests[k].extra), TODAS=()=>[...PRI(),...EXT()];
const hechas=(s=S)=>PRI(AVS[s.av||'faro']).filter(k=>s.done[k]).length;
const libre=()=>{let n=1;while(L[n])n++;return n}, copia=x=>JSON.parse(JSON.stringify(x));
let ult=0;
const guarda=()=>{const ya=Date.now();if(S.on){if(ult&&['sala','prueba','pieza','lampara','historia'].includes(S.scr)){const t=Math.max(0,Math.min(ya-ult,480000));S.tm+=t;if(S.scr==='prueba'&&S.cur)S.cur.ms=(S.cur.ms||0)+t}S.d=ya;L[S.g]=copia(S)}ult=ya;try{localStorage.setItem(CLAVE,JSON.stringify({S,L}))}catch(e){}};
const minutos=()=>Math.max(1,Math.round(S.tm/60000))+' min';
const cierraPartida=()=>{S={...nuevo(),z:S.z}};
const pz=(k,a=av())=>{const x=a.pz[k][1];return x.startsWith('<span')?x:svg('0 0 60 60',x)};
/* {uno|varios} según el número de participantes */
const tx=h=>h.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>solo()?a:b);

/* ---------- Turnos y retos ---------- */
/* Turnos por persona en cada prueba, según cuántos juegan. La mitad son retos de la historia y la otra mitad, series */
const rondas=()=>({45:[4,2,1,1],60:[6,3,2,1],0:[6,4,2,2]})[S.min][S.pl.length-1];
/* Minutos de cada prueba. Mientras no se cumplan, salen más turnos antes del candado */
const meta=()=>S.min?Math.floor((S.min-13)/(S.min===45?4:TODAS().length)):12, faltan=()=>Math.max(0,Math.ceil(meta()-(S.cur?.ms||0)/60000));
const niveles=n=>[[1,2,3],[2,1,3],[3,2,1]][n-1];
/* Qué banco de retos usa cada perfil en las aventuras nuevas */
const bancos=()=>(S.ver?AVB[S.av]:av()).banco;
const banco=p=>{const b=bancos();return p===3?(b[2]?2:1):p};
function turnos(){
 const o=[],usa={},de=S.pl.map(()=>0),ix=Math.max(0,TODAS().indexOf(S.cur?.k));
 const ba=rondas();
 for(let vu=0;vu<ba+(S.cur?.x||0);vu++){
  if(vu===ba)o.push({ids:S.pl.map((_,i)=>i),mision:1});
  const dup={};
  S.pl.forEach((p,i)=>{
   const nueva=vu<ba||de[i]<(S.av==='faro'||p.p===0?3:4);if((vu+i+ix)%2||!nueva)return o.push({ids:[i],serie:vu});
   const r=de[i]++,n=niveles(p.n)[r%3];
   if(p.p===0){const d=dup[p.f]||0;dup[p.f]=d+1;return o.push({ids:[i],v:'A',n,f:FS[p.f],dup:(d+r)%5,c:p.c})}
   if(S.av==='faro'){
    const v=p.p===1||p.p===3&&r===1?'B':'C',y=o.find(x=>x.vu===vu&&x.v===v&&x.n===n);
    if(y){y.ids.push(i);y.c=Math.min(y.c,p.c)}else o.push({ids:[i],v,n,c:p.c,vu});return}
   const b=banco(p.p),s=p.n-1,or=[0,1,2,3].slice(s).concat([0,1,2,3].slice(0,s).reverse()),u=usa[b]||=[];
   const q=or.find(x=>!u.includes(x))??or[r%4];u.push(q);o.push({ids:[i],b,q})})}
 if(!S.cur?.x)o.push({ids:S.pl.map((_,i)=>i),mision:1});
 return o;
}
function reto(k,g){
 if(!g)return candado(k);
 if(g.mision)return mision(k);
 if(g.serie!=null)return serie(S.pl[g.ids[0]],niveles(S.pl[g.ids[0]].n)[Math.floor(g.serie/2)%3],k,g.ids[0],g.serie);
 if(S.av==='faro'){const r=retoFaro(k,g);return S.ver&&g.v!=='A'?{...r,...FARO_B[g.v][k](g.n-1)}:r}
 if(g.v!=='A')return bancos()[g.b][k][g.q];
 const r=retoFaro(av().tests[k].A,g);
 return {...r,ti:r.ti.replace('Avanza de piedra en piedra','Mira qué hay en cada '+(av().hueco||'bandeja')).replace('Una frase por escalón','Una frase para cada dibujo'),con:r.con.replace(/^Para avanzar, d/,'D').replace('piedra',av().hueco||'bandeja').replace(' Cada frase sube un escalón.','')};
}

/* ---------- Código de recuperación ---------- */
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function haceCodigo(){
 const ix=IDS.indexOf(S.av);let x=BigInt((S.ver||0)+2*Math.floor(ix/6));const m=(k,v)=>{x=x*BigInt(k)+BigInt(v)};
 for(let i=0;i<4;i++){const p=S.pl[i]||{p:0,f:0,n:1,c:0};m(6,p.p);m(7,p.f);m(3,p.n-1);m(9,p.c)}
 m(4,S.pl.length-1);m(3,[45,60,0].indexOf(S.min));m(6,ix%6);m(64,TODAS().reduce((a,k,i)=>a+(S.done[k]?2**i:0),0));m(31,Number(x%31n));
 let s='';for(let i=0;i<12;i++){s=AB[Number(x%32n)]+s;x/=32n}return s.replace(/(...)(?=.)/g,'$1-');
}
function leeCodigo(t){
 t=t.toUpperCase().replace(/[^A-Z0-9]/g,'');if(t.length!==12)return null;
 let x=0n;for(const c of t){const i=AB.indexOf(c);if(i<0)return null;x=x*32n+BigInt(i)}
 const s=m=>{const r=Number(x%BigInt(m));x/=BigInt(m);return r},ch=s(31);if(Number(x%31n)!==ch)return null;
 const d=s(64),a6=s(6),min=[45,60,0][s(3)],n=s(4)+1,pl=[];
 for(let i=0;i<4;i++){const c=s(9),nv=s(3)+1,f=s(7),p=s(6);pl.unshift({p,f,n:nv,c})}
 const a=IDS[a6+6*Number(x>>1n)];if(!a)return null;
 const ver=Number(x&1n),done={};[...PRI(AVS[a]),...EXT(AVS[a])].forEach((k,i)=>{if(d>>i&1)done[k]=[]});
 return {...nuevo(),on:true,g:libre(),av:a,ver,scr:'capitulo',pl:pl.slice(0,n),min,done,z:S.z};
}

/* ---------- Portadas: un recorte de cada sala (x y ancho alto) y sus dos tonos ---------- */
const PORT={faro:['640 60 520 560','#7d2a1f','#a63d2b','#0f3d43'],pan:['590 90 560 600','#7a4a12','#a0661f'],museo:['330 230 460 470','#3a2d73','#54449a'],boreal:['60 80 700 480','#12394d','#1f5a75'],caso:['290 40 540 560','#153f36','#245f52'],prensa:['310 60 520 540','#2f3d3b','#4b5f5b'],submarino:['','#12495a','#23697a'],arbol:['','#6a3b22','#8a5530'],tren:['','#5a2433','#7d2a3a'],teatro:['','#6d1720','#96242e']};
for(const k of IDS)AVS[k].vis='0 40 1180 600';
const tono=k=>`--c1:${PORT[k][1]};--c2:${PORT[k][2]};--c3:${PORT[k][3]||PORT[k][1]}`;
const vista=(k,vb)=>AVS[k].room.replace(/<svg [^>]*>/,`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`);
const fondo=(k,c='')=>`<div class="fondo ${c}">${vista(k,'0 0 1180 700')}</div>`;
let instalar=null;
const TEMA='escape-hoja';try{if(localStorage.getItem(TEMA)==='clara')document.documentElement.classList.add('clara')}catch(e){}
const clara=()=>document.documentElement.classList.contains('clara');
const doble=(pag,capa='')=>`<section class="escena lee">${fondo(S.av,'cine')}${capa}<div class="txt">${pag}</div></section>`;

/* ---------- Pantallas ---------- */
const b=(a,t,c='',x='')=>`<button type="button" data-a="${a}" class="${c}" ${x}>${t}</button>`;
const fichas=(ids,t)=>ids.map(i=>ficha(i,t)).join(''), nombres=ids=>ids.map(i=>FICHA[i][0]).join(' y ');
const neg='style="font-weight:600"';
const ORDEN=[...IDS].sort((x,y)=>AVS[x].cur[0]-AVS[y].cur[0]);
const visibles=()=>ORDEN.filter(k=>{const a=AVS[k];return F.c.every(x=>a.cur.includes(x))&&F.p.every(x=>a.perf.includes(x))&&F.n.every(x=>a.niv.includes(x))});
const guardadas=()=>Object.values(L).sort((x,y)=>y.d-x.d), dia=p=>new Date(p.d).toLocaleDateString('es-ES',{day:'numeric',month:'long'});
const V={
 biblio:()=>{
  const v=visibles(), nf=F.c.length+F.p.length+F.n.length, g=guardadas(), u=g[0];
  let k=U.dk||(u?u.av||'faro':IDS[new Date().getDate()%IDS.length]);if(v.length&&!v.includes(k))k=v[0];
  const a=AVS[k], p=g.find(x=>(x.av||'faro')===k);
  return `<section class="escena bib ${U.entra?'entra':''}"><div class="fondo cine lit">${vista(k,a.vis)}</div><header class="top"><span class="logo">Escape <em>Rooms</em></span>${instalar?b('instala','Instalar en la tablet','si'):''}${b('filtros',nf?`Filtros (${nf})`:'Filtrar',nf?'si':'')}${g.length?b('guardadas',`Partidas guardadas (${g.length})`):''}${b('codigo','Tengo un código')}</header>
  <div class="hero">${v.length?`<h1>${a.t}</h1><p>${a.lema}</p><p class="peq">${a.edad}. ${a.tags}. 45 min, 1 hora o varias sesiones.</p><div class="fila">${p?b('continuar:'+p.g,`Seguir con el Grupo ${p.g}`,'si grande_')+b('elige:'+k,'Partida nueva','grande_'):b('elige:'+k,'Entrar','si grande_')}</div>${p?`<p class="peq">Grupo ${p.g}: ${hechas(p)} de 4 piezas${p.ver?', versión B':''}. Última vez, ${dia(p)}.</p>`:''}`:`<h2>No hay ninguna aventura con todo eso</h2><p>Quita algún filtro para ver más.</p>${b('sinFiltros','Quitar filtros','si grande_')}`}</div>
  <nav class="tira" aria-label="Aventuras">${v.map(x=>`<button type="button" class="mini ${x===k?'on':''}" data-a="mira:${x}" aria-pressed="${x===k}">${vista(x,AVS[x].vis)}<span><b>${AVS[x].t}</b><small>${AVS[x].edad}</small></span></button>`).join('')}</nav>
  ${creditos?'<p class="peq creditos">Iconos diseñados por Magnific desde <a href="https://www.flaticon.es/" style="color:inherit">www.flaticon.es</a></p>':''}</section>`},
 inicio:()=>V.biblio(),
 prep:()=>{const a=av();return `<section class="escena prep">${fondo(S.av)}<div class="col">${S.on?'':`<div>${b('alInicio','‹ Aventuras')}</div>`}<div class="fila entre"><div class="col" style="gap:8px;flex:1 1 380px"><h1>${a.t}</h1><p>${a.lema}</p></div><div class="fila"><span class="peq">Letra</span><span class="niv">${['A','A+','A++'].map((t,i)=>b('z:'+i,t,S.z===i?'si':'',`aria-pressed="${S.z===i}"`)).join('')}</span><span class="peq" style="margin-left:10px">Ejercicios</span><span class="niv">${['Fondo oscuro','Hoja clara'].map((t,i)=>b('hoja:'+i,t,+clara()===i?'si':'',`aria-pressed="${+clara()===i}"`)).join('')}</span></div></div>
 <p class="peq">Esta pantalla es solo para ti. No pongas nombres: cada participante es una ficha.</p>
 <div class="fila"><h3>¿Cuántos juegan hoy?</h3><span class="niv">${[1,2,3,4].map(n=>b('cuantos:'+n,n,S.pl.length===n?'si':'',`aria-label="${n}" aria-pressed="${S.pl.length===n}"`)).join('')}</span></div>
 <div class="panel">${S.pl.map((p,i)=>`<div class="jug"><div class="n">${ficha(i)}${FICHA[i][0]}</div>
 <label for="c${i}">Curso<select id="c${i}" data-s="c:${i}">${a.cur.map(k=>`<option value="${k}" ${p.c===k?'selected':''}>${CUR[k]}</option>`).join('')}</select></label>
 <label for="p${i}">Trabaja<select id="p${i}" data-s="p:${i}">${a.perf.map(k=>`<option value="${k}" ${p.p===k?'selected':''}>${PERF[k]}</option>`).join('')}</select></label>
 ${p.p===0?`<label for="f${i}">Sonido<select id="f${i}" data-s="f:${i}">${FS.map((t,k)=>`<option value="${k}" ${p.f===k?'selected':''}>${t}</option>`).join('')}</select></label>`:''}
 <div><h3 style="font-size:.88rem;margin-bottom:5px">Nivel</h3><div class="niv">${[1,2,3].map(n=>b(`n:${i}:${n}`,n,p.n===n?'si':'',`aria-label="Nivel ${n}" aria-pressed="${p.n===n}"`)).join('')}</div></div>
 ${S.pl.length>1?b('quita:'+i,'Quitar'):''}</div>`).join('')}</div>
 ${S.on?'':`<div class="fila"><h3>Ejercicios</h3><span class="niv">${b('ver_:0','Versión A',S.ver?'':'si',`aria-pressed="${!S.ver}"`)}${b('ver_:1','Versión B',S.ver?'si':'',`aria-pressed="${!!S.ver}"`)}</span><span class="peq">Elige la B si ya han jugado esta aventura: cambian los ejercicios y el final.</span></div>`}
 <div class="fila entre" style="align-items:flex-end"><div class="col" style="gap:8px"><h3>Duración</h3><div class="fila ops">${[[45,'45 min'],[60,'1 hora'],[0,'Varias sesiones']].map(([m,t])=>b('min:'+m,t,S.min===m?'si':'',`aria-pressed="${S.min===m}"`)).join('')}</div><p class="peq">${S.min!==45&&EXT().length?'Seis':'Cuatro'} pruebas y el final. En cada prueba salen ejercicios hasta llegar a unos ${meta()} minutos y, después, un candado. Si vais mal de tiempo, puedes ir antes al candado.${S.min===0?' Se guarda después de cada pieza.':''}</p></div>
 ${b(S.on?'sala':'historia',S.on?'Volver a la sala':'Abrir la puerta','si','style="min-height:58px;padding:0 32px;font-size:1.1rem"')}</div></div></section>`},
 historia:()=>doble(`<h1>${av().t}</h1><p class="cuento">${av().intro}</p><p class="peq">${S.pl.some(p=>p.c>4)?'':'Léelo en voz alta. '}Antes de entrar, {dobla|doblad} el folio en cuatro: una casilla para cada pieza.</p><div>${b('sala','Entrar en '+av().lugar,'si')}</div>`,'<div class="hojas" aria-hidden="true"><i></i><i></i></div>'),
 capitulo:()=>{const h=hechas();return doble(`<h1>En el capítulo <em>anterior</em>…</h1><p class="cuento">${h===1?'{Encontraste|Encontrasteis} esta pieza.':h?`{Encontraste|Encontrasteis} estas ${h} piezas.`:av().ant} {¿Me cuentas|¿Quién cuenta} qué pasó?</p><div class="fila">${PRI().map(k=>`<span class="hueco ${S.done[k]?'ll':''}" style="width:76px;height:76px;padding:10px">${S.done[k]?pz(av().tests[k].pz):''}</span>`).join('')}</div><div class="fila">${b('sala','Entrar en '+av().lugar,'si')}${b('prep','Cambiar participantes')}</div>`)},
 sala:()=>{const a=av(),h=hechas(),pp=['Toca','Describe','Apunta','Anima'],zn=z=>`left:${z[0]}%;top:${z[1]}%;width:${z[2]}%;height:${z[3]}%`;return `<section class="escena sala">${fondo(S.av)}<h1 style="position:absolute;width:1px;height:1px;overflow:hidden">${a.t}</h1><div class="esc">${a.room}
 ${[...PRI(),...(S.min===45?[]:EXT())].map(k=>`<button type="button" data-a="abre:${k}" aria-label="${a.tests[k].t}${S.done[k]?', hecha':''}" class="${S.done[k]?'ya':''}" style="${zn(a.tests[k].z)}"><i></i></button>`).join('')}
 <button type="button" data-a="lampara" aria-label="${a.fin.obj}" style="${zn(a.fin.z)}"><i></i></button></div>
 <div class="pie"><div class="fila" style="gap:18px">${solo()?`<span class="j">${ficha(0)}<b ${neg}>${h===4?'Ya tienes las cuatro piezas':'Busca las cuatro piezas'}</b></span>`:S.pl.map((p,i)=>`<span class="j">${ficha(i)}<b ${neg}>${pp[(i+S.rot)%S.pl.length]}</b></span>`).join('')}</div>
 <div class="fila" role="img" aria-label="${h} de 4 piezas">${PRI().map(k=>`<span class="hueco ${S.done[k]?'ll':''}" style="padding:7px">${S.done[k]?pz(a.tests[k].pz):''}</span>`).join('')}</div>
 <div class="fila">${solo()?'':b('rota','Cambiar turno')}${b('pausa','Guardar y salir')}</div></div></section>`},
 prueba:()=>{const k=S.cur.k,ts=turnos(),g=ts[S.cur.i],r=reto(k,g),v=r.vis,paso=r.pasos?.[U.paso],se=v.t==='serie'&&v.pasos[U.paso],h=U.h;
 const con=se?se.con:paso?paso[0]:r.con, sol=se?se.sol:paso?paso[1].map(i=>NOMLL[i]).join(paso[2]==='orden'?' y después ':' y ')+'.':r.sol, para=se&&se.para!=null?se.para:r.para||g&&S.av==='faro'&&(k==='catalejo'||k==='cuaderno'&&g.v!=='A');
 return `<section class="escena prueba">${fondo(S.av)}<header>${b('salir','‹ La sala')}<span class="turno">${!g?`${fichas(S.pl.map((_,i)=>i),32)}{El candado|Reto de equipo}`:fichas(g.ids,38)+(g.ids.length>1?`${g.mision?'Misión':'Turno compartido: '+nombres(g.ids)}`:g.mision?'Misión':'Te toca')}<span class="peq">${av().tests[k].t}, ${g?`${g.mision?'misión':'turno '+(S.cur.i+1)}. ${faltan()?`Quedan unos ${faltan()} min de prueba`:'Después viene el candado'}`:'último paso'}</span></span>${g&&S.cur.i>=ts.findIndex(t=>t.mision)?b('candado','Ir al candado'):''}${b('hoja:'+(clara()?0:1),clara()?'Fondo oscuro':'Hoja clara')}</header>
 <div class="juego"><h1>${r.ti}</h1>${dibuja(r,v,paso,h)}<p class="aviso" aria-live="polite">${U.msg||''}</p></div>
 <div class="guia"><div class="fila entre"><p class="cons" style="flex:1 1 380px">${S.oc?'<span class="peq">Texto oculto para que no se lea.</span>':`<b ${neg}>${paso?`Orden ${U.paso+1} de ${r.pasos.length}. `:''}${para?'Para ti:':'Dilo en voz alta:'}</b> ${con}`}</p>${b('oculta',S.oc?'Ver texto':'Ocultar texto')}</div>
 ${h&&!S.oc?`<p class="ay"><b ${neg}>Ayuda ${h}:</b> ${h===3?'Das tú el modelo completo y lo repite.':r.ay[h-1]}</p>`:''}${U.sol&&!S.oc?`<p class="ay"><b ${neg}>Solución:</b> ${sol}</p>`:''}
 <div class="fila entre"><div class="fila">${b('ayuda',h<3?`Ayuda ${h+1}`:'Ya están las 3 ayudas','',h>2?'disabled':'')}${b('sol',U.sol?'Ocultar solución':'Ver solución')}${paso&&U.ok&&U.paso<r.pasos.length-1?b('paso','Siguiente orden','sol'):''}</div>
 <div class="fila">${g?b('res:c','Conseguido','si')+b('res:a','Con ayuda')+b('repite','Repetir')+b('res:s','Saltar turno'):U.ok&&!(se&&U.paso<v.pasos.length-1)?b('abierto','Recoger la pieza','sol'):b('repite','Repetir')+b('abierto','Abrir igualmente')}</div></div></div></section>`},
 pieza:()=>{const x=av().tests[S.cur.k];return doble(`<div class="col" style="align-items:flex-start"><span class="hueco ll gr premio" style="width:170px;height:170px;padding:22px;border-radius:26px">${x.extra?'<svg viewBox="0 0 60 60"><path d="M34 2L12 34h15l-4 24 24-34H31z" fill="#fff" stroke="#12484d" stroke-width="4" stroke-linejoin="round"/></svg>':pz(x.pz)}</span><h1>${x.extra?'¡Una <em>chispa</em>!':`Pieza <em>conseguida</em>`}</h1><p class="cuento">${x.extra?'Servirá de ayuda en la prueba final.':`${av().pz[x.pz][0]}. {Dibújala|Dibujadla} en una casilla del folio.`}</p>${b('trasPieza','Volver a la sala','si')}</div>`)},
 lampara:()=>{const f=fin(),ch=EXT().filter(k=>S.done[k]).length-S.chU,quien=reparto();
 const pieza=(p,a,i)=>`<button type="button" class="hueco ll" data-a="${a}" aria-label="${i!=null?`Casilla ${i+1}: `:''}${av().pz[p][0]}">${f.largo?`<b>${i!=null?i+1+'.':''}</b><span>${f.tx?.[p]||av().pz[p][2]}</span>`:pz(p)}</button>`;
 const ay=f.ay||['{Repasas cada pista en voz alta.|Cada persona repite su pista.}',`Se coloca la primera pieza: ${f.or&&av().pz[f.or[0]][0].toLowerCase()}.`,`Se coloca también la segunda: ${f.or&&av().pz[f.or[1]][0].toLowerCase()}.`], sol=f.sol||f.or.map(p=>av().pz[p][0]).join(', ')+'.';
 return `<section class="escena prueba lampara ${U.mal?'mal':''}">${fondo(S.av)}<header>${b('sala','‹ La sala')}</header><div class="juego"><h1>${f.ti}</h1><p class="claro" style="font-size:1.1rem">{Una de las pistas la tiene tu logopeda: escúchala bien.|Cada pista es secreta. Contadla sin enseñarla y decidid en equipo.}</p>
 <div class="fila" style="justify-content:center">${[0,1,2].map(i=>b('pista:'+i,quien[i]<0?'Pista de la logopeda':solo()?i?'Tu segunda pista':'Tu primera pista':`<span class="fila" style="gap:8px">${ficha(quien[i],30)}Pista de ${FICHA[quien[i]][0]}</span>`)).join('')}</div>
 ${f.sos?`<div class="sosp">${f.sos.map((s,i)=>b('acusa:'+i,`<svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="34" fill="#e4ece9"/><circle cx="35" cy="27" r="13" fill="#5f797b"/><path d="M11 60q4-20 24-20t24 20a34 34 0 0 1-48 0z" fill="#5f797b"/></svg><b>${s[0]}</b><span>${s[1]}</span><span>${s[2]}</span><span>${s[3]}</span>`,U.ac===i?'on':'')).join('')}</div>`
 :`<div class="${f.largo?'vertical':'fila casillas'}">${[0,1,2,3].filter(i=>!f.largo||S.fin[i]||i===[0,1,2,3].find(j=>!S.fin[j])).map(i=>S.fin[i]?pieza(S.fin[i],'fuera:'+i,i):`<button type="button" class="hueco" data-a="fuera:${i}" aria-label="Casilla ${i+1}: vacía"><span style="font-size:1.4rem">${i+1}</span></button>`).join('')}</div>
 <div class="${f.largo?'vertical':'fila'}" style="justify-content:center;${f.largo?'':'min-height:120px'}">${f.mz.filter(p=>!S.fin.includes(p)).map(p=>pieza(p,'pon:'+p)).join('')}</div>`}
 <p class="aviso" aria-live="polite">${U.msg||(f.sos?'{Toca|Tocad} a la persona que cumple las tres pistas.':'{Toca|Tocad} una pieza para ponerla en la primera casilla libre.')}</p></div>
 <div class="guia"><div class="fila entre"><p class="cons" style="flex:1 1 300px">${U.sol?`<b ${neg}>Solución:</b> ${sol}`:U.h?`<b ${neg}>Ayuda ${U.h}:</b> ${ay[U.h-1]}`:'{Dile tu pista cuando te la pida.|Las tres pistas hacen falta. Nadie puede resolverlo por su cuenta.}'}</p><div class="fila">${ch>0?b('chispa',`Usar una chispa (${ch})`,'sol'):''}${b('ayuda',U.h<3?`Ayuda ${U.h+1}`:'Ya están las 3 ayudas','',U.h>2?'disabled':'')}${b('sol',U.sol?'Ocultar solución':'Ver solución')}</div></div></div></section>`},
 final:()=>`<section class="escena sala">${fondo(S.av,'lit')}<div class="esc lit">${av().room}</div><div class="pie"><div style="flex:1 1 440px"><h2>${av().ok}</h2><p style="font-size:1.1rem">${S.ver&&AVB[S.av].cierre||av().cierre}</p></div><div class="fila">${b('resumen','Resumen para la logopeda')}${b('nueva','Terminar','sol')}</div></div></section>`,
 resumen:()=>{const cu=s=>{const n=x=>[...s||''].filter(y=>y===x).length,l=[[n('c'),n('c')===1?'conseguido':'conseguidos'],[n('a'),'con ayuda'],[n('s'),n('s')===1?'saltado':'saltados']].filter(x=>x[0]);return l.map(([a,t])=>`${a} ${t}`).join(', ')||'Sin detalle'};return `<section class="escena prep">${fondo(S.av)}<div class="col"><h1>Cómo ha ido</h1><p style="font-size:1.15rem">Tiempo de juego: <b ${neg}>${minutos()}</b></p><p class="peq">Ejercicios de cada persona. Se borra al terminar la partida. Lo recuperado con un código sale sin detalle.</p><div class="panel" style="overflow-x:auto"><table><tr><th>Prueba</th>${S.pl.map((p,i)=>`<th>${FICHA[i][0]}</th>`).join('')}</tr>${TODAS().filter(k=>S.done[k]).map(k=>`<tr><td>${av().tests[k].t}</td>${S.pl.map((p,i)=>`<td>${cu(S.done[k][i])}</td>`).join('')}</tr>`).join('')}</table></div><div>${b('final','Volver','si')}</div></div></section>`}
};
/* Quién lleva cada pista. Con una persona, la segunda la da la logopeda (-1) */
function reparto(){const n=S.pl.length;if(n===1)return [0,-1,0];const ids=[...Array(n).keys()],l=ids.filter(i=>S.pl[i].c>0).pop()??n-1,r=ids.filter(i=>i!==l);return [r[0],r[r.length-1],l]}

const LAPIZ='<svg viewBox="0 0 150 130" aria-hidden="true"><path d="M20 12h84v106H20z" fill="#fff" stroke="#0e2f33" stroke-width="5"/><path d="M34 34h56M34 52h56M34 70h38" stroke="#7d9799" stroke-width="5" stroke-linecap="round"/><path d="M76 96l50-58 14 12-50 58-18 6z" fill="#f2b632" stroke="#0e2f33" stroke-width="5" stroke-linejoin="round"/></svg>';
/* Dibujos: si existe iconos/palabra.png se usa; si no, el provisional */
const FALTAN=new Set();let creditos=false;
const nombre=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const img=x=>{const k=nombre(x.k||x.n);return x.h.startsWith('<')||FALTAN.has(k)?x.h:`<img src="iconos/${k}.png" alt="" data-k="${k}" data-e="${x.h}">`};
app.addEventListener('error',e=>{const t=e.target;if(t.dataset?.k){FALTAN.add(t.dataset.k);t.replaceWith(t.dataset.e)}},true);
for(const k of['jirafa','tractor','girasol']){const i=new Image();i.onload=()=>{if(!creditos){creditos=true;if(S.scr==='biblio')pinta()}};i.src=`iconos/${k}.png`}
const carta=(x,c='')=>`<div class="carta ${c}" role="img" aria-label="${x.n}">${img(x)}</div>`;
const CAJAS={
 serie:v=>{const p=v.pasos[U.paso],N=p.N||3,mas=U.paso<v.pasos.length-1,libre=p.ok==null;
  return `<div class="puntos" role="img" aria-label="Ejercicio ${U.paso+1} de ${v.pasos.length}">${v.pasos.map((_,i)=>`<i class="${i<U.paso?'ya':i===U.paso?'es':''}"></i>`).join('')}</div>
  ${p.x?`<p class="papel leer">${p.x}</p>`:''}${p.q?`<p class="papel grande ${p.chica?'chica':''}">${p.q}</p>`:''}${p.oral?`<p style="font-size:1.2rem">${p.oral}</p>`:''}
  ${p.dib?`<div class="cartas ${p.dib.length===4?'c4':''}">${U.tapa?p.dib.map(()=>'<div class="carta">?</div>').join(''):p.dib.map(x=>carta(x)).join('')}</div><div>${b('tapa',U.tapa?'Ver los dibujos':'Tapar los dibujos')}</div>`:''}
  ${p.kim?`<div class="cartas kim ${p.kim.length===4?'c4':''}">${p.kim.map((x,i)=>U.tapa&&i===p.falta&&!U.ver?'<div class="carta">?</div>':carta(x,U.ver&&i===p.falta?'bien':'')).join('')}</div><div class="fila">${U.tapa?b('ver',U.ver?'Volver a esconder':'Enseñar el que falta'):b('tapa','Esconder uno','si')}</div>`:''}
  ${p.rej?`<div class="rej" style="--n:${N}">${p.rej.map((x,i)=>x?`<button type="button" data-a="op:${i}" aria-label="${x.n}" class="${U.sel[0]===i?U.ok?'bien':'on':''}">${img(x)}</button>`:'<span></span>').join('')}</div>`:''}
  ${p.op?`<div class="ops4">${p.op.map((x,i)=>b('op:'+i,x,U.sel[0]===i?U.ok?'bien':'on':'')).join('')}</div>`:''}
  <div class="fila">${p.mod&&(U.ok||U.ver)?`<span class="modelo">${p.mod}</span>`:p.mod&&libre?b('ver','Ver la palabra'):''}${mas?U.ok||libre?b('paso','Siguiente','sol'):'':U.ok||libre?`<b ${neg}>Último de la serie.</b>`:''}</div>`},
 mision:v=>`<ol class="papel mision">${v.pasos.map(x=>`<li>${x}</li>`).join('')}</ol>`,
 codigo:v=>{const c=U.cod||=v.ok.map(()=>0);return `${v.x?`<p class="papel" style="font-size:1.25rem;padding:18px 26px">${v.x}</p>`:`<div class="campo">${v.cosas.map(o=>`<span style="left:${o.x}%;top:${o.y}%">${o.h}</span>`).join('')}</div>`}
  <div class="cifras">${v.q.map((q,i)=>`<div><p>${q}</p><div class="fila">${b(`cif:${i}:-1`,'−','','aria-label="Uno menos"')}<b class="${U.ok?'bien':''}">${c[i]}</b>${b(`cif:${i}:1`,'+','','aria-label="Uno más"')}</div></div>`).join('')}${U.ok?'':b('abre_','Abrir','si')}</div>`},
 parejas:v=>{const f=U.pares||=[];return `<div class="memo ${v.txt?'t':''}" style="--n:${v.N===8?4:v.txt?3:4}">${v.cs.map((c,i)=>{const h=f.includes(c.p),a=h||U.sel.includes(i);return `<button type="button" data-a="memo:${i}" class="${h?'bien':a?'on':'dorso'}" aria-label="${a?'':'Tarjeta tapada '+(i+1)}">${a?c.h:'?'}</button>`}).join('')}</div>`},
 inicial:v=>{const l=U.le||=[];return `<div class="ini">${v.d.map(([h],i)=>`<div><span>${h}</span><button type="button" data-a="quitaL:${i}" class="${U.ok?'bien':''}" aria-label="Letra ${i+1}">${l[i]!=null?v.le[l[i]]:'&nbsp;'}</button></div>`).join('')}</div><div class="fila teclas">${v.le.map((x,i)=>b('ponL:'+i,x,'',l.includes(i)?'disabled':'')).join('')}</div>`},
 sopa:v=>{const f=U.pares||=[],ce=new Set(f.flatMap(i=>v.pu[i].ix));return `<div class="sopaw"><div class="sopa" style="--n:${v.L}">${v.g.map((x,i)=>`<button type="button" data-a="celda:${i}" class="${ce.has(i)?'bien':''} ${U.sel[0]===i?'on':''}">${x}</button>`).join('')}</div><ul>${v.pu.map((p,i)=>`<li class="${f.includes(i)?'ya':''}">${p.w.toLowerCase()}</li>`).join('')}</ul></div>`},
 cifrado:v=>{const m=U.map||={},L=[...new Set(Object.keys(v.cl).concat([...'AEIOSRNL']))].sort((a,b)=>a.localeCompare(b,'es'));return `<div class="clave">${Object.entries(v.cl).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([l,s])=>`<span>${s}<b>${v.oc.includes(l)&&!U.ok?'?':l}</b></span>`).join('')}</div>
  <div class="cripto">${U.ok?`<p>${v.fr}</p>`:v.lim.split(' ').map(w=>`<span>${[...w].map(l=>{const s=v.cl[l];return `<button type="button" data-a="sim:${Object.keys(v.cl).indexOf(l)}" class="${U.sim===s?'on':''}" aria-label="Símbolo">${s}<b>${m[s]||'&nbsp;'}</b></button>`}).join('')}</span>`).join('')}</div>${U.ok?'':`<div class="fila teclas">${L.map(l=>b('letra:'+l,l,'',U.sim?'':'disabled')).join('')}</div>`}`}
};
function dibuja(r,v,paso,h){
 if(CAJAS[v.t])return CAJAS[v.t](v);
 if(v.t==='cartas'){const ok=paso?paso[1]:v.ok,m=paso?paso[2]||'orden':v.m;let dim=[];
  if(paso&&h>1)dim=v.items.map((_,i)=>i).filter(i=>!ok.includes(i)).slice(0,2);
  return `<div class="cartas ${v.c4&&!v.txt?'c4':''}" ${v.txt&&v.c4?'style="grid-template-columns:repeat(2,minmax(0,1fr))"':''}>${v.items.map((x,i)=>{const p=U.sel.indexOf(i),on=p>=0;return `<button type="button" data-a="toca:${i}" aria-label="${x.n}" aria-pressed="${on}" class="carta ${v.txt?x.h.length<9?'txt corta':'txt':''} ${x.pq?'pq':''} ${m==='tacha'?on?'no':'':on?U.ok?'bien':'on':''} ${dim.includes(i)?'no':''}">${v.txt?x.h:img(x)}${on&&m==='orden'&&ok.length>1?`<b>${p+1}</b>`:''}</button>`}).join('')}</div>`}
 if(v.t==='mapa')return `${v.con?'<div class="con"><span>Primero</span><span>Después</span><span>Al final</span></div>':''}<div class="lienzo dib" id="lz" style="--alto:${v.con?38:46}vh">${MAPA(h>1?v.luz:0)}</div><div class="fila entre"><span>Se puede dibujar el camino con el dedo.</span>${b('borra','Borrar')}</div>`;
 if(v.t==='busca')return `<div class="lienzo">${VISTA(0)}${v.items.map((x,i)=>{const z=[[8,50],[83,44],[30,8],[62,72]][i];return `<button type="button" data-a="toca:${i}" aria-label="Algo escondido" class="${U.sel.includes(i)?'on':''}" style="left:${z[0]}%;top:${z[1]}%;${U.sel.includes(i)?'':'opacity:.8'}">${img(x)}</button>`}).join('')}</div>`;
 if(v.t==='barco')return `<div class="lienzo">${VISTA(1)}</div>`;
 if(v.t==='frases'||v.t==='elige'){const ver=v.t==='elige'||h>1;return `<div class="frases">${r.fr.map((f,i)=>`<div><span>${f[0]} <span class="gap ${U.gap[i]!=null?'ll':''}">${U.gap[i]!=null?f[2][U.gap[i]]:'&nbsp;'}</span> ${f[1]}</span>${ver?`<span class="niv">${f[2].map((o,j)=>b(`gap:${i}:${j}`,o,U.gap[i]===j?'si':'')).join('')}</span>`:b(`gap:${i}:${f[3]}`,'Mostrar')}</div>`).join('')}</div>`}
 if(v.t==='texto')return `<p class="papel">${v.x}</p>`;
 if(v.t==='marca')return `<p class="papel">${v.w.map((w,i)=>`<button type="button" data-a="marca:${i}" aria-pressed="${U.sel.includes(i)}" class="${U.sel.includes(i)?U.ok?'bien':'on':''}">${U.ok&&w.b?w.b:w.h}</button>`).join(' ')}</p>`;
 if(v.t==='folio')return `${v.x?`<p class="papel mal">${v.x}</p>`:''}${U.ver?`<p class="papel">${v.m}</p>`:`<div class="folio">${LAPIZ}<p>Escríbelo en el folio y, cuando termines, compáralo con el modelo.</p></div>`}<div>${b('ver',U.ver?'Tapar el modelo':'Ver el modelo',U.ver?'':'si')}</div>`;
 if(v.t==='preg')return `${v.x?`<p class="papel">${v.x}</p>`:''}<div class="ops4">${v.op.map((x,i)=>b('resp:'+i,x,U.sel[0]===i?U.ok?'bien':'on':'')).join('')}</div>`;
 if(v.t==='sitios')return `<div class="con">${r.pis.map(p=>`<span style="font-size:1.1rem;font-weight:500">${p}</span>`).join('')}</div><div class="lienzo" style="--alto:46vh">${CASA}${[['Armario',9,7,25,33],['Estante',64,13,29,30],['Cajón',42,54,19,18],['Cubo con agua',76,50,16,45]].map((z,i)=>`<button type="button" data-a="sitio:${i}" aria-label="${z[0]}" aria-pressed="${U.sel.includes(i)}" class="${U.sel.includes(i)?'tach':U.ok?'bien':''}" style="left:${z[1]}%;top:${z[2]}%;width:${z[3]}%;height:${z[4]}%">${U.sel.includes(i)?'✕':''}</button>`).join('')}</div>`;
 if(v.t==='tapado')return `<div style="display:grid;place-items:center">${U.ver?`<button type="button" class="carta" data-a="ver" style="width:min(320px,80%)" aria-label="${v.n||'linterna'}">${v.h}</button>`:b('ver','Mirar el dibujo','si')}</div>`;
}

/* ---------- Acciones ---------- */
const limpia=()=>{U={sel:[],gap:[],h:0,paso:0}};limpia();
const ve=s=>{S.scr=s;limpia();pinta();scrollTo(0,0)};
const pregunta=(t,x,bs)=>{dlg.innerHTML=tx(`<div class="col"><h2>${t}</h2>${x}<div class="fila">${bs}</div></div>`);if(!dlg.open)dlg.showModal()};
const anota=x=>turnos()[S.cur.i]?.ids.forEach(i=>S.cur.r[i]=(S.cur.r[i]||'')+x);
const act=()=>reto(S.cur.k,turnos()[S.cur.i]);
const ACC={
 instala:async()=>{const p=instalar;instalar=null;p.prompt();await p.userChoice;pinta()},
 hoja:i=>{document.documentElement.classList.toggle('clara',i==='1');try{localStorage.setItem(TEMA,i==='1'?'clara':'oscura')}catch(e){}pinta()},
 mira:k=>{U.dk=k;U.entra=1;pinta();U.entra=0;scrollTo({top:0,behavior:'smooth'})},
 filtros:()=>{const chips=(k,xs,off=0)=>`<div class="fila" style="gap:7px">${xs.map((t,i)=>b(`filtra:${k}:${i+off}`,t,F[k].includes(i+off)?'si':'',`aria-pressed="${F[k].includes(i+off)}"`)).join('')}</div>`,n=visibles().length;
  pregunta('Filtrar aventuras',`<h3>Curso</h3>${chips('c',CUR)}<h3>Qué trabajamos</h3>${chips('p',PERF)}<h3>Nivel</h3>${chips('n',['Nivel 1','Nivel 2','Nivel 3'],1)}`,b('cierra',n?n===1?'Ver 1 aventura':`Ver ${n} aventuras`:'Ninguna coincide','si')+b('sinFiltros','Quitar filtros'))},
 guardadas:()=>pregunta('Partidas guardadas',`<div>${guardadas().map(p=>`<div class="guardada"><div><p class="fila" style="gap:6px"><b ${neg}>Grupo ${p.g}</b>${p.pl.map((_,i)=>ficha(i,24)).join('')}</p><p class="peq">${AVS[p.av||'faro'].t}${p.ver?' (B)':''}, ${hechas(p)} de 4 piezas, ${dia(p)}</p></div><span class="fila">${b('continuar:'+p.g,'Continuar','si')}${b('borra1:'+p.g,'Borrar')}</span></div>`).join('')}</div>`,b('cierra','Cerrar')),
 codigo:()=>pregunta('Recuperar una partida','<p>Escribe el código que apuntaste al guardar.</p><form class="fila" id="fcod"><label for="cod" style="flex:0 1 auto">Código<input id="cod" autocomplete="off" maxlength="18" style="width:13em;text-transform:uppercase"></label><button class="si" style="align-self:flex-end">Abrir</button></form><p id="ecod" aria-live="polite"></p>',b('cierra','Cancelar')),
 filtra:(k,i)=>{i=+i;F[k]=F[k].includes(i)?F[k].filter(x=>x!==i):[...F[k],i];pinta();ACC.filtros();dlg.querySelector(`[data-a="filtra:${k}:${i}"]`)?.focus()},sinFiltros:()=>{F={c:[],p:[],n:[]};pinta();dlg.close()},
 elige:k=>{const a=AVS[k],n=Math.max(1,F.c.length);S={...nuevo(),av:k,z:S.z,pl:Array.from({length:Math.min(4,n)},(_,i)=>({p:F.p[i%F.p.length]??a.perf[0],f:0,n:F.n[0]||1,c:F.c[i]??a.cur[0]}))};ve('prep')},
 cuantos:n=>{n=+n;while(S.pl.length>n)S.pl.pop();while(S.pl.length<n)S.pl.push({p:av().perf[S.pl.length%av().perf.length],f:0,n:1,c:S.pl[0].c});pinta()},
 prep:()=>ve('prep'),historia:()=>{S.on=true;S.g=libre();S.done={};ve('historia')},sala:()=>ve('sala'),candado:()=>{S.cur.fin=1;S.cur.i=turnos().length;ve('prueba')},salir:()=>{S.med[S.cur.k]=S.cur;S.cur=null;ve('sala')},resumen:()=>ve('resumen'),final:()=>ve('final'),
 continuar:g=>{dlg.close();const x=copia(L[g]);S={...nuevo(),...x,z:S.z,cur:null};if(x.cur?.r&&!S.done[x.cur.k])S.med[x.cur.k]=x.cur;ve('capitulo')},
 borra1:g=>pregunta(`¿Borrar la partida del grupo ${g}?`,'<p>Se perderán sus piezas y su resumen.</p>',b('borraSi:'+g,'Borrar','si')+b('cierra','Cancelar')),borraSi:g=>{delete L[g];dlg.close();pinta()},cierra:()=>dlg.close(),
 nueva:()=>pregunta('¿Terminar la partida?','<p>Se borrarán las piezas y el resumen. Si quieres, mira antes el resumen.</p>',b('borraTodo','Terminar','si')+b('cierra','Cancelar')),
 borraTodo:()=>{dlg.close();delete L[S.g];cierraPartida();ve('biblio')},
 ver_:i=>{S.ver=+i;pinta()},z:i=>{S.z=+i;pinta()},n:(i,n)=>{S.pl[i].n=+n;pinta()},quita:i=>{S.pl.splice(i,1);pinta()},min:m=>{S.min=+m;pinta()},
 rota:()=>{S.rot=(S.rot+S.pl.length-1)%S.pl.length;pinta()},
 pausa:()=>{const c=haceCodigo();pregunta('Partida guardada',`<p style="font-size:1.15rem">La encontrarás en «Partidas guardadas» como <b ${neg}>Grupo ${S.g}</b>.</p><p class="peq">Por si algún día se borran los datos del navegador, apunta también este código: <b style="font-weight:600;color:var(--ink);white-space:nowrap">${c}</b></p>`,b('copia:'+c,'Copiar código')+b('alInicio','Salir','si')+b('cierra','Seguir jugando'))},
 copia:async c=>{const x=dlg.querySelector('[data-a^=copia]');try{await navigator.clipboard.writeText(c);x.textContent='Copiado'}catch(e){x.textContent='Apúntalo a mano'}},
 alInicio:()=>{dlg.close();cierraPartida();ve('biblio')},
 abre:k=>{const x=av().tests[k];pregunta(x.t,`<p style="font-size:1.15rem">${S.done[k]?'Esta prueba ya está superada.':S.med[k]?'La prueba está a medias. Se sigue por donde estaba.':x.x}</p>`,b('juega:'+k,S.done[k]?'Repetirla':S.med[k]?'Seguir':'Empezar','si')+b('cierra','Seguir mirando'))},
 juega:k=>{dlg.close();if(S.done[k])for(const c in S.ser)if(c.startsWith(k+','))delete S.ser[c];S.cur=S.med[k]||{k,i:0,r:{}};delete S.med[k];ve('prueba')},
 oculta:()=>{S.oc=!S.oc;pinta()},ayuda:()=>{U.h++;if(S.scr==='lampara'&&U.h>1&&fin().or)S.fin=fin().or.slice(0,U.h-1);pinta()},sol:()=>{U.sol=!U.sol;pinta()},ver:()=>{U.ver=!U.ver;pinta()},
 repite:()=>{limpia();pinta()},paso:()=>{const v=act().vis;if(v.t==='serie')anota(U.h||U.fallo?'a':'c');U={sel:[],gap:[],h:0,paso:U.paso+1};pinta()},borra:()=>{U.tr=[];traza()},
 gap:(i,j)=>{U.gap[i]=+j;const r=act(),n=r.fr.filter((f,x)=>U.gap[x]!=null&&U.gap[x]!==f[3]).length,todo=r.fr.every((_,x)=>U.gap[x]!=null);
  U.msg=r.vis.t==='elige'?(todo?n?n===1?'Hay una palabra por revisar.':`Hay ${n} palabras por revisar.`:'¡Eso es!':''):r.fr[i][3]===+j?'':'Lee la frase otra vez. ¿Suena bien?';pinta()},
 marca:i=>{i=+i;if(U.ok)return;const v=act().vis;U.msg='';if(U.sel.includes(i))U.sel=U.sel.filter(x=>x!==i);else if(U.sel.length<v.ok.length)U.sel=[...U.sel,i];
  if(U.sel.length===v.ok.length){const m=U.sel.filter(x=>!v.ok.includes(x)).length;if(m)U.msg=m===1?'Una de las que has tocado está bien escrita.':`${m} de las que has tocado están bien escritas.`;else{U.ok=1;U.msg='¡Eso es! Así se escriben.'}}pinta()},
 resp:i=>{if(U.ok)return;U.sel=[+i];const v=act().vis;if(v.ok===+i){U.ok=1;U.msg='¡Eso es!'}else U.msg='Casi. Vuelve al texto y busca la parte importante.';pinta()},
 toca:i=>{i=+i;const r=act(),v=r.vis,p=r.pasos?.[U.paso],ok=p?p[1]:v.ok,m=p?p[2]||'orden':v.m||'libre';
  if(U.ok)return;if(U.falla){U.sel=[];U.falla=0;U.msg=''}
  U.sel=U.sel.includes(i)?U.sel.filter(x=>x!==i):[...U.sel,i];
  if(ok&&U.sel.length===ok.length){const s=m==='conjunto'?[...U.sel].sort((a,b)=>a-b):U.sel;if(s.join()===ok.join()){U.ok=1;U.msg='¡Eso es!'}else{U.falla=1;U.msg='Casi. Vuelve a probar.'}}
  pinta()},
 op:i=>{if(U.ok)return;U.sel=[+i];const p=act().vis.pasos[U.paso];if(p.ok===+i){U.ok=1;U.msg='¡Eso es!'}else{U.fallo=1;U.msg='Casi. Vuelve a probar.'}pinta()},
 tapa:()=>{U.tapa=!U.tapa;pinta()},
 cif:(i,d)=>{if(U.ok)return;U.cod[i]=(U.cod[i]+ +d+10)%10;U.msg='';pinta()},
 abre_:()=>{const v=act().vis,n=v.ok.filter((x,i)=>x!==U.cod[i]).length;if(n)U.msg=n===1?'El candado no se abre: hay una cifra mal.':`El candado no se abre: hay ${n} cifras mal.`;else{U.ok=1;U.msg='¡Clic! El candado se abre.'}pinta()},
 memo:i=>{i=+i;const v=act().vis;if(U.ok||U.pares.includes(v.cs[i].p))return;if(U.sel.length===2)U.sel=[];if(U.sel.includes(i))return;U.sel.push(i);U.msg='';
  if(U.sel.length===2){const [a,c]=U.sel.map(x=>v.cs[x].p);if(a===c){U.pares.push(a);U.sel=[];if(U.pares.length===v.N){U.ok=1;U.msg='¡Todas las parejas! El candado se abre.'}else U.msg='¡Pareja! '+(v.txt?'Di una frase con esa expresión.':'¿Por qué van juntos?')}else U.msg='No son pareja. {Recuerda|Recordad} dónde estaban.'}pinta()},
 ponL:i=>{if(U.ok)return;const v=act().vis,n=v.d.findIndex((_,x)=>U.le[x]==null);if(n<0)return;U.le[n]=+i;U.msg='';if(v.d.every((_,x)=>U.le[x]!=null)){if(v.d.map((_,x)=>v.le[U.le[x]]).join('')===v.w){U.ok=1;U.msg='¡Esa es la palabra! El candado se abre.'}else U.msg='Todavía no. Di otra vez el nombre de cada dibujo.'}pinta()},
 quitaL:i=>{if(U.ok)return;U.le[i]=null;U.msg='';pinta()},
 celda:i=>{i=+i;if(U.ok)return;const v=act().vis;if(!U.sel.length){U.sel=[i];U.msg='Ahora toca la última letra.';return pinta()}const a=U.sel[0],k=v.pu.findIndex(p=>{const x=p.ix[0],y=p.ix[p.ix.length-1];return x===a&&y===i||x===i&&y===a});U.sel=[];
  if(k<0)U.msg=a===i?'':'Ahí no hay ninguna palabra de la lista.';else if(!U.pares.includes(k)){U.pares.push(k);U.msg=`¡${v.pu[k].w.toLowerCase()}!`;if(U.pares.length===v.pu.length){U.ok=1;U.msg='¡Todas las palabras! El candado se abre.'}}pinta()},
 sim:i=>{const v=act().vis;U.sim=Object.values(v.cl)[+i];U.msg='Elige la letra de ese símbolo.';pinta()},
 letra:l=>{const v=act().vis,E=Object.entries(v.cl);U.map[U.sim]=l;U.msg='';if(E.every(([,s])=>U.map[s])){const n=E.filter(([x,s])=>U.map[s]!==x).length;if(n)U.msg=n===1?'Hay una letra mal.':`Hay ${n} letras mal.`;else{U.ok=1;U.msg='¡Mensaje descifrado! El candado se abre.'}}
  const o=[...v.lim.replace(/ /g,'')].map(x=>v.cl[x]);U.sim=o.find(s=>!U.map[s])||null;pinta()},
 abierto:()=>{S.done[S.cur.k]=S.pl.map((_,i)=>S.cur.r[i]);ve('pieza')},
 sitio:i=>{i=+i;if(U.ok)return;U.sel=U.sel.includes(i)?U.sel.filter(x=>x!==i):[...U.sel,i];U.msg='';const v=act().vis;if(U.sel.includes(v.ok??1))U.msg='Repasa las pistas: ese sitio sí podría ser.';else if(U.sel.length===3){U.ok=1;U.msg=v.m||'¡La pieza estaba en el estante!'}pinta()},
 res:x=>{const v=act().vis;anota(x);
  /* En una serie, «Conseguido» pasa al siguiente ejercicio, no al siguiente turno */
  if(v.t==='serie'&&x!=='s'&&U.paso<v.pasos.length-1){U={sel:[],gap:[],h:0,paso:U.paso+1};return pinta()}
  guarda();S.cur.i++;if(S.cur.i>=turnos().length&&!S.cur.fin&&faltan())S.cur.x=(S.cur.x||0)+1;{S.rot=(S.rot+S.pl.length-1)%S.pl.length;ve('prueba')}},
 trasPieza:()=>{const x=av().tests[S.cur.k].extra;S.cur=null;ve('sala');if(!x&&hechas()===4&&!S.fin.length)pregunta('{Ya tienes|Tenéis} las cuatro piezas','<p>Queda la prueba final.</p>',b('irLampara','Ir a la prueba final','si')+b('cierra','Seguir mirando'))},
 lampara:()=>{const f=4-hechas();f?pregunta(fin().obj,`<p style="font-size:1.15rem">Todavía ${f===1?'falta una pieza':`faltan ${f} piezas`}. {Busca|Buscad} por la sala.</p>`,b('cierra','Seguir mirando','si')):ve('lampara')},
 irLampara:()=>{dlg.close();ve('lampara')},
 pista:i=>{const w=reparto()[i],x=fin().pis[i],c=k=>`<span class="hueco ${k?'ll':''}" style="width:78px;height:78px;padding:10px;color:var(--ink)">${k?pz(k):''}</span>`;
  pregunta(w<0?'Pista para la logopeda':solo()?'Tu pista':`<span class="fila">${ficha(w)}Solo mira ${FICHA[w][0]}</span>`,(w<0?'<p class="peq">Cuéntasela con tus palabras, sin enseñar la pantalla.</p>':'')+(x[0]==='uno'?`<div class="fila">${c(x[1])+c()+c()+c()}</div>`:x[0]==='par'?`<div class="fila">${c(x[1])}<span style="font-size:2rem">→</span>${c(x[2])}</div><p>Van juntas, en este orden.</p>`:`<p style="font-size:1.4rem">${x}</p>`),b('cierra','Ya la sé','si'))},
 pon:p=>{const f=fin(),i=[0,1,2,3].find(i=>!S.fin[i]);S.fin[i]=p;U.mal=0;U.msg='';if([0,1,2,3].every(i=>S.fin[i])){if(S.fin.join()===f.or.join())return ve('final');U.mal=1;U.msg=f.mal}pinta()},
 fuera:i=>{if(!S.fin[i])return;S.fin[i]=null;U.mal=0;U.msg='';pinta()},
 acusa:i=>{const f=fin();U.ac=+i;if(+i===f.si)return ve('final');U.msg=f.mal;pinta()},
 chispa:()=>{const O=fin().or,i=O.findIndex((p,i)=>S.fin[i]!==p);S.chU++;const p=O[i];S.fin=[0,1,2,3].map(j=>j===i?p:S.fin[j]===p?null:S.fin[j]||null);if(S.fin.join()===O.join())return ve('final');U.mal=0;U.msg='La chispa ha colocado una pieza en su sitio.';pinta()}
};
function traza(){const t=$('#trazo');if(t)t.setAttribute('points',(U.tr||[]).map(p=>p.join()).join(' '))}
function pinta(){
 const a=document.activeElement?.dataset?.a||document.activeElement?.id;
 document.documentElement.style.fontSize=['100%','112.5%','125%'][S.z];
 if(S.cur&&S.cur.i>turnos().length)S.cur.i=0;
 if((S.scr==='prueba'||S.scr==='pieza')&&!S.cur)S.scr='sala';
 app.style.cssText=tono(S.av);app.innerHTML=tx((V[S.scr]||V.biblio)());traza();guarda();despierta();
 $('.mini.on')?.scrollIntoView({block:'nearest',inline:'center'});
 if(a)[...app.querySelectorAll('button,select')].find(e=>e.dataset.a===a||e.id===a)?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const [f,...x]=t.dataset.a.split(':');ACC[f]?.(...x)});
app.addEventListener('change',e=>{const s=e.target.dataset.s;if(!s)return;const [k,i]=s.split(':');S.pl[i][k]=+e.target.value;pinta()});
document.addEventListener('submit',e=>{e.preventDefault();const n=leeCodigo($('#cod').value);if(!n){$('#ecod').textContent='Ese código no es válido. Revisa que tenga doce letras y números.';return}dlg.close();S=n;ve('capitulo')});
/* App: instalación, uso sin conexión y pantalla encendida mientras se juega */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar=e;if(S.scr==='biblio')pinta()});
addEventListener('appinstalled',()=>{instalar=null;if(S.scr==='biblio')pinta()});
try{navigator.serviceWorker?.register('sw.js').catch(()=>{})}catch(e){}
let luz=null,pide=false;
async function despierta(){
 const juega=S.on&&!['biblio','inicio','prep','resumen'].includes(S.scr);
 if(!juega){luz?.release().catch(()=>{});luz=null;return}
 if(luz||pide||document.hidden)return;pide=true;
 try{luz=await navigator.wakeLock.request('screen');luz.addEventListener('release',()=>luz=null)}catch(e){}
 pide=false;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});
/* Dibujar con el dedo en el mapa */
let dib=false;const punto=e=>{const r=$('#lz').getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*900),Math.round((e.clientY-r.top)/r.height*420)]};
app.addEventListener('pointerdown',e=>{if(!e.target.closest('#lz'))return;dib=true;U.tr=[punto(e)];traza()});
addEventListener('pointermove',e=>{if(dib&&$('#lz')){U.tr.push(punto(e));traza()}});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>dib=false);
pinta();
