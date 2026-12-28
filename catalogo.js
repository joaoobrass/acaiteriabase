const items = [
 {name:'Açaí de Paçoca',photo:'pacoca.webp',description:'Camadas de açaí e creme com paçoca e amendoim picado.',color:'18 65% 16%'},
 {name:'Açaí de Morango',photo:'morango.webp',description:'Açaí com creme de morango e morangos fatiados.',color:'343 67% 20%'},
 {name:'Açaí de Nutella com Leite Ninho',photo:'nutella.webp',description:'Açaí com Nutella, creme de Leite Ninho e gotas de chocolate.',color:'313 42% 14%'},
 ...[
  ['Guaraná Antarctica','guarana','151 65% 14%'],
  ['Guaraná Antarctica Zero','guarana-zero','166 60% 10%'],
  ['Coca-Cola Sem Açúcar','coca-zero','352 50% 13%'],
  ['Coca-Cola Original','coca','352 77% 21%']
 ].map(([name,file,color])=>({name,photo:file+'.webp',color,drink:true,description:'Refrigerante em lata de 350 ml.'})),
 {name:'Açaí com Frutas',photo:'frutas.webp',description:'Açaí em camadas com creme, morango, banana e mirtilo.',color:'324 54% 20%'}
]

const loja = {whatsapp:'', entrega:500, lata:600, tamanhos:{300:1490,500:1990,700:2490},
  extras:{'Morango':0,'Banana':0,'Granola':0,'Paçoca':0,'Leite em pó':0,'Leite condensado':0,'Nutella':400,'Creme de Ninho':300,'Creme de pistache':500}}

const productTemplate=document.createElement('template')
productTemplate.innerHTML=`
<a class="product">
<img alt="" width="480" height="600">
<div><h2></h2><strong>Ver detalhes <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></strong></div>
</a>
<button class="favorite" type="button" aria-pressed="false">
<svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/></svg>
</button>
`
function createTile(index,item,onFavorite=()=>{},related=false){
 const card = productTemplate.content.firstElementChild.cloneNode(true)
 const tile = document.createElement('div')
 tile.className = 'tile'
 const fav = productTemplate.content.querySelector('button').cloneNode(true)
 const key = 'acai.favorite.' + item.photo
 fav.setAttribute('aria-label','Favorito: ' + item.name)
 try { fav.setAttribute('aria-pressed',String(localStorage.getItem(key)==='1')) } catch {}
 fav.onclick = () => {
   const active = fav.getAttribute('aria-pressed') !== 'true'
   fav.setAttribute('aria-pressed',String(active))
   try {
     if(active) localStorage.setItem(key,'1')
     else localStorage.removeItem(key)
   } catch {}
   onFavorite()
   if(active && fav.animate && (document.documentElement.classList.contains('demo-motion') || !matchMedia('(prefers-reduced-motion: reduce)').matches)){
     fav.querySelector('svg').animate({transform:['scale(1)','scale(1.25)','scale(1)']},{duration:400,easing:'cubic-bezier(.32,.72,0,1)'})
   }
 }
 tile.append(card,fav)
 card.href = 'produto.html?id='+index+(location.search.includes('animacoes=sim')?'&animacoes=sim':'')
 if(!item.drink)card.querySelector('strong').firstChild.textContent='Escolher '
 card.style.setProperty('--tone',item.color || '320 49% 17%')
 const photo = card.querySelector('img')
 if(item.drink || related) photo.loading='lazy'
 photo.src=item.photo
 const heading=document.createElement(related?'h3':'h2')
 heading.textContent=item.name
 card.querySelector('h2').replaceWith(heading)
 return {tile,card}

}
