(() => {
 const $=s=>document.querySelector(s)
 $('#year').textContent=new Date().getFullYear()
 function revealAnswer(){
   const answer=document.getElementById(location.hash.slice(1))
   if(answer?.matches('details')) answer.open=true
 }
 revealAnswer()
 window.addEventListener('hashchange',revealAnswer)
 const params=new URLSearchParams(location.search)
 const url=path=>params.get('animacoes')==='sim'?path+(path.includes('?')?'&':'?')+'animacoes=sim':path
 const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
 const key='casa.cart.1'
 let cart=[]
 function read(){
   try { cart=JSON.parse(localStorage.getItem(key)||'[]') } catch {cart=[]}
   if($('#count')){const total=cart.reduce((n,c)=>n+c.q,0); $('#count').textContent=total; $('#count').hidden=document.body.classList.contains('home') && !total}
 }
 function save(){
   try{localStorage.setItem(key,JSON.stringify(cart));read();return true}
   catch{alert('Permita o armazenamento local para usar o carrinho.');read();return false}
 }
 const unit=c=>items[c.i].drink?loja.lata:loja.tamanhos[c.size]+c.extras.reduce((n,e)=>n+loja.extras[e],0)
 const subtotal=()=>cart.reduce((n,c)=>n+unit(c)*c.q,0)
 const label=c=>[items[c.i].name,c.size+' ml',...c.extras].join(' · ')
 const qty=q=>`<div class="step"><button type="button" aria-label="Diminuir quantidade" data-step="-1"><svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><output>${q}</output><button type="button" aria-label="Aumentar quantidade" data-step="1"><svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div>`
 const note='<p class="note">Prévia da loja · Valores ilustrativos</p>'
 const back='<a class="more" href="cardapio.html"><svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7"/></svg> Voltar ao cardápio</a>'
 read()
 function product(){
   const i=Number(params.get('id'))
   const p=items[i]
   if(!p){$('#produto').innerHTML='<section class="wrap">Produto indisponível. '+back+'</section>';return}
   document.title=p.name+' | Açaí da Casa'
   const options=p.drink?'':`<fieldset><legend>Tamanho</legend>${Object.keys(loja.tamanhos).map((v,j)=>`<label><input type="radio" name="size" value="${v}" ${j?'':'checked'}>${v} ml · ${money(loja.tamanhos[v])}</label>`).join('')}</fieldset>`
   $('#produto').innerHTML=`<section class="band order"><div data-fade><img src="${p.photo}" alt="${p.name}" class="${p.drink?'can':''}"></div><form id="custom">${back}<h1>${p.name}</h1><p>${p.description}</p>${options}<div class="line">${qty(1)}<button class="action" id="add"></button></div>${note}</form></section>
   <section class="suggest"><h2 data-fade>Você também pode gostar</h2><div id="related"></div></section>`
   items.map((item,index)=>({item,index})).filter(x=>!x.item.drink && x.index!==i).forEach(({item,index})=>{
     $('#related').append(createTile(index,item,undefined,true).tile)
   })
   const form=$('#custom')
   let q=1, line
   function update(){
     const data=new FormData(form)
     line={i,size:data.get('size')||'350',extras:[],q}
     $('output').textContent=q
     $('#add').textContent='Adicionar · '+money(q*unit(line))
   }
   form.onchange=update
   form.onclick=e=>{if(e.target.dataset.step){q=Math.max(1,Math.min(99,q+Number(e.target.dataset.step)));update()}}
   form.onsubmit=e=>{e.preventDefault();read();cart.push(line);if(save()) location.href=url('carrinho.html')}
   update()
 }
 function basket(){
   const box=$('#carrinho')
   box.classList.toggle('empty-cart',!cart.length)
   box.innerHTML=`<section class="wrap">${cart.length?back+'<h1>Seu carrinho</h1>'+cart.map((c,j)=>`<div class="row" data-index="${j}"><img src="${items[c.i].photo}" alt=""><div><b>${items[c.i].name}</b><p>${[c.size+' ml',...c.extras].join(' · ')}</p><button class="remove">Remover</button></div>${qty(c.q)}<b>${money(c.q*unit(c))}</b></div>`).join('')+`<div class="line"><h2>Subtotal</h2><b>${money(subtotal())}</b></div>${note}<a class="action" href="finalizar.html">Finalizar pedido <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></a>`:'<img src="acai320.webp?v=4" width="108" height="108" alt=""><h1>Seu carrinho está vazio</h1><p>Escolha seu açaí favorito para começar o pedido.</p><a class="action" href="cardapio.html">Ver cardápio <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></a>'}</section>`
   box.onclick=e=>{
     const btn=e.target.closest('button')
     if(!btn)return
     const j=Number(btn.closest('.row').dataset.index)
     if(btn.dataset.step)cart[j].q=Math.max(1,Math.min(99,cart[j].q+Number(btn.dataset.step)))
     else cart.splice(j,1)
     save();basket();links()
     if(!cart.length)box.querySelector(".action").focus()
     box.querySelector(`[data-index="${j}"] ${btn.dataset.step?'[data-step="'+btn.dataset.step+'"]':'.remove'}`)?.focus({preventScroll:true})
   }
 }
 function checkout(){
   if(!cart.length){location.replace(url('carrinho.html'));return}
   $('#finalizar').innerHTML=`<section class="wrap"><a class="more" href="carrinho.html"><svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7"/></svg> Carrinho</a><h1>Finalizar pedido</h1><p>Simulação · Use dados fictícios. Nenhum pagamento será cobrado.</p>
   <form id="checkout">
   <section class="anchor" aria-label="Resumo do pedido">
    <div class="modes" role="group" aria-label="Como receber">
     <button type="button" data-mode="Retirada" aria-pressed="true">Retirada</button>
     <button type="button" data-mode="Entrega" aria-pressed="false">Entrega</button>
    </div>
    <input type="hidden" name="mode" value="Retirada">
    <div class="price-title">Total do pedido</div>
    <div class="amount" aria-hidden="true"><small>R$</small><div id="digits"></div></div>
    <output id="sum" class="spoken"></output>
    <div class="fee"><div></div></div>
    ${cart.map((c,j)=>`<div class="purchase" data-index="${j}"><img src="${items[c.i].photo}" alt=""><div><strong>${items[c.i].name}</strong><small>${[c.size+' ml',...c.extras].join(' · ')}</small></div>${qty(c.q)}<b></b></div>`).join('')}
    <div class="fields"><label>Nome<i class="control"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0"/></svg><input name="nome" placeholder="Seu nome" autocomplete="name" required maxlength="80" pattern=".*\\S.*"></i></label>

   <label hidden id="address">Endereço<i class="control"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/></svg><input name="endereco" placeholder="Rua, número e bairro" autocomplete="street-address" maxlength="180" pattern=".*\\S.*"></i></label>
   <label>Pagamento<i class="control"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4M2 9H22M6 15H10"/></svg><select name="pay"><option>Pix</option><option>Cartão</option><option>Dinheiro</option></select><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></i></label>
   <label>Observações (opcional)<i class="control"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 14Q21 17 18 17H9L3 21V6Q3 3 6 3H18Q21 3 21 6ZM8 8H16M8 12H13"/></svg><textarea name="obs" placeholder="Algum detalhe sobre o pedido?" maxlength="300"></textarea></i></label>
   </div><div class="order-end"><small>Confira antes de enviar pelo WhatsApp.</small><button class="action">Revisar mensagem <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></button></div></section></form>
   <div id="review" hidden><small>Açaí da Casa · Demonstração</small><h2 tabindex="-1">Resumo do pedido</h2><div class="receipt"></div><p>${loja.whatsapp?'Confira antes de enviar.':'Nesta prévia, você escolhe o destinatário no WhatsApp.'}</p><a class="action" target="_blank" rel="noopener noreferrer">Abrir WhatsApp <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a></div></section>`
   const f=$('#checkout'),r=$('#review')
   const host=$('#digits'), panel=$('.anchor')
   const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
   function roll(total){
     const value=money(total).replace(/[^0-9.,]/g,'')
     if(host.dataset.value===value)return
     host.dataset.value=value
     host.style.fontSize=Math.min(26,145/value.length)+'cqi'
     const old=[...host.children].reverse()
     const cells=[...value].reverse().map((char,k)=>{
       if(!/\d/.test(char)){
         const sep=document.createElement('i')
         sep.textContent=char
         return sep
       }
       let cell=old[k]
       if(!cell?.firstElementChild){
         cell=document.createElement('i')
         cell.innerHTML='<i class="reel">'+Array.from('0123456789',d=>'<i>'+d+'</i>').join('')+'</i>'
       }
       cell.dataset.n=char
       return cell
     }).reverse()
     if(old.length!==value.length)host.replaceChildren(...cells)
     void host.offsetHeight
     cells.forEach((cell,k)=>{
       const reel=cell.firstElementChild
       if(!reel)return
       reel.style.transitionDelay=reduced()?'0ms':k*28+'ms'
       reel.style.transform='translateY(-'+cell.dataset.n*10+'%)'
     })
   }
   panel.onclick=e=>{
     const btn=e.target.closest('button')
     if(!btn)return
     if(btn.dataset.mode) f.elements.mode.value=btn.dataset.mode
     else if(btn.dataset.step){
       const item=cart[btn.closest('.purchase').dataset.index]
       const prev=item.q
       item.q=Math.max(1,Math.min(99,prev+Number(btn.dataset.step)))
       if(!save())item.q=prev
     }else return
     update()
   }
   function update(){
     const delivery=f.elements.mode.value==='Entrega'
     $('#address').hidden=!delivery
     f.elements.endereco.required=delivery
     const fee=delivery?loja.entrega:0
     panel.classList.toggle('delivery',delivery)
     panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===f.elements.mode.value))
     panel.querySelectorAll('.purchase').forEach((row,i)=>{
       row.querySelector('output').value=cart[i].q
       row.querySelector('b').textContent=money(cart[i].q*unit(cart[i]))
     })
     const hint=$('.fee div')
     const line=delivery?'Inclui '+money(fee)+' de entrega':'Retirada sem custo'
     if(hint.textContent!==line){
       const previous=hint.textContent
       hint.textContent=line
       if(previous && !reduced() && hint.animate){
         const ghost=hint.cloneNode()
         ghost.textContent=previous
         ghost.style.position='absolute'
         hint.before(ghost)
         ghost.animate({transform:['none','translateY(-110%)']},350).onfinish=()=>ghost.remove()
         hint.animate({transform:['translateY(110%)','none']},{duration:500,easing:'cubic-bezier(.22,1,.36,1)'})
       }
     }
     roll(subtotal()+fee)
     $('#sum').textContent='Total '+money(subtotal()+fee)+(delivery?' (entrega '+money(fee)+')':'')
     r.hidden=true
   }
   f.oninput=update;update()
   f.onsubmit=e=>{
     e.preventDefault()
     const d=Object.fromEntries(new FormData(f))
     const delivery=d.mode==='Entrega'
     const fee=delivery?loja.entrega:0
     const receipt=r.querySelector('.receipt')
     receipt.replaceChildren()
     const lines=['*Açaí da Casa · Pedido demonstrativo*','']
     function row(name,value,style=''){
       const line=document.createElement('div')
       line.className=style
       const key=document.createElement('strong'), detail=document.createElement('div')
       key.textContent=name
       detail.textContent=value
       line.append(key,detail)
       receipt.append(line)
       lines.push(style==='total'?'*Total · '+value+'*':style==='item'?name+' — '+value:'*'+name+'* '+value)
     }
     row('Cliente',d.nome.trim())
     row('Recebimento',d.mode)
     if(delivery)row('Endereço',d.endereco.trim())
     row('Pagamento',d.pay)
     if(d.obs.trim())row('Observações',d.obs.trim(),'note')
     lines.push('','*Itens do pedido*')
     for(const c of cart)row(c.q+' × '+label(c),money(c.q*unit(c)),'item')
     lines.push('')
     if(delivery){
       row('Subtotal',money(subtotal()))
       row('Taxa de entrega',money(fee))
     }
     row('Total',money(subtotal()+fee),'total')
     const text=lines.join('\n')
     r.querySelector('a').href='https://wa.me/'+loja.whatsapp+'?text='+encodeURIComponent(text)
     r.hidden=false
     r.querySelector('h2').focus({preventScroll:true})
     r.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'})
     if(!reduced() && r.animate) r.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'})
   }
 }
 function links(){
   if(params.get('animacoes')==='sim') document.querySelectorAll('a[href*=".html"]').forEach(a=>{
     const u=new URL(a.href);u.searchParams.set('animacoes','sim');a.href=u.href
   })
 }
 if($('#produto'))product()
 if($('#carrinho'))basket()
 if($('#finalizar'))checkout()
 links()
 window.acaiMotion?.refresh()
 window.addEventListener('pageshow',e=>{
   if(!e.persisted)return
   read()
   if($('#carrinho'))basket()
   if($('#finalizar'))checkout()
   links()
 })
})()
