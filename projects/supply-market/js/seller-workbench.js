(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui,cart}=app;
  const PRODS='supply-desk-seller-goods.v3';
  const SHOP='supply-desk-seller-services.v3';
  const carriers=['顺丰快运','德邦物流','中通快运'];
  const tabs=[['summary','经营概况'],['sold','已卖出货品'],['publish','发布新商品'],['shop','旺铺与买家保障']];
  const badges=[['return','7天包退'],['dispatch','48小时发货'],['bond','实力商家保证金']];
  let section='summary',out,context;
  const esc=ui.esc;
  const money=n=>ui.money(Number(n||0)/100);
  function load(key,fallback){
    try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}
  }
  function save(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true;}
    catch{app.notify('本地存储写入失败，请检查浏览器设置。');return false;}
  }
  function syncGoods(){
    const records=load(PRODS,[]);
    const base=data.goods.filter(p=>!p.sellerAdded);
    const entries=Array.isArray(records)?records.filter(p=>p?.sellerAdded&&data.factoryById[p.factoryId]&&Array.isArray(p.prices)&&Array.isArray(p.skus)):[];
    data.goods.splice(0,data.goods.length,...base,...entries);
    cart.reindex();
  }
  syncGoods();
  function services(factoryId){
    const defaults={return:true,dispatch:true,bond:false};
    return {...defaults,...load(SHOP,{})[factoryId]};
  }
  function stats(){
    const orders=cart.getState().orders;
    const waiting=orders.filter(canShip).length;
    const value=orders.filter(o=>!['待付款','待支付','已取消','已退款'].includes(o.status)).reduce((n,o)=>n+Number(o.amountCents),0);
    const paid=orders.filter(o=>o.status==='已完成');
    const buyers=new Map();
    paid.forEach(o=>{
      const key=String(o.address?.person||'')+'|'+String(o.address?.phone||'');
      buyers.set(key,(buyers.get(key)||0)+1);
    });
    const repeat=buyers.size?Math.round(100*[...buyers.values()].filter(n=>n>1).length/buyers.size)+'%':'暂无';
    return [['当前在售',ui.num(data.goods.length)+' 款'],['待发货',ui.num(waiting)+' 笔'],['累计交易额',money(value)],['已收货买家复购率',repeat]];
  }
  function canShip(order){return ['待工厂发货','待发货'].includes(order.status);}
  function buildSummary(){
    return '<h2>经营概况</h2><dl class="p3-kpis">'+stats().map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl><p class="card-note">统计来自本机订单与商品。累计交易额含演示历史订单，扣除已取消或已退款订单。</p><button class="button orange" type="button" data-seller-tab="sold">处理待发货订单</button>';
  }
  function orderCard(o){
    const shops=[...new Set(o.items.map(i=>i.factoryName).filter(Boolean))];
    const logistics=o.logistics?'<p class="small muted">'+esc(o.logistics.carrier)+' · '+esc(o.logistics.waybill)+'</p>':'';
    return '<article class="panel pad"><div class="row"><strong>'+esc(o.id)+'</strong><span class="tag accent">'+esc(o.status)+'</span></div><p class="small muted">'+esc(shops.join(' · '))+'</p><ul class="p2-order-items">'+o.items.map(i=>'<li>'+esc(i.productName)+' · '+esc(i.skuName)+' × '+i.quantity+'</li>').join('')+'</ul>'+logistics+'<div class="row"><span class="price">'+money(o.amountCents)+'</span><div class="actions">'+(o.logistics?'<button class="button" type="button" data-p4-waybill="'+esc(o.id)+'">查看电子面单</button>':'')+(canShip(o)?'<button class="button orange" type="button" data-seller-ship="'+esc(o.id)+'">发货管理</button>':'')+'</div></div></article>';
  }
  function sold(){
    const orders=cart.getState().orders;
    return '<h2>已卖出货品</h2><p class="small muted">与买家订单中心共用同一订单库。发货后买家可查询承运商和运单号。</p>'+
      (orders.length?'<div class="p2-stack">'+orders.map(orderCard).join('')+'</div>':'<div class="panel empty">暂无订单。买家提交采购订单后会同步到此处。</div>');
  }
  function options(rows){
    return rows.map(([value,text])=>'<option value="'+esc(value)+'">'+esc(text)+'</option>').join('');
  }
  function factoryOptions(){return options(data.factories.map(f=>[f.id,f.name]));}
  function publishView(){
    const tier=(i,quantity,price)=>'<fieldset class="p3-tier-form"><legend>第 '+i+' 档报价</legend><label class="p2-field">阶梯起批量<input name="q'+i+'" type="number" min="1" max="10000000" step="1" value="'+quantity+'" required></label><label class="p2-field">单价（元）<input name="p'+i+'" type="number" min=".01" max="100000" step=".01" value="'+price+'" required></label></fieldset>';
    return '<h2>发布新商品</h2><form class="panel pad p2-stack" id="p3-publish"><div class="p3-two"><label class="p2-field">商品标题<input name="title" maxlength="80" required></label><label class="p2-field">英文标题（选填）<input name="nameEn" maxlength="100"></label><label class="p2-field">商品类目<select name="category">'+options(data.categories.map(row=>[row.id,row.name]))+'</select></label><label class="p2-field">供应工厂<select name="factory">'+factoryOptions()+'</select></label><label class="p2-field">商品产地<input name="origin" maxlength="24" required placeholder="例如，浙江义乌"></label><label class="p2-field">计价单位<input name="unit" maxlength="6" value="件" required></label></div>'+
      '<div class="p3-tier-editor">'+tier(1,10,18.5)+tier(2,50,14.8)+tier(3,100,11.2)+'</div><label class="p2-field">SKU 规格（用逗号分隔）<input name="sku" maxlength="120" value="标准款,加厚款" required></label><div class="actions"><label class="check"><input type="checkbox" name="drop"> 支持一件代发</label><label class="check"><input type="checkbox" name="credit"> 支持诚e赊</label></div><p class="form-error" role="alert" hidden></p><button type="submit" class="button orange">立即发布上架</button></form>';
  }
  let shopId=data.factories[0]?.id;
  function shop(){
    const f=data.factoryById[shopId];
    const active=services(shopId);
    return '<h2>旺铺装修与买家保障</h2><section class="panel pad p2-stack"><label class="p2-field">选择店铺<select id="p3-shop-select">'+data.factories.map(x=>'<option value="'+x.id+'" '+(x.id===shopId?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label><h3>买家侧徽章预览 · '+esc(f?.name)+'</h3><div class="actions">'+ui.tags(badges.filter(([key])=>active[key]).map(([,label])=>[label,true]))+'</div>'+badges.map(([key,label])=>'<label class="p3-switch"><span>'+label+'</span><input type="checkbox" role="switch" data-seller-service="'+key+'" '+(active[key]?'checked':'')+'></label>').join('')+'</section>';
  }
  function render(root,ctx){
    out=root;context=ctx;
    const f=ctx.state.account?.name||'源头工厂演示账户';
    const payload={summary:buildSummary,sold,publish:publishView,shop}[section]();
    root.innerHTML='<div class="p3-seller"><aside class="p3-seller-nav"><p class="small">卖家运营</p><h1>卖家工作台</h1><p class="small">'+esc(f)+'</p><div class="p2-stack" aria-label="卖家功能">'+tabs.map(([key,label])=>'<button class="button" data-seller-tab="'+key+'" aria-current="'+(section===key?'page':'false')+'" type="button">'+label+'</button>').join('')+'</div></aside><main class="p3-seller-panel p2-stack">'+payload+'</main></div>';
  }
  function refresh(){if(out&&context&&app.role()==='seller'&&location.hash==='#account')render(out,context);}
  function error(form,text){
    const node=form.querySelector('[role=alert]');
    node.hidden=false;node.textContent=text;
  }
  function submitProduct(form){
    const fields=new FormData(form);
    const name=String(fields.get('title')).trim(),origin=String(fields.get('origin')).trim(),unit=String(fields.get('unit')).trim();
    const category=String(fields.get('category')),factory=data.factoryById[fields.get('factory')];
    const picked=data.categories.find(c=>c.id===category);
    const specs=[...new Set(String(fields.get('sku')).split(/[,，、]/).map(v=>v.trim()).filter(Boolean))].slice(0,8);
    const prices=[1,2,3].map(i=>({min:Number(fields.get('q'+i)),price:Math.round(Number(fields.get('p'+i))*100)/100}));
    const ordered=prices.every((p,i)=>Number.isInteger(p.min)&&p.min>0&&Number.isFinite(p.price)&&p.price>0&&(!i||(p.min>prices[i-1].min&&p.price<=prices[i-1].price)));
    if(!name||!origin||!unit||!picked||!factory||!ordered||!specs.length)return error(form,'请完整填写商品信息，阶梯起批量递增，单价不得递增。');
    const id='G'+Date.now()+String(Math.floor(Math.random()*1000)).padStart(3,'0');
    const p={id,name,nameEn:String(fields.get('nameEn')||'').trim(),unit,category,factoryId:factory.id,factoryName:factory.name,origin,factoryTag:'源头厂货',
      moq:prices[0].min,prices,skus:specs.map((name,i)=>({id:'SKU-'+id+'-'+i,name})),drop:fields.has('drop'),credit:fields.has('credit'),repeat:0,monthly:0,rankTags:['人气新品榜'],ranks:['new'],rankMembership:{hot:false,new:true,trend:false,market:false},
      keywords:[picked.name,...picked.children,origin],art:data.goods.find(g=>g.category===category)?.art||'carton',visual:0,sellerAdded:true};
    if(!save(PRODS,[...load(PRODS,[]),p]))return;
    syncGoods();
    app.openDialog('商品已上架','<p>'+esc(p.name)+' 已加入本机全站货盘，首页与搜索可以立即查看。</p><a class="button orange" href="#product/'+p.id+'">查看商品详情</a>');
    form.reset();
    app.notify('商品已发布到本机货盘。');
  }
  function shipDialog(id){
    const order=cart.getState().orders.find(o=>o.id===id);
    if(!order||!canShip(order)){app.notify('该订单当前不可发货。');return;}
    app.openDialog('确认发货 · '+order.id,'<form class="p2-stack" id="p3-ship" data-order="'+esc(order.id)+'"><label class="p2-field">承运公司<select name="carrier">'+options(carriers.map(c=>[c,c]))+'</select></label><label class="p2-field">物流运单号<input name="waybill" maxlength="32" placeholder="填写或自动生成"></label><button type="button" class="button" data-seller-waybill>自动生成运单号</button><p class="card-note">本机物流演示，不调用实际承运商接口。</p><p class="form-error" role="alert" hidden></p><button type="submit" class="button orange">确认发货</button></form>');
  }
  function submitShip(form){
    const fields=new FormData(form);
    const carrier=String(fields.get('carrier')),waybill=String(fields.get('waybill')).trim();
    if(!carriers.includes(carrier)||!/^[A-Za-z0-9-]{5,32}$/.test(waybill))return error(form,'请填写 5–32 位字母、数字或短横线的运单号。');
    const id=form.dataset.order;
    const ok=cart.update(state=>{
      const order=state.orders.find(o=>o.id===id);
      if(!order||!canShip(order))return false;
      order.status='运输中';
      order.logistics={carrier,waybill,shippedAt:new Date().toISOString()};
      return true;
    });
    if(!ok)return error(form,'该订单状态已改变或本地保存失败。');
    document.getElementById('app-dialog').close();refresh();app.buyer?.refreshOrders();app.notify('已发货，买家端已同步物流。');
  }
  document.addEventListener('click',event=>{
    const node=event.target.closest('[data-seller-tab],[data-seller-ship],[data-seller-waybill]');
    if(!node||app.role()!=='seller')return;
    if(node.dataset.sellerTab){section=node.dataset.sellerTab;refresh();return;}
    if(node.dataset.sellerShip){shipDialog(node.dataset.sellerShip);return;}
    const form=node.closest('#p3-ship');
    if(form)form.elements.waybill.value='DEMO-'+app.newId();
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(app.role()!=='seller')return;
    if(form.id==='p3-publish'){event.preventDefault();app.phase4.busy(event.submitter||form.querySelector('[type=submit]'),()=>{if(form.isConnected)submitProduct(form);});}
    if(form.id==='p3-ship'){event.preventDefault();app.phase4.busy(event.submitter||form.querySelector('[type=submit]'),()=>{if(form.isConnected)submitShip(form);});}
  });
  document.addEventListener('change',event=>{
    const node=event.target;
    if(app.role()!=='seller')return;
    if(node.id==='p3-shop-select'){shopId=node.value;refresh();return;}
    if(node.dataset.sellerService){
      const state=load(SHOP,{});
      const key=node.dataset.sellerService;
      if(save(SHOP,{...state,[shopId]:{...services(shopId),[key]:node.checked}}))refresh();
      else node.checked=!node.checked;
    }
  });
  window.addEventListener('storage',event=>{
    if(event.key===PRODS){syncGoods();if(location.hash==='#home'||location.hash.startsWith('#search/'))app.refreshView();}
    if(event.key===SHOP&&location.hash.startsWith('#product/'))app.refreshView();
  });
  app.seller={render,refresh,services};
})();
