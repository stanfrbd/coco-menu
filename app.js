const $=s=>document.querySelector(s), modal=$('dialog'), main=$('main')
let data,lang,i,start
const route=(n,l=lang)=>'#'+l+'/'+((n+15)%15)
function move(d){location.hash=route(i+d)}
function render(){
 const parts=location.hash.slice(1).split('/')
 lang=['en','fr'].includes(parts[0])?parts[0]:navigator.language.startsWith('en')?'en':'fr'
 i=/^(\d|1[0-4])$/.test(parts[1])?Number(parts[1]):1
 if(location.hash!==route(i)) history.replaceState(null,'',route(i))
 const tr=(a,b)=>lang==='fr'?a:b
 const groups=data[lang], [title,blocks]=groups[i]
 document.documentElement.lang=lang
 document.title=title+' · Coco Bistro'
 modal.close()
 const label=tr('Rubriques','Sections')
 $('#menu').ariaLabel=label
 $('#closeMenu').ariaLabel=tr('Fermer','Close')
 $('#prev').ariaLabel=tr('Précédent','Previous')
 $('#next').ariaLabel=tr('Suivant','Next')
 $('strong').textContent=label
 $('#sections').textContent='☰  '+label+'   ·   '+(i+1)+' / 15'
 $('#list').innerHTML=groups.map(([name],j)=>`<a href="${route(j)}" aria-current="${i===j}">${name}</a>`).join('')
 for(const l of ['fr','en']){
  $('#'+l).setAttribute('aria-pressed',l===lang)
  $('#'+l).onclick=()=>location.hash=route(i,l)
 }
 main.innerHTML=`<figure style="background-image:linear-gradient(transparent,#071914ea),url(banner${i}.webp)"><small>FILDERSTADT · DE / ${lang.toUpperCase()}</small><h1>${title}</h1><small>↔ ${tr('Balayez pour changer de rubrique','Swipe to change sections')}</small></figure>`+
 blocks.map(([heading,rows,k,n])=>`<section><h2>${heading}</h2>${rows.map(([name,desc])=>`<article><h3>${name.replace(/   •   (.*)/,' <em>$1</em>')}</h3><p>${desc.replace(/\b\d+[.,]\d{2}\b/g,'<b>$& €</b>')}</p></article>`).join('')}<details><summary>${tr('Voir la carte allemande','View German menu')} · ${n}</summary><img loading="lazy" src="${k}.webp" alt="Speisekarte · ${heading}"></details></section>`).join('')+
 `<footer>${tr('Traduction non officielle. Confirmez les allergènes auprès du personnel.','Unofficial translation. Check allergens with staff.')} <a href="https://cocobistro.de/menu/">Coco Bistro ↗</a></footer>`
 scrollTo(0,0)
}
$('#menu').onclick=$('#sections').onclick=()=>modal.showModal()
$('#closeMenu').onclick=$('#list').onclick=()=>modal.close()
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
document.onkeydown=e=>{if(!modal.open&&['ArrowRight','ArrowLeft'].includes(e.key))move(e.key==='ArrowRight'?1:-1)}
main.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
main.ontouchcancel=()=>start=null
main.ontouchend=e=>{
 if(!start||e.touches.length||visualViewport?.scale>1)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)>Math.max(58,Math.abs(dy)*1.6))move(dx<0?1:-1)
}
Promise.all(['fr','en'].map(l=>fetch(l+'.json').then(r=>r.json()))).then(([fr,en])=>{
 data={fr,en};onhashchange=render;render()
})
