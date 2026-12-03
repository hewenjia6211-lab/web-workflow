(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui,cart}=app;
  const RFQ='supply-desk-rfq.v3';
  const filt=[['all','全部订单'],['payment','待付款'],['shipping','待发货'],['receiving','待收货'],['review','待评价'],['after','退款/售后']];
  const receiving=new Set(['运输中','待收货']);
  const after=new Set(['售后处理中','退款申请中','已退款','已退货']);
  const payments=new Set(['待付款','待支付']);
  const ratings=[['quality','货品质量'],['speed','发货速度'],['service','服务态度']];
  const cents=val=>Math.round(Number(val)*100);
  const money=val=>ui.money(Number(val||0)/100);
  const now=()=>new Date().toISOString();
  const time=val=>new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(val));
  const encode=val=>ui.esc(val);
  const H=(a,b)=>'<div class="section-heading"><div><h1 id="view-title">'+a+'</h1><p>'+b+'</p></div></div>';
  const btn=(label,act,key,id='')=>'<button type="button" class="button '+(id?'orange':'')+'" data-buyer-act="'+act+'" data-key="'+encode(key||'')+'">'+label+'</button>';
  let listing='all';
  let orderView=null;
  function record(key,fallback){
    try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}
  }
  function updateOrder(id,check,mutate){
    return cart.update(state=>{
      const order=state.orders.find(o=>o.id===id);
      if(!order||!check(order)){app.notify('订单已变动，刷新后请重试。');return false;}
      mutate(order,state);return true;
    });
  }
  function ensureHistory(){
    const state=cart.getState();
    if(state.historyInitialized)return;
    cart.update(next=>{
      if(!next.orders.length){
        const date=Date.now()-5*86400000;
        [data.goods[0],data.goods[6]].forEach((p,i)=>{
          if(!p)return;
          const qty=p.moq,unit=cents(p.prices[0].price);
          const id='DEMO-HISTORY-'+(i+1);
          const createdAt=new Date(date+i*86400000).toISOString();
          const shippedAt=new Date(date+(i+1)*86400000).toISOString();
          next.orders.push({id,createdAt,status:i?'已完成':'运输中',sample:true,payment:'alipay',paymentLabel:'支付宝担保交易',address:{...next.addresses[0]},subtotalCents:qty*unit,freightCents:800,amountCents:qty*unit+800,
            logistics:{carrier:i?'德邦物流':'顺丰快运',waybill:'DEMO000000'+(i+1),shippedAt},
            ...(i?{receivedAt:new Date(date+3*86400000).toISOString()}:{}),
            items:[{productId:p.id,productName:p.name,factoryId:p.factoryId,factoryName:p.factoryName,skuId:p.skus[0].id,skuName:p.skus[0].name,mode:'bulk',quantity:qty,unitPriceCents:unit,totalCents:qty*unit}]});
        });
      }
      next.historyInitialized=true;
      return true;
    });
  }
  function applicable(order,key){
    if(key==='all')return true;
    if(key==='payment')return payments.has(order.status);
    if(key==='shipping')return order.status==='待工厂发货'||order.status==='待发货';
    if(key==='receiving')return receiving.has(order.status);
    if(key==='review')return order.status==='已完成'&&!order.review;
    return after.has(order.status)||Boolean(order.after);
  }
  function rows(order){
    return '<ul class="p2-order-items">'+order.items.map(item=>'<li><a class="text-button" href="#product/'+encode(item.productId)+'">'+encode(item.productName)+'</a> · '+encode(item.skuName)+' × '+item.quantity+' · '+money(item.totalCents)+'</li>').join('')+'</ul>';
  }
  function stars(value){return '★'.repeat(Math.max(0,Math.min(5,Number(value)||0)));}
  function card(o){
    let actions='';
    if(applicable(o,'payment'))actions=btn('模拟付款','pay',o.id,true);
    if(applicable(o,'shipping'))actions=btn('提醒发货','remind',o.id)+btn('申请退款','refund',o.id);
    if(receiving.has(o.status))actions=btn('查看物流','tracking',o.id)+btn('确认收货','receive',o.id,true);
    if(o.status==='已完成'){
      if(!o.review)actions+=btn('评价供应商','review',o.id,true);
      actions+=btn('申请退货/假一赔四','after',o.id);
    }
    actions+='<button class="button" type="button" data-p4-invoice="'+encode(o.id)+'">预览增值税专用发票</button>';
    const first=o.items[0];
    if(first)actions+='<button class="button" type="button" data-contact-factory="'+encode(first.factoryId)+'" data-contact-product="'+encode(first.productId)+'">联系供应商</button>';
    const review=o.review?'<p class="p3-comment"><b>已评价</b> '+ratings.map(([key,label])=>label+' '+stars(o.review[key])).join(' · ')+'<br>'+encode(o.review.text)+'</p>':'';
    const service=o.after?'<p class="p3-comment"><b>售后申请</b> '+encode(o.after.reason)+' · '+encode(o.after.text)+'</p>':'';
    return '<article class="panel pad p3-order" data-order-card="'+encode(o.id)+'"><div class="row"><strong class="tnum">'+encode(o.id)+'</strong><span class="tag accent">'+encode(o.status)+'</span></div><p class="small muted">'+time(o.createdAt)+' · '+encode(o.paymentLabel||'支付宝担保交易')+(o.sample?' · 历史演示订单':'')+'</p>'+rows(o)+'<div class="row p3-order-actions"><b class="price">'+money(o.amountCents)+'</b><div class="actions">'+actions+'</div></div>'+review+service+'</article>';
  }
  function displayOrders(out){
    orderView=out;
    const all=cart.getState().orders;
    const found=all.filter(o=>applicable(o,listing));
    out.innerHTML=H('已买到货品','本地采购、物流和售后记录。')+'<div class="actions p3-tabstrip" role="group" aria-label="订单筛选">'+filt.map(([key,label])=>'<button class="button" type="button" data-buyer-filter="'+key+'" aria-pressed="'+(listing===key)+'">'+label+' '+all.filter(o=>applicable(o,key)).length+'</button>').join('')+'</div>'+
      (found.length?'<div class="p2-stack">'+found.map(card).join('')+'</div>':'<div class="panel empty">这个状态下暂时没有订单。</div>');
  }
  function refreshOrders(){
    if(location.hash==='#orders'&&orderView)displayOrders(orderView);
  }
  function dialogForm(title,action,orderId,fields,submit){
    app.openDialog(title,'<form class="p2-stack" data-buyer-form="'+action+'" data-order="'+encode(orderId)+'">'+fields+'<button class="button orange" type="submit">'+submit+'</button></form>');
  }
  function tracking(o){
    const l=o.logistics;
    if(!l){app.notify('暂时没有物流记录。');return;}
    const history=[[o.createdAt,'采购订单已提交'],[l.shippedAt,'工厂已交接 · '+l.carrier],[l.shippedAt,'货件运输中 · 初始扫描（模拟）']];
    if(o.receivedAt)history.push([o.receivedAt,'买家确认收货']);
    app.openDialog('物流轨迹 · 本机演示','<p><b>'+encode(l.carrier)+'</b> · 运单号 <strong class="tnum">'+encode(l.waybill)+'</strong></p><ol class="p3-timeline">'+history.reverse().map(([date,label])=>'<li><time>'+time(date)+'</time><span>'+encode(label)+'</span></li>').join('')+'</ol>','<button class="button soft" type="button" data-p4-waybill="'+encode(o.id)+'">查看电子面单</button>');
  }
  function nextDue(stamp){
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',timeZone:'Asia/Singapore'}).formatToParts(new Date(stamp)).map(p=>[p.type,p.value]));
    const shifted=new Date(Date.UTC(Number(parts.year),Number(parts.month),8));
    return shifted.toISOString().slice(0,10);
  }
  function action(o,kind){
    if(kind==='tracking'){tracking(o);return;}
    if(kind==='remind'&&applicable(o,'shipping')){
      if(updateOrder(o.id,x=>applicable(x,'shipping'),x=>{x.remindedAt=now();}))app.notify('发货提醒已记入本机订单。');
      return;
    }
    if(kind==='pay'&&applicable(o,'payment')){
      dialogForm('确认模拟担保付款','pay',o.id,'<p>支付金额 '+money(o.amountCents)+'。此操作仅更新本地订单状态。</p>','确认付款');
      return;
    }
    if(kind==='receive'&&receiving.has(o.status)){
      dialogForm('确认收货与担保结算','receive',o.id,'<p>确认后订单视为完成。'+(o.payment==='credit'?'诚e赊货款将计入下月 8 日待还账单。':'演示担保资金将标记为已结算给工厂。')+'</p><p class="card-note">本地流程演示，不发生真实打款或扣款。</p>','确认收货');
      return;
    }
    if(kind==='review'&&applicable(o,'review')){
      const fields=ratings.map(([key,label])=>'<fieldset class="p3-stars"><legend>'+label+'</legend>'+[1,2,3,4,5].map(n=>'<label><input type="radio" aria-label="'+label+' '+n+' 星" name="'+key+'" value="'+n+'" required><span>'+n+' ★</span></label>').join('')+'</fieldset>').join('');
      dialogForm('评价供应商','review',o.id,fields+'<label class="p2-field">文字晒单<textarea name="text" rows="3" maxlength="500" required></textarea></label>','提交评价');return;
    }
    if(kind==='refund'&&applicable(o,'shipping')||kind==='after'&&o.status==='已完成'){
      const options=kind==='refund'?['未发货退款']:['7天无理由退货','质量问题退换','假一赔四先行赔付'];
      dialogForm(kind==='refund'?'申请未发货退款':'申请退货或赔付','after',o.id,'<label class="p2-field">申请类型<select name="reason">'+options.map(x=>'<option>'+x+'</option>').join('')+'</select></label><label class="p2-field">情况说明<textarea name="text" rows="3" maxlength="500" required></textarea></label>','提交售后');
    }
  }
  function favorites(){
    const saved=record('supply-desk-favorites.v2',{goods:[],shops:[]})||{};
    const products=(saved.goods||[]).flatMap(id=>data.goods.filter(p=>p.id===id));
    const shops=(saved.shops||[]).flatMap(id=>data.factories.filter(f=>f.id===id));
    return '<div class="p3-two"><section class="panel pad"><h2>收藏的货品</h2>'+
      (products.length?'<ul class="p2-order-items">'+products.map(p=>'<li><a class="text-button" href="#product/'+p.id+'">'+encode(p.name)+'</a></li>').join('')+'</ul>':'<p class="muted">商品详情页收藏后会显示在这里。</p>')+'</section><section class="panel pad"><h2>收藏的工厂</h2>'+
      (shops.length?'<ul class="p2-order-items">'+shops.map(f=>'<li><button type="button" class="text-button" data-p2-shop="'+f.id+'">'+encode(f.name)+'</button></li>').join('')+'</ul>':'<p class="muted">在商品详情页收藏供应商旺铺。</p>')+'</section></div>';
  }
  function creditPanel(){
    const state=cart.getState();
    const bills=(state.bills||[]).filter(b=>b.status==='待还款');
    return '<section class="panel pad p2-stack"><h2>诚e赊金融账单 <span class="tag">演示</span></h2><dl class="p3-kpis"><div><dt>总额度</dt><dd>¥50,000</dd></div><div><dt>已用额度</dt><dd>'+money(5000000-state.credit)+'</dd></div><div><dt>剩余额度</dt><dd>'+money(state.credit)+'</dd></div></dl>'+
      (bills.length?'<ul class="p2-order-items">'+bills.map(b=>'<li>'+encode(b.orderId)+' · '+money(b.amountCents)+' · '+encode(b.due)+' 待还款</li>').join('')+'</ul>':'<p class="small muted">当前暂无已确认收货的待还账单。诚e赊订单收货后，记入下月 8 日账单。</p>')+'</section>';
  }
  function buyer(out,context){
    if(context.state.role==='seller'&&app.seller){app.seller.render(out,context);return;}
    const p=app.settings?.snapshot().profile||{};
    out.innerHTML=H('我的阿里 · 买家采购中心','订单、企业授信、收藏和询采记录集中管理。')+
      '<section class="panel pad p3-identity"><div><p class="small muted">企业买家名片</p><h2>'+encode(p.company||'企业采购账户')+'</h2><p>联系人 '+encode(p.contact||context.state.account?.name||'待设置')+(p.phone?' · '+encode(p.phone):'')+'</p></div><div class="actions"><a class="button orange" href="#orders">已买到货品</a><a class="button" href="#rfq">发布全网询价单</a><button class="button" type="button" data-open-settings>系统设置</button></div></section>'+
      creditPanel()+favorites();
  }
  function rfq(out){
    const records=record(RFQ,[]);
    out.innerHTML=H('全网询价 · RFQ','发布采购需求，按本地工厂档案生成比价参考。')+
      '<form class="panel pad p2-stack" id="p3-rfq-form"><div class="p3-two"><label class="p2-field">采购物品名<input name="name" maxlength="80" required></label><label class="p2-field">目标单价（元）<input name="price" type="number" min="0.01" max="100000" step="0.01" required></label><label class="p2-field">采购数量<input name="quantity" type="number" min="1" max="10000000" step="1" required></label><label class="p2-field">定制要求<textarea name="notes" rows="2" maxlength="300"></textarea></label></div><p class="card-note">记录保存在本机，无实际询价广播。</p><button class="button orange" type="submit">发布询价单</button></form>'+
      '<section class="panel pad section"><h2>我的询价记录</h2>'+(records.length?records.map(r=>'<article class="p3-rfq-row row"><div><strong>'+encode(r.name)+'</strong><p class="small muted">'+encode(r.id)+' · '+ui.num(r.quantity)+' 件 · 目标 '+money(r.priceCents)+' / 件</p><p class="small">'+encode(r.notes)+'</p></div>'+btn('AI 智能匹配 3 家工厂报价','compare',r.id,true)+'</article>').join(''):'<p class="muted">还没有询价记录。</p>')+'</section>';
  }
  function compare(r){
    const query=String(r.name).normalize('NFKC').toLowerCase();
    const candidates=data.factories.map(factory=>{
      const offers=data.goods.filter(p=>p.factoryId===factory.id);
      const matching=offers.filter(p=>p.name.toLowerCase().includes(query)||p.keywords.some(k=>k.length>1&&query.includes(k.toLowerCase())));
      const p=matching[0]||offers[0];
      const ratio=p?Math.max(.4,Math.min(2,cart.price(p,'bulk',r.quantity).unit/r.priceCents)):.99;
      const fit=matching.length?1:0;
      const quote=fit?cart.price(p,'bulk',r.quantity).unit:Math.round(r.priceCents*(.95+ratio*.11+(factory.employees%5)*.015));
      const moq=fit?p.moq:Math.max(5,Math.ceil(r.quantity/(5+factory.years%11)));
      const lead=4+factory.years%8;
      const audit=80+factory.years%17;
      const score=(fit?30:0)+(moq<=r.quantity?20:0)+20*Math.min(1,r.priceCents/quote)+audit*.25-lead;
      return {factory,fit,quote,moq,lead,audit,score};
    }).sort((a,b)=>b.score-a.score);
    const regions=new Set();
    const selected=candidates.filter(x=>{if(regions.has(x.factory.region))return false;regions.add(x.factory.region);return true;}).slice(0,3);
    const rows=selected.map((o,i)=>'<tr '+(i===0?'class="p3-best"':'')+'><th scope="row">'+encode(o.factory.name)+(i===0?' <span class="tag accent">综合最优工厂</span>':'')+'<br><small>'+encode(o.factory.region)+' · '+(o.fit?'目录品类匹配':'生产范围待确认')+'</small></th><td>'+money(o.quote)+'</td><td>'+ui.num(o.moq)+'</td><td>'+o.lead+' 天</td><td>'+o.audit+' / 100</td></tr>').join('');
    app.openDialog('AI 比价 · 3 家不同产地工厂','<p><b>'+encode(r.name)+'</b> · '+ui.num(r.quantity)+' 件</p><div class="p2-sku-wrap"><table class="tier-table"><thead><tr><th>候选工厂</th><th>单件报价</th><th>最小起订</th><th>预计交期</th><th>验厂评分</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="card-note">报价、评分、交期均由本地规则估算，尚未向工厂询价。</p>');
  }
  document.addEventListener('click',event=>{
    const node=event.target.closest('[data-buyer-filter],[data-buyer-act]');
    if(!node)return;
    if(node.dataset.buyerFilter){listing=node.dataset.buyerFilter;refreshOrders();document.querySelector('[data-buyer-filter="'+listing+'"]')?.focus();return;}
    const kind=node.dataset.buyerAct,id=node.dataset.key;
    if(kind==='compare'){const r=record(RFQ,[]).find(item=>item.id===id);if(r)app.phase4.busy(node,()=>{if(!node.isConnected)return;compare(r);app.notify('比价样例已生成');});return;}
    const o=cart.getState().orders.find(o=>o.id===id);
    if(o)action(o,kind);
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id==='p3-rfq-form'){
      event.preventDefault();
      const f=new FormData(form);
      const name=String(f.get('name')).trim(),priceCents=cents(f.get('price')),quantity=Number(f.get('quantity'));
      if(!name||priceCents<1||!Number.isInteger(quantity)||quantity<1)return;
      const req={id:'RFQ-'+app.newId(),name,priceCents,quantity,notes:String(f.get('notes')||'').trim(),createdAt:now()};
      try{localStorage.setItem(RFQ,JSON.stringify([req,...record(RFQ,[])]));}catch{app.notify('询价单无法保存，请检查浏览器本地存储。');return;}
      rfq(document.getElementById('app-view'));app.notify('询价单已发布到本机列表。');return;
    }
    const kind=form.dataset.buyerForm;
    if(!kind)return;
    event.preventDefault();
    const id=form.dataset.order,fields=new FormData(form);
    let ok=false;
    if(kind==='pay')ok=updateOrder(id,x=>applicable(x,'payment'),x=>{x.status='待工厂发货';x.payment='alipay';x.paymentLabel='支付宝担保交易';x.paidAt=now();});
    if(kind==='receive')ok=updateOrder(id,x=>receiving.has(x.status),(x,state)=>{
      x.status='已完成';x.receivedAt=now();x.settlement=x.payment==='credit'?'计入诚e赊账单':'担保交易已结算（模拟）';
      if(x.payment==='credit'){const bills=state.bills||(state.bills=[]);if(!bills.some(b=>b.orderId===x.id))bills.push({orderId:x.id,amountCents:x.amountCents,due:nextDue(x.receivedAt),status:'待还款'});}
    });
    if(kind==='review'){
      const text=String(fields.get('text')).trim();
      const values=Object.fromEntries(ratings.map(([key])=>[key,Number(fields.get(key))]));
      if(!text||!Object.values(values).every(v=>Number.isInteger(v)&&v>=1&&v<=5))return;
      ok=updateOrder(id,x=>applicable(x,'review'),x=>{x.review={...values,text,createdAt:now()};});
    }
    if(kind==='after'){
      const reason=String(fields.get('reason')),text=String(fields.get('text')).trim();
      const valid=['未发货退款','7天无理由退货','质量问题退换','假一赔四先行赔付'];
      if(!valid.includes(reason)||!text)return;
      ok=updateOrder(id,x=>!x.after&&(reason==='未发货退款'?applicable(x,'shipping'):x.status==='已完成'),x=>{x.after={reason,text,createdAt:now(),previousStatus:x.status};x.status='售后处理中';});
    }
    if(ok){document.getElementById('app-dialog').close();refreshOrders();app.notify('订单状态已更新。');}
  });
  ensureHistory();
  app.buyer={orders:displayOrders,account:buyer,refreshOrders};
  app.registerChannel('orders',displayOrders);
  app.registerChannel('account',buyer);
  app.registerChannel('rfq',rfq);
})();
