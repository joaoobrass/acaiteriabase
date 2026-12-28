(() => {
 const startPrice=Math.min(...Object.values(loja.tamanhos))
 const price=(startPrice/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
 document.querySelectorAll('.price b').forEach(el=>el.textContent='A partir de '+price)
 const pause=document.querySelector('.pause')
 pause.onclick=()=>{
   const paused=document.body.classList.toggle('paused')
   pause.setAttribute('aria-label',paused?'Retomar animações':'Pausar animações')
   pause.querySelector('path').setAttribute('d',paused?'M7 4L19 12 7 20Z':'M8 5v14M16 5v14')
 }
 const viewport = document.querySelector('#slides')
 if (!window.EmblaCarousel || !viewport) return
 const controls = document.querySelector('.controls')
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const carousel = EmblaCarousel(viewport, {loop:true,inViewThreshold:0.5,align:'start',duration:24})
 viewport.classList.add('ready')
 controls.hidden = false
 function move(next) {
   const jump = reduced.matches && !document.documentElement.classList.contains('demo-motion')
   if(next) carousel.scrollNext(jump)
   else carousel.scrollPrev(jump)
 }
 controls.firstElementChild.onclick = () => move(false)
 controls.lastElementChild.onclick = () => move(true)
 viewport.onkeydown = event => {
   if(event.altKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return
   event.preventDefault()
   move(event.key === 'ArrowRight')
 }
 function update(api){
   const visible=api.slidesInView()
   const nodes=api.slideNodes()
   nodes.forEach((slide,i)=>{
     slide.inert=visible.length>0 && !visible.includes(i)
   })
   const number=n=>String(n).padStart(2,'0')
   document.querySelector('#position').textContent=number(api.selectedScrollSnap()+1)+' / '+number(nodes.length)
 }
 carousel.on('slidesInView',update).on('select',update).on('reInit',update)
 update(carousel)
})()
