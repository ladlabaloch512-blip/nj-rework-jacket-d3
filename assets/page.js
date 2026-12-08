/* Design 3 - per page init */
(function(){
'use strict';
var D=window.NJD3;D.renderChrome();
var page=document.body.getAttribute('data-page');
var qs=new URLSearchParams(location.search);
function $(id){return document.getElementById(id);}
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if(page==='home'){
 /* Slider */
 var slides=DEFAULT_SLIDES,idx=0,timer=null;
 var track=$('slides');
 track.innerHTML=slides.map(function(s,i){return '<div class="slide'+(i===0?' active':'')+'"><img src="'+s.image+'" alt="'+D.esc(s.headline)+'">'
  +'<div class="slide-cap"><div class="wrap"><h2>'+D.esc(s.headline)+'</h2><p>'+D.esc(s.line)+'</p><a class="btn" href="'+s.ctaLink+'">'+D.esc(s.ctaText)+'</a></div></div></div>';}).join('');
 var firstH=track.querySelector('.slide h2');if(firstH){var h1=document.createElement('h1');h1.innerHTML=firstH.innerHTML;firstH.replaceWith(h1);}
 var dots=$('heroDots');
 dots.innerHTML=slides.map(function(s,i){return '<button type="button" data-dot="'+i+'" aria-label="Slide '+(i+1)+': '+D.esc(s.headline)+'" aria-current="'+(i===0)+'"><i></i></button>';}).join('');
 function show(n){idx=(n+slides.length)%slides.length;track.querySelectorAll('.slide').forEach(function(el,i){el.classList.toggle('active',i===idx);});dots.querySelectorAll('button').forEach(function(b,i){b.setAttribute('aria-current',i===idx?'true':'false');});}
 function auto(){if(reduced)return;clearInterval(timer);timer=setInterval(function(){show(idx+1);},5500);}
 $('heroPrev').addEventListener('click',function(){show(idx-1);auto();});
 $('heroNext').addEventListener('click',function(){show(idx+1);auto();});
 dots.addEventListener('click',function(e){var b=e.target.closest('[data-dot]');if(b){show(parseInt(b.getAttribute('data-dot'),10));auto();}});
 auto();
 /* Categories */
 $('catGrid').innerHTML=DEFAULT_CATEGORIES.map(function(c){var n=D.products().filter(function(p){return p.category===c.slug;}).length;
  return '<a class="cat-tile" href="category.html?cat='+c.slug+'"><img src="'+c.image+'" alt="'+D.esc(c.name)+'" loading="lazy"><span class="ct-in" style="display:block"><span class="ct-name">'+D.esc(c.name)+'</span><span class="ct-count" style="display:block">'+n+' styles, sizes S to XXL</span></span></a>';}).join('');
 /* Featured + products: 6 featured (grid ends even at 2-up and 3-up), and
    the Products section shows the next 8 jackets with no SKU repeated
    from Featured (D3-UX-09) */
 var ps=D.products();
 var featured=ps.filter(function(p){return p.isFeatured;}).slice(0,6);
 var shown={};featured.forEach(function(p){shown[p.id]=1;});
 D.gridInto($('featuredGrid'),featured);
 D.gridInto($('allGrid'),ps.filter(function(p){return !shown[p.id];}).slice(0,8));
}

if(page==='shop'||page==='category'){
 var isCat=page==='category';
 var slug=isCat?(qs.get('cat')||'rework-jackets'):null;
 var q=(qs.get('q')||'').toLowerCase();
 var view=(page==='shop'&&window.innerWidth<768)?'grid':'rows';
 if(isCat){var c=null;DEFAULT_CATEGORIES.forEach(function(x){if(x.slug===slug)c=x;});
  if(c){document.title=c.name+' - NJ Rework Jacket';$('catTitle').textContent=c.name;$('catDesc').textContent=c.description;$('catBanner').src=c.banner;$('catBanner').alt=c.name;
   var bc=$('crumbCat');if(bc)bc.textContent=c.name;}}
 var qInput=$('fq');if(qInput&&q)qInput.value=qs.get('q');
 function current(){
  var list=D.products();
  if(slug)list=list.filter(function(p){return p.category===slug;});
  var fc=$('fcat');if(fc&&fc.value)list=list.filter(function(p){return p.category===fc.value;});
  var fm=$('fmat');if(fm&&fm.value)list=list.filter(function(p){return p.material===fm.value;});
  var fs=$('fsize');if(fs&&fs.value)list=list.filter(function(p){return p.sizes.indexOf(fs.value)>=0;});
  var fp=$('fprice');if(fp&&fp.value){var max=parseInt(fp.value,10);list=list.filter(function(p){return p.price<=max;});}
  var qq=(qInput?qInput.value:'').toLowerCase();if(qq)list=list.filter(function(p){return (p.name+' '+p.sku+' '+p.material+' '+D.catName(p.category)).toLowerCase().indexOf(qq)>=0;});
  var so=$('fsort');if(so){if(so.value==='low')list.sort(function(a,b){return a.price-b.price;});if(so.value==='high')list.sort(function(a,b){return b.price-a.price;});if(so.value==='name')list.sort(function(a,b){return a.name.localeCompare(b.name);});}
  return list;}
 var ftog=$('filtersToggle'),fbody=$('filtersBody');
 if(ftog&&fbody){ftog.addEventListener('click',function(){var open=fbody.classList.toggle('open');ftog.setAttribute('aria-expanded',open?'true':'false');});}
 function swapIn(el){if(!el||reduced)return;el.classList.remove('fade-swap');void el.offsetWidth;el.classList.add('fade-swap');}
 function pop(el){if(!el||reduced)return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
 function render(anim){var list=current();var cnt=$('resCount');if(cnt){var ct=list.length+' jackets';if(cnt.textContent!==ct){cnt.textContent=ct;pop(cnt);}}
  var fc=$('fCount');if(fc){var nf=0;['fcat','fmat','fsize','fprice','fsort'].forEach(function(id){var el=$(id);if(el&&el.value)nf++;});var ft=nf?nf+' active':'';if(fc.textContent!==ft)pop(fc);fc.textContent=ft;fc.style.display=nf?'':'none';}
  var rows=$('rowsList'),grid=$('gridList');
  if(view==='rows'){rows.style.display='';grid.style.display='none';rows.innerHTML=list.length?list.map(D.rowHTML).join(''):'<div class="empty"><h3>No jackets found</h3><p class="muted">No jackets match these filters. Clear a filter or browse the full catalogue.</p><a class="btn" href="shop.html">Browse All Jackets</a></div>';if(anim)swapIn(rows);}
  else{grid.style.display='';rows.style.display='none';D.gridInto(grid,list);if(anim)swapIn(grid);}}
 ['fcat','fmat','fsize','fprice','fsort','fq'].forEach(function(id){var el=$(id);if(el)el.addEventListener('input',render);});
 var vt=$('viewToggle');if(vt){vt.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-view')===view?'true':'false');});vt.addEventListener('click',function(e){var b=e.target.closest('[data-view]');if(!b)return;view=b.getAttribute('data-view');vt.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});render(true);});}
 render();
}

if(page==='product'){
 var p=D.prod(qs.get('id')||'rw-01')||D.products()[0];
 document.title=p.name+' - NJ Rework Jacket';
 $('pdImg').src=p.images[0];$('pdImg').alt=p.name;
 $('pdThumbs').innerHTML=p.images.map(function(im,i){return '<button type="button" data-thumb="'+i+'" aria-current="'+(i===0)+'" aria-label="Picture '+(i+1)+' of '+D.esc(p.name)+'"><img src="'+im+'" alt=""></button>';}).join('');
 $('pdThumbs').addEventListener('click',function(e){var b=e.target.closest('[data-thumb]');if(!b)return;var i=parseInt(b.getAttribute('data-thumb'),10);var img=$('pdImg');
  if(reduced){img.src=p.images[i];}else{img.classList.add('fading');setTimeout(function(){img.src=p.images[i];img.classList.remove('fading');},150);}
  $('pdThumbs').querySelectorAll('button').forEach(function(x,j){x.setAttribute('aria-current',j===i?'true':'false');});});
 $('pdCat').textContent=D.catName(p.category);$('pdCat').href='category.html?cat='+p.category;
 $('pdName').textContent=p.name;$('pdSku').textContent=p.sku;var cr=$('pdNameCrumb');if(cr)cr.textContent=p.name;
 $('pdPrice').textContent=D.fmt(p.price);$('pdStock').innerHTML=D.stockHTML(p);
 $('pdDesc').textContent=p.description;
 $('pdWish').addEventListener('click',function(){D.toggleWish(p.id);});
 var size=p.sizes[1]||'M';
 $('pdSizes').innerHTML=p.sizes.map(function(s){return '<button type="button" data-psize="'+s+'" aria-pressed="'+(s===size)+'">'+s+'</button>';}).join('');
 $('pdSizes').addEventListener('click',function(e){var b=e.target.closest('[data-psize]');if(!b)return;size=b.getAttribute('data-psize');$('pdSizes').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});});
 $('specBody').innerHTML=[['SKU',p.sku],['Category',D.catName(p.category)],['Material',p.material],['Colour',p.color],['Sizes',p.sizes.join(', ')],['Stock status',p.stock],['Price',D.fmt(p.price)+' (starting catalogue price, editable by the store)']].map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td class="num">'+D.esc(r[1])+'</td></tr>';}).join('');
 var addBtn=$('pdAdd');
 if(p.stock==='Out of Stock'){addBtn.disabled=true;addBtn.textContent='Out of Stock';}
 addBtn.addEventListener('click',function(){if(D.addToCart(p.id,size,$('pdQty').value))D.flashAdded(addBtn);});
 $('pdWa').href=D.waLink('Hello NJ Rework Jacket, I want to enquire about '+p.name+' ('+p.sku+'), '+D.fmt(p.price)+'.');
 $('pdShare').href='https://wa.me/?text='+encodeURIComponent(p.name+' - '+D.fmt(p.price)+' - '+location.href);
 D.gridInto($('relGrid'),D.products().filter(function(x){return x.category===p.category&&x.id!==p.id;}));
}

if(page==='wishlist'){
 var list=D.products().filter(function(p){return D.state.wish.indexOf(p.id)>=0;});
 if(!list.length)$('wishWrap').innerHTML='<div class="empty"><h2>Your wishlist is empty</h2><p class="muted">Tap the heart on any jacket to save it here for later.</p><a class="btn" href="shop.html">Browse Jackets</a></div>';
 else D.gridInto($('wishGrid'),list);
}

if(page==='cart'){
 function renderCart(){
  var wrap=$('cartWrap');
  if(!D.state.cart.length){wrap.innerHTML='<div class="empty"><h2>Your cart is empty</h2><p class="muted">Add jackets from the catalogue and they will appear here with sizes and quantities.</p><a class="btn" href="shop.html">Browse Jackets</a></div>';$('cartSide').style.display='none';return;}
  wrap.innerHTML=D.state.cart.map(function(it,i){var p=D.prod(it.id);if(!p)return '';
   return '<div class="cart-row"><a href="product.html?id='+p.id+'"><img src="'+p.images[0]+'" alt="'+D.esc(p.name)+'"></a><div>'
   +'<a href="product.html?id='+p.id+'" style="font-weight:700;color:#141414;text-decoration:none">'+D.esc(p.name)+'</a>'
   +'<div class="muted num" style="font-size:.88rem">'+D.esc(p.sku)+' | Size '+D.esc(it.size)+' | '+D.fmt(p.price)+' each</div>'
   +'<div class="cart-line"><label for="cq-'+i+'">Qty</label><input type="number" id="cq-'+i+'" data-cqty="'+i+'" value="'+it.qty+'" min="1" max="999">'
   +'<strong class="num">'+D.fmt(p.price*it.qty)+'</strong>'
   +'<button class="tlink" type="button" data-crem="'+i+'">Remove</button></div></div></div>';}).join('');
  $('ctSub').textContent=D.fmt(D.cartTotal());$('ctGrand').textContent=D.fmt(D.cartTotal());}
 $('cartWrap').addEventListener('input',function(e){var el=e.target.closest('[data-cqty]');if(!el)return;var i=parseInt(el.getAttribute('data-cqty'),10);D.state.cart[i].qty=Math.max(1,parseInt(el.value,10)||1);D.save();D.updateBadges();renderCart();
  var rows=$('cartWrap').querySelectorAll('.cart-row');if(rows[i]){var st=rows[i].querySelector('.cart-line strong');if(st)st.classList.add('flash');}var g=$('ctGrand');if(g){g.classList.remove('flash');void g.offsetWidth;g.classList.add('flash');}});
 $('cartWrap').addEventListener('click',function(e){var b=e.target.closest('[data-crem]');if(!b)return;var i=parseInt(b.getAttribute('data-crem'),10);var row=b.closest('.cart-row');
  function done(){D.state.cart.splice(i,1);D.save();D.updateBadges();renderCart();}
  if(row&&!reduced){row.classList.add('removing');setTimeout(done,250);}else done();});
 renderCart();
}

if(page==='checkout'){
 var pay=D.S().payments;
 if(!D.state.cart.length)$('coEmpty').style.display='';
 else $('coFormWrap').style.display='';
 $('coItems').innerHTML=D.state.cart.map(function(it){var p=D.prod(it.id);return p?'<div class="t-row" style="display:flex;justify-content:space-between;padding:5px 0"><span>'+D.esc(p.name)+' ('+D.esc(it.size)+') × '+it.qty+'</span><strong class="num">'+D.fmt(p.price*it.qty)+'</strong></div>':'';}).join('');
 $('coTotal').textContent=D.fmt(D.cartTotal());
 var opts='';
 if(pay.cod.on)opts+='<div class="pay-opt"><input type="radio" name="pay" id="pay-cod" value="Cash on Delivery" checked><div><label class="po-name" for="pay-cod">Cash on Delivery</label><div class="muted">'+D.esc(pay.cod.note||'')+'</div></div></div>';
 if(pay.bank.on)opts+='<div class="pay-opt"><input type="radio" name="pay" id="pay-bank" value="Bank Transfer"'+(pay.cod.on?'':' checked')+'><div style="flex:1"><label class="po-name" for="pay-bank">Bank Transfer</label><div class="muted">Transfer to the account below, then upload your receipt.</div>'
  +'<div class="bank-box" id="bankBox"><div class="bank-in">'
  +'<div class="bank-row"><span>Bank:</span><strong>'+D.esc(D.S().bankName)+'</strong></div>'
  +'<div class="bank-row"><span>Account title:</span><strong>'+D.esc(D.S().accountTitle)+'</strong></div>'
  +'<div class="bank-row"><span>Account number:</span><strong class="num" id="accNum">'+D.esc(D.S().accountNumber)+'</strong><button class="copy-btn" type="button" id="copyAcc">Copy</button><span class="muted" id="copyMsg"></span></div>'
  +'<div class="bank-row"><span>IBAN:</span><strong class="num">'+D.esc(D.S().iban)+'</strong></div>'
  +'<div class="fld" style="margin-top:10px"><label for="receipt">Upload payment receipt</label><input type="file" id="receipt" accept="image/*,.pdf" style="min-height:44px"><span class="muted receipt-name" id="receiptName" style="display:block;margin-top:6px"></span></div>'
  +'</div></div></div></div>';
 if(pay.whatsappOrder.on)opts+='<div class="pay-opt"><input type="radio" name="pay" id="pay-wa" value="Order via WhatsApp"'+((pay.cod.on||pay.bank.on)?'':' checked')+'><div><label class="po-name" for="pay-wa">Order via WhatsApp</label><div class="muted">We open WhatsApp with your full order written out. The order is also recorded here.</div></div></div>';
 $('payOpts').innerHTML=opts||'<p class="muted">No payment option is switched on. Please contact us on WhatsApp.</p>';
 var bankInit=true;
 function syncBank(){var b=$('pay-bank');var box=$('bankBox');if(box)box.classList.toggle('open',!!(b&&b.checked));
  document.querySelectorAll('.pay-opt').forEach(function(o){var r=o.querySelector('input[name="pay"]');o.classList.toggle('sel',!!(r&&r.checked));});
  if(!bankInit&&!reduced){var ct=$('coTotal');if(ct){ct.classList.remove('flash');void ct.offsetWidth;ct.classList.add('flash');}}bankInit=false;}
 $('payOpts').addEventListener('change',syncBank);syncBank();
 var rc0=$('receipt');if(rc0)rc0.addEventListener('change',function(){var nm=$('receiptName');if(!nm)return;nm.textContent=(rc0.files&&rc0.files[0])?('Receipt selected: '+rc0.files[0].name):'';nm.classList.remove('flash');void nm.offsetWidth;if(nm.textContent)nm.classList.add('flash');});
 var cp=$('copyAcc');if(cp)cp.addEventListener('click',function(){var num=D.S().accountNumber;function done(){var m=$('copyMsg');m.textContent='Copied.';m.classList.remove('flash');void m.offsetWidth;m.classList.add('flash');}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(num).then(done,done);else done();});
 $('coForm').addEventListener('submit',function(e){e.preventDefault();
  var pbtn=e.target.querySelector('button[type="submit"]');if(pbtn){pbtn.disabled=true;pbtn.textContent='Placing order…';}
  var sel=document.querySelector('input[name="pay"]:checked');if(!sel){D.toast('Choose a payment option.');if(pbtn){pbtn.disabled=false;pbtn.textContent='Place Order';}return;}
  var method=sel.value;
  var order={id:'NJ-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+Math.floor(1000+Math.random()*9000),
   name:$('coName').value.trim(),phone:$('coPhone').value.trim(),city:$('coCity').value.trim(),address:$('coAddr').value.trim(),note:$('coNote').value.trim(),
   items:D.state.cart.map(function(it){var p=D.prod(it.id);return{sku:p?p.sku:it.id,name:p?p.name:it.id,size:it.size,qty:it.qty,price:p?p.price:0};}),
   total:D.cartTotal(),method:method,status:'New',date:new Date().toISOString()};
  var rc=$('receipt');if(rc&&rc.files&&rc.files[0])order.receipt=rc.files[0].name;
  D.state.orders.push(order);D.state.lastOrder=order;D.state.cart=[];D.save();D.updateBadges();
  if(method==='Order via WhatsApp'){var lines=order.items.map(function(i){return i.name+' ('+i.sku+'), size '+i.size+', qty '+i.qty+', '+D.fmt(i.price*i.qty);}).join('\n');
   window.open(D.waLink('New order '+order.id+'\nName: '+order.name+'\nCity: '+order.city+'\n'+lines+'\nTotal: '+D.fmt(order.total)),'_blank');}
  location.href='confirmation.html';});
}

if(page==='confirmation'){
 var o=D.state.lastOrder;
 if(!o)$('cfNone').style.display='';
 else{$('cfWrap').style.display='';$('cfId').textContent=o.id;$('cfMethod').textContent=o.method;$('cfTotal').textContent=D.fmt(o.total);
  $('cfItems').innerHTML=o.items.map(function(i){return '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>'+D.esc(i.name)+' ('+D.esc(i.size)+') × '+i.qty+'</span><strong class="num">'+D.fmt(i.price*i.qty)+'</strong></div>';}).join('');
  if(o.receipt)$('cfReceipt').textContent='Receipt uploaded: '+o.receipt;
  $('cfWa').href=D.waLink('Hello NJ Rework Jacket, my order number is '+o.id+'.');}
}

if(page==='contact'){
 $('ctWa').href=D.waLink('Hello NJ Rework Jacket, I have a wholesale enquiry.');
 var em=$('ctEmail');if(D.S().email){em.innerHTML='<a href="mailto:'+D.esc(D.S().email)+'">'+D.esc(D.S().email)+'</a>';}
 $('ctNum').textContent=D.S().whatsapp;
 $('ctForm').addEventListener('submit',function(e){e.preventDefault();var form=e.target;var btn=form.querySelector('button[type="submit"]');if(btn&&btn.disabled)return;if(btn){btn.disabled=true;btn.textContent='Sending…';}
  setTimeout(function(){D.state.msgs.push({name:$('ctName').value,email:$('ctMail').value,msg:$('ctMsg').value,date:new Date().toISOString()});D.save();var dn=$('ctDone');dn.style.display='';if(!reduced)dn.classList.add('fade-in');form.reset();if(btn){btn.disabled=false;btn.textContent='Send Message';}window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});},reduced?0:350);});
}

