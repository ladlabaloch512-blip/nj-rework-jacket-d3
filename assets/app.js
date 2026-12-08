/* NJ Rework Jacket - Design 3 "Dense Trade Catalogue" shared app */
(function(){
'use strict';
var LS='njReworkD3v1';
var state={settings:null,edits:{},cart:[],wish:[],orders:[],lastOrder:null,msgs:[],subs:[]};
try{var raw=localStorage.getItem(LS);if(raw){var p=JSON.parse(raw);for(var k in p)state[k]=p[k];}}catch(e){}
if(!state.settings)state.settings=JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
function save(){try{localStorage.setItem(LS,JSON.stringify(state));}catch(e){}}
function S(){return state.settings;}
function products(){return DEFAULT_PRODUCTS.map(function(p){var e=state.edits[p.id];if(e){var c={};for(var k in p)c[k]=p[k];if(e.price!=null)c.price=e.price;if(e.stock)c.stock=e.stock;return c;}return p;});}
function prod(id){var ps=products();for(var i=0;i<ps.length;i++)if(ps[i].id===id)return ps[i];return null;}
function catName(slug){for(var i=0;i<DEFAULT_CATEGORIES.length;i++)if(DEFAULT_CATEGORIES[i].slug===slug)return DEFAULT_CATEGORIES[i].name;return slug;}
function fmt(n){return 'PKR '+Number(n).toLocaleString('en-US');}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function waNum(){var n=String(S().whatsapp||'').replace(/\D/g,'');if(n.charAt(0)==='0')n='92'+n.slice(1);return n;}
function waLink(text){return 'https://wa.me/'+waNum()+(text?('?text='+encodeURIComponent(text)):'');}
function cartCount(){return state.cart.reduce(function(a,i){return a+i.qty;},0);}
function cartTotal(){return state.cart.reduce(function(a,i){var p=prod(i.id);return a+(p?p.price*i.qty:0);},0);}
function toast(msg){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);}t.textContent=msg;t.classList.add('show');setTimeout(function(){t.classList.remove('show');},2400);}
function addToCart(id,size,qty){var p=prod(id);if(!p||p.stock==='Out of Stock'){toast('This jacket is out of stock.');return false;}
 qty=Math.max(1,parseInt(qty,10)||1);size=size||'M';
 for(var i=0;i<state.cart.length;i++){if(state.cart[i].id===id&&state.cart[i].size===size){state.cart[i].qty+=qty;save();updateBadges();toast(p.name+' added to cart.');return true;}}
 state.cart.push({id:id,size:size,qty:qty});save();updateBadges();toast(p.name+' added to cart.');return true;}
