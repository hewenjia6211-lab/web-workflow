(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui}=app;
  const products=Object.fromEntries(data.goods.map(p=>[p.id,p]));
  const KEY='supply-desk-commerce.v2';
  const CNY=n=>ui.money(n/100);
  const cents=n=>Math.round(n*100);
  const choices=[
    ['alipay','支付宝担保交易','先付款至担保账户，确认收货后再打款给工厂。'],
    ['credit','诚e赊 · 先采后付','演示规则：确认收货后次月 8 号还款，利息 ¥0。'],
    ['bank','企业网银对公转账','保存企业汇款回执，以便工厂核对。演示不会发起汇款。']
  ];
  const stock=(p,index)=>Math.max(p.prices.at(-1).min,1200+(Number(p.id.slice(1))*43+index*137)%3800);
  const findSku=(p,id)=>p.skus.find(s=>s.id===id);
  const lineId=(product,sku,mode)=>[product,sku,mode].join(':');
  const seeds=[
    {id:'warehouse',label:'默认企业仓',person:'供链采购部',phone:'13800000000',detail:'浙江义乌市 · 浙中企业仓 A 区（演示地址）'},
    {id:'branch',label:'华南分仓',person:'华南仓收货组',phone:'13900000000',detail:'广东佛山市 · 华南企业仓 B 区（演示地址）'}
  ];
  function seedCart(){
    return ['G001','G007'].flatMap(id=>{
      const p=products[id];
      if(!p)return [];
      return [{product:id,sku:p.skus[0].id,mode:'bulk',qty:p.moq,selected:true}];
    });
  }
  function load(){
    try{
      const stored=JSON.parse(localStorage.getItem(KEY)||'null');
      if(stored?.version===2&&Array.isArray(stored.cart)&&Array.isArray(stored.orders)&&Array.isArray(stored.addresses)&&Number.isFinite(stored.credit))return stored;
    }catch{}
    return {version:2,cart:seedCart(),orders:[],addresses:seeds.map(a=>({...a})),credit:5000000};
  }
  let state=load();
  let checkout=null;
  const agreementDuration=24*60*60*1000;
  function offerPrice(product){
    const floor=cents(product.prices.at(-1).price);
    return Math.max(1,Math.min(floor-1,Math.round(floor*0.95)));
  }
  function agreementFor(productId,skuId){
    const value=state.agreements?.[lineId(productId,skuId,'bulk')];
    return value?.expiresAt>Date.now()?value:null;
  }
  function acceptAgreement(productId,skuId,unitCents,expiresAt=Date.now()+agreementDuration){
    const product=products[productId];
    if(!product||!findSku(product,skuId)||unitCents!==offerPrice(product)||unitCents>=cents(product.prices.at(-1).price))return false;
    if(expiresAt<=Date.now())return false;
    const max=stock(product,product.skus.findIndex(sku=>sku.id===skuId));
    if(max<product.moq){app.notify('该规格库存不足以达到起订量。');return false;}
    const agreement={unitCents,expiresAt};
    const key=lineId(productId,skuId,'bulk');
    if(!update(next=>{
      const line=next.cart.find(item=>lineId(item.product,item.sku,item.mode)===key);
      if(line){line.qty=Math.max(line.qty,product.moq);line.selected=true;}
      else next.cart.push({product:productId,sku:skuId,mode:'bulk',qty:product.moq,selected:true});
      next.agreements={...next.agreements,[key]:agreement};
    }))return false;
    if(location.hash==='#purchase')showCart(document.getElementById('app-view'));
    return agreement;
  }
  function lineQuote(line,quote){
    const deal=line.mode==='bulk'?agreementFor(line.product,line.sku):null;
    const agreement=deal?.unitCents<quote.unit?deal:null;
    return {unit:agreement?.unitCents??quote.unit,agreement};
  }
  function defaultAddress(){return state.addresses.find(a=>a.id===state.defaultAddressId)||state.addresses[0];}
  function update(fn){const next=structuredClone(state);return fn(next)!==false&&commit(next);}
  function reindex(){Object.keys(products).forEach(id=>delete products[id]);data.goods.forEach(p=>{products[p.id]=p;});}
  try{
    const legacy=JSON.parse(localStorage.getItem('supply-desk-phase1.v1')||'{}');
    if(!state.legacyImported){
      (Array.isArray(legacy.saved)?legacy.saved:[]).forEach(id=>{
        const p=products[id];
        if(p&&!state.cart.some(line=>line.product===id))state.cart.push({product:id,sku:p.skus[0].id,mode:'bulk',qty:p.moq,selected:true});
      });
      state.legacyImported=true;
    }
  }catch{}
  function commit(next){
    try{localStorage.setItem(KEY,JSON.stringify(next));}
    catch{app.notify('浏览器无法保存采购记录，请允许本地存储后重试。');return false;}
    state=next;
    refreshBadge();
    return true;
  }
  function refreshBadge(){
    const count=state.cart.reduce((sum,line)=>sum+line.qty,0);
    document.querySelectorAll('[data-cart-count]').forEach(el=>{el.textContent=count;el.hidden=!count;});
    const credit=document.querySelector('#buyer-panel .credit-box b');
    if(credit)credit.textContent=CNY(state.credit);
    const homeCount=document.querySelector('#buyer-panel .buyer-status>div:last-child b');
    if(homeCount)homeCount.textContent=String(count);
    app.commerceCredit=state.credit;
  }
  function price(product,mode,quantity){
    if(mode==='drop')return {tier:0,unit:cents(product.prices[0].price),valid:product.drop&&quantity>0,next:0};
    const tier=product.prices.findLastIndex(t=>quantity>=t.min);
    return {tier,unit:cents(product.prices[Math.max(tier,0)].price),valid:tier>=0,next:product.prices[tier+1]?.min-quantity||0};
  }
  function group(lines){
    const depots=new Map();
    for(const line of lines){
      const p=products[line.product];
      if(!p||!findSku(p,line.sku))continue;
      if(!depots.has(p.factoryId))depots.set(p.factoryId,{factory:data.factoryById[p.factoryId],products:new Map()});
      const depot=depots.get(p.factoryId);
      const key=p.id+':'+line.mode;
      if(!depot.products.has(key))depot.products.set(key,{product:p,mode:line.mode,lines:[],qty:0});
      const item=depot.products.get(key);
      item.lines.push(line);item.qty+=line.qty;
    }
    return [...depots.values()].map(depot=>({...depot,products:[...depot.products.values()].map(entry=>({...entry,quote:price(entry.product,entry.mode,entry.qty)}))}));
  }
  function calculate(lines){
    const groups=group(lines);
    const items=groups.flatMap(depot=>depot.products);
    const pricedLines=items.flatMap(({product,mode,lines,quote})=>lines.map(line=>({product,mode,line,...lineQuote(line,quote)})));
    const subtotal=pricedLines.reduce((n,{line,unit})=>n+line.qty*unit,0);
    const freight=groups.reduce((n,depot)=>n+(depot.products.some(item=>item.mode==='bulk')?800:0),0);
    return {groups,items,pricedLines,subtotal,freight,total:subtotal+freight,valid:items.length>0&&items.every(item=>item.quote.valid),credit:items.every(item=>item.product.credit)};
  }
  function selected(){return state.cart.filter(line=>line.selected);}
  const H=(text,description)=>'<div class="section-heading"><div><h1 id="view-title">'+text+'</h1><p>'+description+'</p></div></div>';
  function tierNotice(product,mode,lines,previousQty){
    if(mode==='drop')return {text:'一件代发 · 包邮',saved:0};
    const qty=lines.reduce((sum,line)=>sum+line.qty,0);
    const quote=price(product,mode,qty);
    if(!quote.valid)return {text:'还差 '+quote.next+' '+product.unit+'起批',saved:0};
    const previous=previousQty==null?null:price(product,mode,previousQty);
    const effective=lines.map(line=>({line,...lineQuote(line,quote)}));
    const saved=previous?.valid&&quote.tier>previous.tier
      ?effective.reduce((sum,{line,unit})=>sum+(lineQuote(line,previous).unit-unit)*line.qty,0)
      :0;
    const hasAgreement=effective.some(line=>line.agreement);
    const next=product.prices.slice(quote.tier+1).find(tier=>effective.some(({unit})=>cents(tier.price)<unit));
    const hint=next?'再加购 '+(next.min-qty)+' '+product.unit+' 可享阶梯单价 '+CNY(cents(next.price))
      :hasAgreement?'当前数量下已享最低适用单价':'已达最低阶梯价';
    const caption=hasAgreement?(effective.every(line=>line.agreement)?'全部规格已享协议价':'部分规格已享协议价')
      :'阶梯价 '+CNY(quote.unit)+' / '+product.unit;
    const text=saved?'已触发 '+product.prices[quote.tier].min+product.unit+' 阶梯价，立省 '+CNY(saved):caption;
    return {text:text+' · '+hint,saved};
  }
  function detailQuote(product,mode,quantities,previousQty){
    const lines=Object.entries(quantities).filter(([,qty])=>qty>0)
      .map(([sku,qty])=>({product:product.id,sku,qty,mode}));
    const qty=lines.reduce((sum,line)=>sum+line.qty,0);
    const quote=price(product,mode,qty);
    const priced=lines.map(line=>({line,...lineQuote(line,quote)}));
    const units=[...new Set(priced.map(line=>line.unit))].sort((a,b)=>a-b);
    return {quote,qty,units,subtotal:priced.reduce((sum,{line,unit})=>sum+line.qty*unit,0),
      notice:tierNotice(product,mode,lines,previousQty)};
  }
  function lineAmount(line,quote,measure){
    const {unit,agreement}=lineQuote(line,quote);
    return CNY(line.qty*unit)+(agreement?' · 协议价 '+CNY(unit)+' / '+measure:'');
  }
  function showCart(out){
    const summary=calculate(selected());
    const groups=group(state.cart);
    const selectedIds=new Set(selected().map(l=>lineId(l.product,l.sku,l.mode)));
    const shopCards=groups.map(({factory,products:items})=>{
      const checked=items.every(item=>item.lines.every(line=>line.selected));
      const lines=items.map(item=>{
        const {product:p,mode,lines}=item;
        const effective=summary.items.find(entry=>entry.product.id===p.id&&entry.mode===mode)||item;
        const remaining=tierNotice(p,mode,effective.lines).text;
        return '<div class="p2-cart-product"><div class="row"><a href="#product/'+p.id+'"><strong>'+ui.esc(p.name)+'</strong></a><span class="tag accent" role="status" data-cart-tier="'+p.id+':'+mode+'">'+ui.esc(remaining)+'</span></div>'+lines.map(line=>{
          const id=lineId(p.id,line.sku,line.mode);
          return '<div class="p2-cart-row"><label><input type="checkbox" data-cart-line="'+id+'" '+(selectedIds.has(id)?'checked':'')+'> '+ui.esc(findSku(p,line.sku).name)+'</label><span class="muted small">'+(mode==='drop'?'一件代发':'批发拿货')+'</span><div class="p4-cart-stepper"><button class="button" type="button" data-cart-step="-1" aria-label="减少采购数量">−</button><label class="p2-qty"><span class="sr">数量 '+ui.esc(findSku(p,line.sku).name)+'</span><input type="number" min="1" max="'+stock(p,p.skus.findIndex(s=>s.id===line.sku))+'" value="'+line.qty+'" data-cart-qty="'+id+'"></label><button class="button" type="button" data-cart-step="1" aria-label="增加采购数量">+</button></div><b class="price" data-cart-line-price="'+id+'">'+ui.esc(lineAmount(line,effective.quote,p.unit))+'</b><button class="text-button" data-cart-remove="'+id+'" type="button">删除</button></div>';
        }).join('')+'</div>';
      }).join('');
      return '<article class="panel p2-shop"><h2><label><input type="checkbox" data-cart-shop="'+factory.id+'" '+(checked?'checked':'')+'> '+ui.esc(factory.name)+'</label></h2>'+lines+'</article>';
    }).join('');
    out.innerHTML=H('进货单','按工厂分组，可选整店或部分规格结算。阶梯数量按同款同模式计算。')+
      (groups.length?'<div class="p2-stack">'+shopCards+'</div><div class="panel p2-checkbar"><label><input type="checkbox" id="p2-all" '+(selected().length===state.cart.length?'checked':'')+'> 全选</label><div class="actions"><span data-cart-summary>货款 '+CNY(summary.subtotal)+' · 运费 '+CNY(summary.freight)+'</span><b class="price" data-cart-sum>'+CNY(summary.total)+'</b><button type="button" class="button orange" data-cart-checkout '+(!summary.valid?'disabled':'')+'>去结算</button></div></div>'+
      ('<p class="form-error" data-cart-error role="status" '+(selected().length&&!summary.valid?'':'hidden')+'>有选中的商品未达到批发起批量，请增加数量或取消勾选。</p>'):
      '<div class="panel empty"><h2>进货单为空</h2><p>浏览货源并选择规格后可加入进货单。</p><a class="button orange" href="#home">去选货</a></div>');
    const all=out.querySelector('#p2-all');
    if(all)all.indeterminate=selected().length>0&&selected().length<state.cart.length;
    groups.forEach(({factory,products:items})=>{
      const checkbox=out.querySelector('[data-cart-shop="'+factory.id+'"]');
      const lines=items.flatMap(item=>item.lines);
      if(checkbox)checkbox.indeterminate=lines.some(line=>line.selected)&&lines.some(line=>!line.selected);
    });
  }
  function add(product,mode,quantities){
    const incoming=product.skus.flatMap(sku=>{
      const qty=Number(quantities[sku.id]||0);
      return qty>0?[{product:product.id,sku:sku.id,mode,qty,selected:true}]:[];
    });
    const combined=state.cart.map(line=>({...line}));
    for(const line of incoming){
      const skuIndex=product.skus.findIndex(s=>s.id===line.sku);
      const prior=combined.find(row=>lineId(row.product,row.sku,row.mode)===lineId(line.product,line.sku,line.mode));
      if(!Number.isInteger(line.qty)||line.qty+(prior?.qty||0)>stock(product,skuIndex)){app.notify('所选数量超过可用库存。');return false;}
      if(prior){prior.qty+=line.qty;prior.selected=true;}
      else combined.push(line);
    }
    if(!calculate(incoming).valid)return false;
    if(!commit({...state,cart:combined}))return false;
    app.notify('已加入进货单');
    return true;
  }
  function immediate(product,mode,quantities){
    const lines=product.skus.flatMap(sku=>quantities[sku.id]>0?[{product:product.id,sku:sku.id,mode,qty:quantities[sku.id]}]:[]);
    if(calculate(lines).valid)openCheckout(lines,false);
  }
  function openCheckout(lines=selected(),fromCart=true){
    const summary=calculate(lines);
    if(!summary.valid){app.notify('请先选择符合起批量的规格。');return;}
    checkout={lines:lines.map(line=>({...line})),fromCart,address:defaultAddress()?.id||'',method:'alipay'};
    renderCheckout();
  }
  function invoicePreview(){
    const invoice=app.settings?.snapshot().invoice;
    if(!invoice?.company)return '<p class="card-note">没有保存开票信息。</p>';
    return '<div class="panel pad"><b>'+ui.esc(invoice.type)+'</b><p class="small">'+ui.esc(invoice.company)+' · 税号 '+ui.esc(invoice.taxId)+'</p><p class="small muted">开户行 '+ui.esc(invoice.bank)+'</p></div>';
  }
  const unitPrices=info=>info.pricedLines.map(item=>item.unit).join(',');
  function renderCheckout(){
    const info=calculate(checkout.lines);
    checkout.unitPrices=unitPrices(info);
    const agreements=info.pricedLines.filter(item=>item.agreement).map(({product,line,unit})=>
      '<li>'+ui.esc(product.name+' · '+findSku(product,line.sku).name)+'：'+CNY(unit)+' / '+ui.esc(product.unit)+' × '+line.qty+'</li>');
    const dealPreview=agreements.length?'<div class="panel pad"><b>本单协议价</b><ul class="p2-order-items">'+agreements.join('')+'</ul></div>':'';
    const methods=choices.map(([key,label,detail])=>{
      const lock=key==='credit'&&(!info.credit||info.total>state.credit);
      return '<label class="p2-pay"><input type="radio" name="method" value="'+key+'" '+(checkout.method===key?'checked':'')+' '+(lock?'disabled':'')+'><span><b>'+label+'</b><small>'+detail+(key==='credit'?' 当前可用 '+CNY(state.credit)+(lock?' · 本单不满足赊购条件':''):'')+'</small></span></label>';
    }).join('');
    app.openDialog('B2B 收银台','<form id="p2-checkout" class="p2-stack"><p class="card-note">本地交易演示。所有付款选项均不发起真实扣款。</p>'+invoicePreview()+'<label class="p2-field">收货地址<select name="address">'+state.addresses.map(a=>'<option value="'+ui.esc(a.id)+'" '+(checkout.address===a.id?'selected':'')+'>'+ui.esc(a.label+' · '+a.person+' · '+a.detail)+'</option>').join('')+'</select></label><button class="button" data-cart-address type="button">临时新增地址</button><fieldset class="p2-payments"><legend>付款方式</legend>'+methods+'</fieldset>'+dealPreview+'<div class="p2-check-total"><span>货款 '+CNY(info.subtotal)+' · 运费 '+CNY(info.freight)+'</span><b class="price">'+CNY(info.total)+'</b></div><p class="form-error" role="alert" hidden></p><button class="button orange" type="submit">确认提交订单</button></form>');
  }
  function addressForm(){
    app.openDialog('临时新增收货地址','<form id="p2-address" class="p2-stack"><label class="p2-field">收货人<input name="person" required maxlength="30"></label><label class="p2-field">联系电话<input name="phone" required type="tel" inputmode="tel" maxlength="20"></label><label class="p2-field">企业仓详细地址<input name="detail" required maxlength="150"></label><p class="form-error" role="alert" hidden></p><div class="actions"><button class="button orange" type="submit">保存地址</button><button class="button" data-cart-back type="button">返回结算</button></div></form>');
  }
  function error(form,text){
    const message=form.querySelector('[role=alert]');
    message.hidden=false;message.textContent=text;
  }
  function submitOrder(form,draft,formData){
    const method=formData.get('method');
    const address=state.addresses.find(a=>a.id===formData.get('address'));
    const info=calculate(draft.lines);
    if(!address||!choices.some(([key])=>key===method)||!info.valid)return error(form,'请检查收货地址、商品和付款方式。');
    if(unitPrices(info)!==draft.unitPrices){
      draft.address=address.id;
      draft.method=method;
      renderCheckout();
      error(document.getElementById('p2-checkout'),'协议价已变化，请核对新的货款后再提交。');
      return;
    }
    if(method==='credit'&&(!info.credit||info.total>state.credit))return error(form,'本单不满足诚e赊条件，请改选付款方式。');
    if(draft.fromCart&&draft.lines.some(a=>!state.cart.some(b=>lineId(a.product,a.sku,a.mode)===lineId(b.product,b.sku,b.mode)&&a.qty===b.qty&&b.selected)))return error(form,'进货单已变动，请重新结算。');
    const now=new Date();
    const recent=app.newId();
    const order={id:'SC-'+now.toISOString().slice(0,10).replace(/-/g,'')+'-'+recent,createdAt:now.toISOString(),status:'待工厂发货',payment:method,paymentLabel:choices.find(([key])=>key===method)[1],address:{...address},invoice:app.settings?.snapshot().invoice?.company?{...app.settings.snapshot().invoice}:null,amountCents:info.total,subtotalCents:info.subtotal,freightCents:info.freight,items:info.pricedLines.map(({product,mode,line,unit})=>({productId:product.id,productName:product.name,factoryId:product.factoryId,factoryName:product.factoryName,skuId:line.sku,skuName:findSku(product,line.sku).name,mode,quantity:line.qty,unitPriceCents:unit,totalCents:line.qty*unit}))};
    const paidIds=new Set(draft.fromCart?draft.lines.map(line=>lineId(line.product,line.sku,line.mode)):[]);
    const next={...state,credit:state.credit-(method==='credit'?info.total:0),orders:[order,...state.orders],cart:state.cart.filter(line=>!paidIds.has(lineId(line.product,line.sku,line.mode)))};
    if(!commit(next))return error(form,'本地保存失败，订单未提交。');
    checkout=null;
    if(location.hash==='#purchase')showCart(document.getElementById('app-view'));
    app.openDialog('订单提交成功','<p>订单号 <strong class="tnum">'+order.id+'</strong></p><p><span class="tag accent">待工厂发货</span> 实付 '+CNY(order.amountCents)+'</p><p class="card-note">订单已记入本地订单库。</p><a class="button orange" data-cart-order-link href="#orders">查看订单中心</a>');
  }
  function submitWithFeedback(form){
    if(!checkout||form.getAttribute('aria-busy')==='true')return;
    const draft=checkout;
    const values=new FormData(form);
    const button=form.querySelector('button[type="submit"]');
    const label=button.textContent;
    form.setAttribute('aria-busy','true');
    button.textContent='正在提交…';
    app.phase4.busy(button,()=>{
      try{
        if(form.isConnected&&form.closest('dialog')?.open&&checkout===draft)submitOrder(form,draft,values);
      }finally{
        button.textContent=label;
        form.removeAttribute('aria-busy');
      }
    });
  }
  function orders(out){
    out.innerHTML=H('订单中心','查看本地已生成订单。发货、履约和售后将在 Phase 3 继续接入。')+
      (state.orders.length?'<div class="p2-stack">'+state.orders.map(order=>'<article class="panel pad"><div class="row"><strong class="tnum">'+ui.esc(order.id)+'</strong><span class="tag accent">'+ui.esc(order.status)+'</span></div><p class="small muted">'+ui.esc(order.paymentLabel)+' · '+ui.esc(order.address.label)+'</p><ul class="p2-order-items">'+order.items.map(item=>'<li>'+ui.esc(item.productName+' · '+item.skuName)+' × '+item.quantity+' · '+CNY(item.totalCents)+'</li>').join('')+'</ul><b class="price">'+CNY(order.amountCents)+'</b></article>').join('')+'</div>':'<div class="panel empty">暂无本地订单。</div>');
  }
  function cartQuantityPreview(control) {
    const current=state.cart.find(line=>lineId(line.product,line.sku,line.mode)===control.dataset.cartQty);
    const qty=Number(control.value);
    if(!current||!Number.isInteger(qty)||qty<1||qty>Number(control.max)||qty===current.qty)return;
    const siblings=state.cart.filter(line=>line.product===current.product&&line.mode===current.mode);
    const counted=siblings.some(line=>line.selected)?siblings.filter(line=>line.selected):siblings;
    const keyChanged=current.product+':'+current.mode;
    const previousQty=counted.reduce((total,line)=>total+line.qty,0);
    const next=state.cart.map(line=>line===current?{...line,qty}:line);
    if(!commit({...state,cart:next}))return;
    const summary=calculate(selected());
    group(state.cart).flatMap(depot=>depot.products).forEach(item=>{
      const {product,mode,lines}=item;
      const effective=summary.items.find(entry=>entry.product.id===product.id&&entry.mode===mode)||item;
      const key=product.id+':'+mode;
      if(key===keyChanged){
        const badge=document.querySelector('[data-cart-tier="'+key+'"]');
        const notice=tierNotice(product,mode,effective.lines,previousQty);
        badge.textContent=notice.text;
        badge.classList.toggle('p4-tier-hit',notice.saved>0);
      }
      lines.forEach(line=>{
        const id=lineId(line.product,line.sku,line.mode);
        document.querySelector('[data-cart-line-price="'+id+'"]').textContent=lineAmount(line,effective.quote,product.unit);
      });
    });
    document.querySelector('[data-cart-summary]').textContent='货款 '+CNY(summary.subtotal)+' · 运费 '+CNY(summary.freight);
    document.querySelector('[data-cart-sum]').textContent=CNY(summary.total);
    document.querySelector('[data-cart-checkout]').disabled=!summary.valid;
    document.querySelector('[data-cart-error]').hidden=!selected().length||summary.valid;
  }
  document.addEventListener('input',event=>{
    if(event.target.matches('[data-cart-qty]'))cartQuantityPreview(event.target);
  });
  document.addEventListener('change',event=>{
    const target=event.target;
    if(checkout&&target.closest('#p2-checkout')){
      if(target.name==='address')checkout.address=target.value;
      if(target.name==='method')checkout.method=target.value;
    }
    if(target.matches('[data-cart-qty]')){
      target.value=Math.max(1,Math.min(Number(target.max),Math.floor(Number(target.value)||1)));
      cartQuantityPreview(target);
      return;
    }
    if(!target.matches('#p2-all,[data-cart-line],[data-cart-shop]'))return;
    const next=state.cart.map(line=>({...line}));
    for(const line of next){
      const key=lineId(line.product,line.sku,line.mode);
      if(target.id==='p2-all'||target.dataset.cartLine===key||target.dataset.cartShop===products[line.product].factoryId)line.selected=target.checked;
    }
    if(commit({...state,cart:next})){
      showCart(document.getElementById('app-view'));
      const attribute=target.hasAttribute('data-cart-shop')?'data-cart-shop':target.hasAttribute('data-cart-line')?'data-cart-line':'';
      const focus=attribute?document.querySelector('['+attribute+'="'+target.getAttribute(attribute)+'"]'):document.getElementById('p2-all');
      focus?.focus({preventScroll:true});
    }
  });
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-cart-checkout],[data-cart-address],[data-cart-back],[data-cart-remove],[data-cart-order-link],[data-cart-step]');
    if(!target)return;
    if(target.hasAttribute('data-cart-step')){
      const control=target.parentElement.querySelector('[data-cart-qty]');
      control.value=Math.max(1,Math.min(Number(control.max),Number(control.value)+Number(target.dataset.cartStep)));
      cartQuantityPreview(control);
    }
    else if(target.hasAttribute('data-cart-checkout'))openCheckout();
    else if(target.hasAttribute('data-cart-address'))addressForm();
    else if(target.hasAttribute('data-cart-back'))renderCheckout();
    else if(target.hasAttribute('data-cart-order-link'))document.getElementById('app-dialog').close();
    else if(commit({...state,cart:state.cart.filter(line=>lineId(line.product,line.sku,line.mode)!==target.dataset.cartRemove)}))showCart(document.getElementById('app-view'));
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id!=='p2-checkout'&&form.id!=='p2-address')return;
    event.preventDefault();
    if(form.id==='p2-checkout'){submitWithFeedback(form);return;}
    if(!checkout)return;
    const values=new FormData(form);
    const person=String(values.get('person')).trim(),phone=String(values.get('phone')).trim(),detail=String(values.get('detail')).trim();
    if(!person||phone.replace(/\D/g,'').length<7||detail.length<5)return error(form,'请填写收货人、有效联系电话和详细地址。');
    const address={id:app.newId(),label:'临时企业仓',person,phone,detail};
    if(!commit({...state,addresses:[...state.addresses,address]}))return error(form,'地址无法保存。');
    checkout.address=address.id;renderCheckout();
  });
  window.addEventListener('storage',event=>{
    if(event.key!==KEY)return;
    state=load();
    refreshBadge();
    if(location.hash==='#purchase')showCart(document.getElementById('app-view'));
    if(location.hash==='#orders'){if(app.buyer)app.buyer.refreshOrders();else orders(document.getElementById('app-view'));}
    app.seller?.refresh();
  });
  app.cart={price,detailQuote,offerPrice,agreementFor,acceptAgreement,stock,add,immediate,refreshBadge,orders,calculate,defaultAddress,update,reindex,getState:()=>state};
  app.registerChannel('purchase',showCart);
  app.registerChannel('orders',orders);
  refreshBadge();
})();