if(page==='faq'){
 document.querySelectorAll('.faq-item button').forEach(function(b){b.addEventListener('click',function(){var it=b.parentElement;var open=it.classList.contains('open');document.querySelectorAll('.faq-item').forEach(function(x){x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false');});if(!open){it.classList.add('open');b.setAttribute('aria-expanded','true');}});});
}

if(page==='gallery'){
 var cat='';function renderG(anim){var list=DEFAULT_GALLERY.filter(function(g){return !cat||g.category===cat;});
  $('gGrid').innerHTML=list.map(function(g){var href=g.product?('product.html?id='+g.product):('category.html?cat='+g.category);
   return '<a class="g-item" href="'+href+'"><img src="'+g.image+'" alt="'+D.esc(g.caption)+'" loading="lazy"><span class="g-cap" style="display:block">'+D.esc(g.caption)+'</span></a>';}).join('');
  if(anim&&!reduced){var gg=$('gGrid');gg.classList.remove('fade-swap');void gg.offsetWidth;gg.classList.add('fade-swap');}}
 $('gFilters').addEventListener('click',function(e){var b=e.target.closest('[data-gcat]');if(!b)return;cat=b.getAttribute('data-gcat');$('gFilters').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});renderG(true);});
 renderG();
}

if(page==='admin'){
 var s=D.S();
 function set(id,v){var el=$(id);if(el)el.value=v==null?'':v;}
 set('aWhatsapp',s.whatsapp);set('aEmail',s.email);set('aAnnounce',s.announcement);set('aAnnounceShort',s.announcementShort||'Premium Quality Jackets. Wholesale Supplier.');set('aBankName',s.bankName);set('aAccTitle',s.accountTitle);set('aAccNum',s.accountNumber);set('aIban',s.iban);set('aCodNote',s.payments.cod.note);
 $('aPayCod').checked=!!s.payments.cod.on;$('aPayBank').checked=!!s.payments.bank.on;$('aPayWa').checked=!!s.payments.whatsappOrder.on;
 $('aProdBody').innerHTML=D.products().map(function(p){return '<tr><td class="num">'+D.esc(p.sku)+'</td><td>'+D.esc(p.name)+'</td><td data-label="Price (PKR)"><input type="number" min="0" data-aprice="'+p.id+'" value="'+p.price+'" style="min-height:44px;width:110px;border:1px solid #B9B09A;border-radius:3px;padding:0 8px;font-size:1rem"></td>'
  +'<td data-label="Stock"><select data-astock="'+p.id+'" style="min-height:44px;border:1px solid #B9B09A;border-radius:3px;font-size:1rem"><option'+(p.stock==='In Stock'?' selected':'')+'>In Stock</option><option'+(p.stock==='Low Stock'?' selected':'')+'>Low Stock</option><option'+(p.stock==='Out of Stock'?' selected':'')+'>Out of Stock</option></select></td></tr>';}).join('');
 function renderOrders(){var ao=$('aOrders');if(!reduced){ao.classList.remove('swap');void ao.offsetWidth;ao.classList.add('swap');}$('aOrders').innerHTML=D.state.orders.length?('<div class="table-scroll"><table class="spec"><thead><tr><th>Order</th><th>Customer</th><th>Method</th><th>Total</th><th>Receipt</th><th>Status</th></tr></thead><tbody>'
  +D.state.orders.map(function(o,i){return '<tr><td class="num">'+o.id+'</td><td>'+D.esc(o.name)+'<br><span class="muted">'+D.esc(o.city)+'</span></td><td>'+D.esc(o.method)+'</td><td class="num">'+D.fmt(o.total)+'</td><td>'+(o.receipt?D.esc(o.receipt):'None')+'</td><td><select data-ostatus="'+i+'" style="min-height:44px;border:1px solid #B9B09A;border-radius:3px;font-size:1rem">'+['New','Confirmed','Delivered','Cancelled'].map(function(st){return '<option'+(o.status===st?' selected':'')+'>'+st+'</option>';}).join('')+'</select></td></tr>';}).join('')
  +'</tbody></table></div>'):'<p class="muted">No orders yet. Orders placed on the store appear here.</p>';}
 renderOrders();
 $('aOrders').addEventListener('change',function(e){var el=e.target.closest('[data-ostatus]');if(!el)return;D.state.orders[parseInt(el.getAttribute('data-ostatus'),10)].status=el.value;D.save();D.toast('Order status saved.');if(!reduced){var tr=el.closest('tr');if(tr){tr.classList.remove('flash');void tr.offsetWidth;tr.classList.add('flash');}}});
 $('aSave').addEventListener('click',function(){
  var sbtn=$('aSave');if(sbtn.disabled)return;sbtn.disabled=true;var sbtnOld=sbtn.textContent;sbtn.textContent='Saving…';
  setTimeout(function(){
  s.whatsapp=$('aWhatsapp').value.trim()||s.whatsapp;s.email=$('aEmail').value.trim();s.announcement=$('aAnnounce').value.trim()||s.announcement;var asEl=$('aAnnounceShort');if(asEl)s.announcementShort=asEl.value.trim()||s.announcementShort;
  s.bankName=$('aBankName').value;s.accountTitle=$('aAccTitle').value;s.accountNumber=$('aAccNum').value;s.iban=$('aIban').value;s.payments.cod.note=$('aCodNote').value;
  s.payments.cod.on=$('aPayCod').checked;s.payments.bank.on=$('aPayBank').checked;s.payments.whatsappOrder.on=$('aPayWa').checked;
  document.querySelectorAll('[data-aprice]').forEach(function(inp){var id=inp.getAttribute('data-aprice');var st=document.querySelector('[data-astock="'+id+'"]');var base=null;DEFAULT_PRODUCTS.forEach(function(p){if(p.id===id)base=p;});
   var e=D.state.edits[id]||{};var v=parseInt(inp.value,10);if(!isNaN(v)&&v!==base.price)e.price=v;else delete e.price;
   if(st&&st.value!==base.stock)e.stock=st.value;else delete e.stock;D.state.edits[id]=e;});
  D.save();D.toast('Settings saved. The storefront now uses them.');sbtn.disabled=false;sbtn.textContent=sbtnOld;window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});},reduced?0:350);});
 $('aReset').addEventListener('click',function(){if(confirm('Reset all Design 3 demo data, settings, cart and orders on this browser?')){localStorage.removeItem('njReworkD3v1');location.reload();}});
 $('aCounts').textContent='Orders: '+D.state.orders.length+' | Messages: '+D.state.msgs.length+' | Newsletter signups: '+D.state.subs.length;
}
})();