function inWish(id){return state.wish.indexOf(id)>=0;}
function toggleWish(id){var i=state.wish.indexOf(id);if(i>=0)state.wish.splice(i,1);else state.wish.push(id);save();updateBadges();
 document.querySelectorAll('[data-wish="'+id+'"]').forEach(function(b){b.innerHTML=heartSVG(inWish(id));b.setAttribute('aria-label',(inWish(id)?'Remove ':'Save ')+(prod(id)?prod(id).name:'')+' '+(inWish(id)?'from':'to')+' wishlist');if(inWish(id)){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');}});}
function flashAdded(btn){if(!btn||btn.disabled||btn.classList.contains('added'))return;var old=btn.textContent;btn.classList.add('added');btn.textContent='Added ✓';setTimeout(function(){btn.classList.remove('added');btn.textContent=old;},1200);}
function heartSVG(on){return '<svg viewBox="0 0 24 24" fill="'+(on?'#C9A227':'rgba(11,11,11,.45)')+'" stroke="#F3EAD0" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.6 6.7C19.5 16.1 12 21 12 21z" transform="scale(0.92) translate(1,0)"/></svg>';}
function stockHTML(p){if(p.stock==='Out of Stock')return '<span class="dot out"></span>Out of stock';if(p.stock==='Low Stock')return '<span class="dot low"></span>Low stock';return '<span class="dot"></span>In stock';}
function cardHTML(p){var out=p.stock==='Out of Stock';
 return '<article class="p-card" data-card="'+p.id+'">'
 +(out?'<span class="oos-band">Out of Stock</span>':'')
 +'<button class="wish-btn" type="button" data-wish="'+p.id+'" aria-label="'+(inWish(p.id)?'Remove ':'Save ')+esc(p.name)+' '+(inWish(p.id)?'from':'to')+' wishlist">'+heartSVG(inWish(p.id))+'</button>'
 +'<a class="p-img" href="product.html?id='+p.id+'" aria-label="'+esc(p.name)+'"><img src="'+p.images[0]+'" alt="'+esc(p.name)+'" loading="lazy"></a>'
 +'<div class="p-in"><span class="p-cat">'+esc(catName(p.category))+'</span>'
 +'<a class="p-name" href="product.html?id='+p.id+'">'+esc(p.name)+'</a>'
 +'<span class="p-meta num">'+esc(p.sku)+' | '+esc(p.material)+'</span>'
 +'<span class="p-price num">'+fmt(p.price)+'</span>'
 +'<span class="p-stock">'+stockHTML(p)+'</span>'
 +(out?'<button class="btn" type="button" disabled>Out of Stock</button>':'<button class="btn" type="button" data-add="'+p.id+'">Add to Cart</button>')
 +'</div></article>';}
function rowHTML(p){var out=p.stock==='Out of Stock';
 var sizeOpts=p.sizes.map(function(s){return '<option'+(s==='M'?' selected':'')+'>'+s+'</option>';}).join('');
 return '<div class="trade-row" data-card="'+p.id+'">'
 +'<a href="product.html?id='+p.id+'"><img src="'+p.images[0]+'" alt="'+esc(p.name)+'" loading="lazy"></a>'
 +'<div class="tr-main"><a class="tr-name" href="product.html?id='+p.id+'">'+esc(p.name)+'</a>'
 +'<div class="tr-meta num">'+esc(p.sku)+' | '+esc(catName(p.category))+' | '+esc(p.material)+' | '+esc(p.color)+'</div>'
 +'<div class="tr-meta">'+stockHTML(p)+'</div></div>'
 +'<div class="tr-side"><span class="tr-price num">'+fmt(p.price)+'</span>'
 +(out?'':'<div class="tr-buy"><label class="muted" for="sz-'+p.id+'">Size</label><select id="sz-'+p.id+'" data-size="'+p.id+'">'+sizeOpts+'</select>'
 +'<label class="muted" for="qt-'+p.id+'">Qty</label><input type="number" id="qt-'+p.id+'" data-qty="'+p.id+'" value="1" min="1" max="999">'
 +'<button class="btn" type="button" data-addrow="'+p.id+'">Add to Cart</button></div>')
 +'</div></div>';}
function gridInto(el,list){if(!el)return;el.innerHTML=list.length?list.map(cardHTML).join(''):'<div class="empty"><h3>Nothing here yet</h3><p class="muted">No jackets match. Try another category or search.</p><a class="btn" href="shop.html">Browse All Jackets</a></div>';}
/* Header / footer */
var ICON={
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.6 6.7C19.5 16.1 12 21 12 21z" transform="scale(0.92) translate(1,0)"/></svg>',
 cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6"/></svg>',
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.2c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.2 1.1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2z"/></svg>'};
function renderChrome(){
 var head=document.getElementById('site-head');if(!head)return;
 var cats=DEFAULT_CATEGORIES.map(function(c){return '<a href="category.html?cat='+c.slug+'">'+esc(c.name)+'</a>';}).join('');
 head.innerHTML='<div class="announce"><span class="a-long">'+esc(S().announcement)+'</span><span class="a-short">'+esc(S().announcementShort||'Premium Quality Jackets. Wholesale Supplier.')+'</span></div>'
 +'<div class="wrap head-row">'
 +'<button class="icon-btn burger" id="burger" aria-label="Open menu" aria-expanded="false">'+ICON.menu+'</button>'
 +'<a class="brand" href="index.html"><img src="assets/logo.jpg" alt="NJ Rework Jacket logo"><span><span class="bname">NJ Rework Jacket</span><br><span class="btag">Wholesale Supplier</span></span></a>'
 +'<div class="head-search"><form action="shop.html" method="get" role="search"><label class="muted" for="hs" style="position:absolute;left:-999px">Search jackets</label><input id="hs" name="q" type="search" placeholder="Search jackets, SKU, material"><button type="submit">Search</button></form></div>'
 +'<div class="head-icons">'
 +'<button class="icon-btn" id="msearch" aria-label="Search">'+ICON.search+'</button>'
 +'<a class="icon-btn" href="wishlist.html" aria-label="Wishlist">'+ICON.heart+'<span class="count-badge" data-badge="wish" style="display:none"></span></a>'
 +'<a class="icon-btn" href="cart.html" aria-label="Cart">'+ICON.cart+'<span class="count-badge" data-badge="cart" style="display:none"></span></a>'
 +'</div></div>'
 +'<div class="mobile-search" id="msearchbar"><div class="wrap"><form action="shop.html" method="get" role="search"><input name="q" type="search" placeholder="Search jackets, SKU, material" aria-label="Search jackets"><button type="submit">Search</button></form></div></div>'
 +'<div class="cat-strip"><div class="wrap"><nav aria-label="Categories">'+cats+'<a href="wholesale.html">Wholesale</a></nav></div></div>';
 var drawer=document.createElement('div');
 drawer.innerHTML='<div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="Menu">'
 +'<div style="display:flex;align-items:center"><strong>Menu</strong><button class="icon-btn d-close" id="dclose" aria-label="Close menu" style="font-size:1.3rem">×</button></div>'
 +'<a href="index.html">Home</a><a href="shop.html">Shop</a>'
 +'<div class="d-head">Categories</div><div class="d-sub">'+cats+'</div>'
 +'<div class="d-head">Store</div>'
 +'<a href="wholesale.html">Wholesale / Bulk Orders</a><a href="process.html">Our Process</a><a href="quality.html">Quality &amp; Materials</a><a href="gallery.html">Gallery</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Cart</a>'
 +'<div class="d-head">Help</div>'
 +'<a href="size-guide.html">Size Guide</a><a href="care-guide.html">Jacket Care Guide</a><a href="faq.html">FAQ</a><a href="about.html">About</a><a href="contact.html">Contact</a>'
 +'</aside>';
 document.body.appendChild(drawer);
 var foot=document.getElementById('site-foot');
 if(foot){var payNames=[];if(S().payments.cod.on)payNames.push('Cash on Delivery');if(S().payments.bank.on)payNames.push('Bank Transfer');if(S().payments.whatsappOrder.on)payNames.push('Order via WhatsApp');
 foot.innerHTML='<div class="wrap"><div class="foot-grid">'
 +'<div><div class="fbrand"><img src="assets/logo.jpg" alt="NJ Rework Jacket logo"><div><h3>NJ Rework Jacket</h3><p class="muted" style="color:#CFC4A5">Wholesale supplier of premium quality jackets. Genuine Leather, Durable &amp; Strong, Premium Polyester, Top Quality.</p></div></div>'
 +'<form id="nlform"><label for="nlemail" style="font-weight:700;display:block;margin-bottom:6px">Get catalogue updates</label><div style="display:flex"><input id="nlemail" type="email" required placeholder="Your email" style="flex:1;min-height:44px;border:0;border-radius:3px 0 0 3px;padding:0 11px;font-size:1rem;min-width:0"><button class="btn" type="submit" style="border-radius:0 3px 3px 0">Join</button></div><p class="muted" id="nlmsg" style="color:#CFC4A5;margin-top:6px"></p></form></div>'
 +'<nav aria-label="Shop"><h3>Shop</h3><a href="shop.html">All Jackets</a><br><a href="wholesale.html">Wholesale / Bulk Orders</a><br><a href="wishlist.html">Wishlist</a><br><a href="cart.html">Cart</a></nav>'
 +'<nav aria-label="Categories"><h3>Categories</h3>'+DEFAULT_CATEGORIES.map(function(c){return '<a href="category.html?cat='+c.slug+'">'+esc(c.name)+'</a><br>';}).join('')+'</nav>'
 +'<div><h3>Contact &amp; Help</h3>'
 +'<a href="'+waLink()+'" target="_blank" rel="noopener">WhatsApp:&nbsp;<span data-wa-num>'+esc(S().whatsapp)+'</span></a><br>'
 +(S().email?'<a href="mailto:'+esc(S().email)+'">Email: '+esc(S().email)+'</a><br>':'<span style="display:inline-flex;min-height:44px;align-items:center">Email: to be confirmed</span><br>')
 +'<a href="faq.html">FAQ</a><br><a href="size-guide.html">Size Guide</a><br><a href="care-guide.html">Jacket Care Guide</a><br><a href="contact.html">Contact</a></div>'
 +'</div>'
 +'<p style="margin:16px 0 0;font-size:.92rem;color:#CFC4A5">Payment options at checkout: '+esc(payNames.join(', '))+'. Delivery charges and times are confirmed on order.</p>'
 +'<div class="foot-credit"><span>Crafted by ABIZ Global Services</span><span><a href="privacy.html">Privacy</a> &nbsp; <a href="terms.html">Terms</a> &nbsp; <a href="admin.html">Admin</a></span></div></div>';
 var nl=document.getElementById('nlform');if(nl)nl.addEventListener('submit',function(ev){ev.preventDefault();var em=document.getElementById('nlemail').value.trim();if(em){state.subs.push(em);save();var nlm=document.getElementById('nlmsg');nlm.textContent='Thanks, you are on the list.';nlm.classList.remove('flash');void nlm.offsetWidth;nlm.classList.add('flash');nl.reset();var nb=nl.querySelector('button[type="submit"]');if(nb){nb.disabled=true;nb.textContent='Joined ✓';setTimeout(function(){nb.disabled=false;nb.textContent='Join';},1400);}}});
 }
 var fl=document.createElement('div');
 fl.innerHTML='<a class="wa-float" href="'+waLink('Hello NJ Rework Jacket, I have a wholesale enquiry.')+'" target="_blank" rel="noopener" aria-label="Message on WhatsApp">'+ICON.wa+'</a>'
 +'<button class="to-top" id="totop" aria-label="Back to top">↑</button><div class="toast" id="toast" role="status"></div>';
 document.body.appendChild(fl);
 var tt=document.getElementById('totop');
 window.addEventListener('scroll',function(){tt.classList.toggle('show',window.scrollY>600);head.classList.toggle('scrolled',window.scrollY>8);},{passive:true});
 tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
 var burger=document.getElementById('burger'),dr=document.getElementById('drawer'),sc=document.getElementById('scrim');
 function openD(o){dr.classList.toggle('open',o);sc.classList.toggle('on',o);burger.setAttribute('aria-expanded',o?'true':'false');}
 if(burger){burger.addEventListener('click',function(){openD(true);});document.getElementById('dclose').addEventListener('click',function(){openD(false);});sc.addEventListener('click',function(){openD(false);});dr.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){openD(false);});});}
 var ms=document.getElementById('msearch');if(ms)ms.addEventListener('click',function(){document.getElementById('msearchbar').classList.toggle('open');});
 updateBadges();}
var prevCartCount=-1;
function updateBadges(){var n=cartCount();document.querySelectorAll('[data-badge="cart"]').forEach(function(b){b.textContent=n;b.style.display=n?'flex':'none';if(prevCartCount>=0&&n>prevCartCount){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');}});prevCartCount=n;document.querySelectorAll('[data-badge="wish"]').forEach(function(b){var w=state.wish.length;b.textContent=w;b.style.display=w?'flex':'none';});}
document.addEventListener('click',function(ev){
 var add=ev.target.closest('[data-add]');if(add){if(addToCart(add.getAttribute('data-add'),'M',1))flashAdded(add);return;}
 var ar=ev.target.closest('[data-addrow]');if(ar){var id=ar.getAttribute('data-addrow');var sz=document.querySelector('[data-size="'+id+'"]');var qt=document.querySelector('[data-qty="'+id+'"]');if(addToCart(id,sz?sz.value:'M',qt?qt.value:1))flashAdded(ar);return;}
 var w=ev.target.closest('[data-wish]');if(w){toggleWish(w.getAttribute('data-wish'));return;}
 var card=ev.target.closest('[data-card]');if(card&&!ev.target.closest('a,button,select,input')){window.location.href='product.html?id='+card.getAttribute('data-card');}
});
/* Round 2 entrances: progressive enhancement only. The html.anim class
   is added here, by script, and never under reduced motion, so with JS
   off or motion reduced every element is simply fully visible. With
   motion, tagged blocks start at 85 percent opacity with a 10px rise
   and settle once, the moment they enter the viewport; siblings in a
   grid or list stagger by up to 210ms. */
var motionOK=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(motionOK)document.documentElement.classList.add('anim');
function initReveal(){
 if(!motionOK||!('IntersectionObserver' in window))return;
 var els=document.querySelectorAll('main .section, main .band, main .panel, main .split, main .totals, main .filters, main .empty, .cat-tile, .p-card, .trade-row, .g-item, .faq-item, .cart-row, .badge-item');
 var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08,rootMargin:'0px 0px -4% 0px'});
 els.forEach(function(el){var sib=Array.prototype.indexOf.call(el.parentNode?el.parentNode.children:[],el);el.style.transitionDelay=Math.min(Math.max(sib,0),6)*35+'ms';el.classList.add('rv');io.observe(el);});
}
document.addEventListener('DOMContentLoaded',initReveal);
window.NJD3={state:state,save:save,S:S,products:products,prod:prod,catName:catName,fmt:fmt,esc:esc,waLink:waLink,waNum:waNum,cartCount:cartCount,cartTotal:cartTotal,toast:toast,addToCart:addToCart,flashAdded:flashAdded,cardHTML:cardHTML,rowHTML:rowHTML,gridInto:gridInto,stockHTML:stockHTML,renderChrome:renderChrome,updateBadges:updateBadges};
})();
