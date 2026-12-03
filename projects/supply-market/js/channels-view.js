(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui}=app;
  const factoryFilter={province:'',service:'',area:0};
  const english=[
    'Detachable Stainless Steel Kitchen Shears','Non-stick Titanium Office Scissors','Hydrophilic Makeup Sponge','Unscented Cotton Facial Towels',
    'Water-based Lamination Adhesive','Neutral-Cure Silicone Sealant','Five-Layer Corrugated Shipping Box','Custom Matte Aluminum Sign',
    'Short French Press-on Nails','Translucent Cat-eye Press-on Nails','Cotton Twill Baseball Cap','Reversible Bucket Hat',
    'Combed Cotton Crew-neck T-shirt','Heavyweight Fleece Sweatshirt','Induction Stainless Steel Saucepan','Stackable Refrigerator Organizer',
    'Three-Speed USB Desktop Fan','Four-Port Aluminum USB 3.0 Hub','Thick Absorbent Cotton Towel','Mesh Travel Packing Cubes',
    'A5 Spiral Notebook','Fabric Resistance Band Set','Double-sided Car Cleaning Towel','Stackable Car Trunk Bin',
    'Self-locking Nylon Cable Ties','DIN934 Stainless Steel Hex Nuts','KF301 PCB Terminal Block','30V SOT23 MOSFET',
    'Medium-dark Roast Drip Coffee','Green Kiwifruit 3 kg','Large Soft Building Blocks','Non-slip Slow Feeder Bowl'
  ];
  const regions=['广东','浙江','江苏','福建','河北'];
  const services=[['OEM','OEM 贴牌'],['ODM','ODM 设计'],['drawing','来图来样定制']];
  const listing={};
  const stampKey='supply-desk-promos.v2';
  let campaignEnd=Date.now()+3*3600000;
  try{
    const end=Number(localStorage.getItem(stampKey));
    if(end>0)campaignEnd=end;
    else localStorage.setItem(stampKey,String(campaignEnd));
  }catch{}
  const amount=n=>ui.money(n/100);
  const factoryGoods=id=>data.goods.filter(p=>p.factoryId===id);
  const settings={
    dropship:{title:'一件代发',title2:'一件起订，按单补货',description:'采购价与建议零售价一起对照，先计算毛利，再选择铺货渠道。',art:'case',color:'peach'},
    crossborder:{title:'跨境专供',title2:'跨境货源与外箱参数',description:'英文商品标题、包装和重量估算随商品展示，便于核算海外运输。',art:'carton',color:'sky'},
    industrial:{title:'工业品 MRO',title2:'工业用品与批量备货',description:'筛选工业耗材、电子元器件和五金工具，可查看演示专票含税价。',art:'bolt',color:'sky'},
    sample:{title:'闪电拿样',title2:'¥9.9 包邮拿样',description:'标记商品可试用演示拿样报价。后续同厂购满 ¥300，可申请返样费。',art:'carton',color:'peach'},
    selected:{title:'严选好物',title2:'优先筛出高复购货源',description:'按回头率与批量报价比较，支持筛出达到更高复购门槛的商品。',art:'towel',color:'sage'},
    subsidy:{title:'百亿补贴',title2:'限时补贴 · 演示活动',description:'展示样例补贴底价和活动倒计时。商品页及结算采用常规阶梯报价。',art:'fan',color:'peach'},
    flash:{title:'闪购直供',title2:'工厂直供 · 低门槛补货',description:'优先显示 12 件或以下起批货源，可按示例发货时效进一步筛选。',art:'cap',color:'peach'},
    preferred:{title:'必采好店',title2:'按工厂挑货，按产业带找店',description:'查看主营类目、年交易额和店铺货盘示例。',art:'book',color:'sage'},
    factories:{title:'找工厂',title2:'源头工厂与生产能力',description:'按产业带、加工模式和厂房面积筛查。工厂规模、认证与营收为内置示例。',art:'chip',color:'sage'},
    custom:{title:'哇噢定制',title2:'轻定制打样配置器',description:'选择工艺，输入打样后的生产数量，估算打样和加工成本。',art:'label',color:'sky'}
  };
  function hero(key){
    const item=settings[key];
    return '<section class="panel p2-banner '+item.color+'"><div><p class="small muted">'+item.title+'</p><h1 id="view-title">'+item.title2+'</h1><p>'+item.description+'</p></div>'+ui.art(data.goods.find(product=>product.art===item.art && product.photos?.length)||'B02')+'</section>';
  }
  function options(list,selected){
    return list.map(([value,label])=>'<option value="'+ui.esc(value)+'" '+(String(value)===String(selected)?'selected':'')+'>'+ui.esc(label)+'</option>').join('');
  }
  function noResults(text){
    return '<div class="panel empty"><p>'+ui.esc(text)+'</p></div>';
  }
  function isSampleCustom(factory){
    return factory.services.includes('ODM')||factory.area>=10000;
  }
  function factoryCard(factory){
    const products=factoryGoods(factory.id);
    const superFactory=products.some(p=>p.factoryTag==='超级工厂');
    return '<article class="panel factory-card"><div class="actions">'+ui.tags([[factory.region],[superFactory?'超级工厂':'深度验厂',true],['示例认证']])+ '</div><h3>'+ui.esc(factory.name)+'</h3><p>主营 '+factory.categories.map(category=>ui.esc(ui.categoryName[category])).join(' · ')+'</p><div class="p2-factory-thumbs">'+products.slice(0,3).map(p=>'<a href="#product/'+p.id+'" aria-label="'+ui.esc(p.name)+'">'+ui.art(p)+'</a>').join('')+'</div><dl class="factory-data tnum"><div><dt>成立年限</dt><dd>'+factory.years+' 年</dd></div><div><dt>年交易额</dt><dd>'+ui.num(factory.turnoverWan)+' 万</dd></div><div><dt>厂房面积</dt><dd>'+ui.num(factory.area)+' m²</dd></div><div><dt>员工人数</dt><dd>'+factory.employees+' 人</dd></div></dl><p>加工 '+ui.esc(factory.services.join(' / '))+(isSampleCustom(factory)?' · 来图来样':'')+'</p><button class="button soft" data-p2-shop="'+factory.id+'" type="button">进入旺铺</button> <button class="button" data-p4-audit="'+factory.id+'" type="button">深度验厂</button></article>';
  }
  function showFactories(out){
    out.innerHTML=hero('factories')+'<div class="panel p2-filter"><label class="p2-field">产业带<select data-p2-factory-filter="province">'+options([['','全部地区'],...regions.map(region=>[region,region])],factoryFilter.province)+'</select></label><label class="p2-field">加工模式<select data-p2-factory-filter="service">'+options([['','全部加工方式'],...services],factoryFilter.service)+'</select></label><label class="p2-field">最小厂房面积<select data-p2-factory-filter="area">'+options([[0,'不限'],[5000,'5,000 m²'],[10000,'10,000 m²'],[15000,'15,000 m²']],factoryFilter.area)+'</select></label></div><p id="p2-factory-count" class="small muted p2-count" aria-live="polite"></p><div id="p2-factory-list" class="factories-grid"></div>';
    renderFactoryResults();
  }
  function renderFactoryResults(){
    const {province,service,area}=factoryFilter;
    const found=data.factories.filter(f=>(!province||f.region.startsWith(province))&&(!service||(service==='drawing'?isSampleCustom(f):f.services.includes(service)))&&f.area>=Number(area));
    document.getElementById('p2-factory-count').textContent=found.length+' / '+data.factories.length+' 家工厂';
    document.getElementById('p2-factory-list').innerHTML=found.length?found.map(factoryCard).join(''):noResults('该组合暂没有工厂，可切换地区或降低厂房面积条件。');
  }
  function showPreferred(out){
    const picked=data.factories.filter(f=>f.turnoverWan>=3200&&factoryGoods(f.id).length>0).sort((a,b)=>b.turnoverWan-a.turnoverWan);
    out.innerHTML=hero('preferred')+'<p class="p2-count small muted">'+picked.length+' 家工厂 · 按演示年交易额排序</p><div class="factories-grid">'+picked.map(factoryCard).join('')+'</div>';
  }
  function storefront(id){
    const f=data.factoryById[id];
    if(!f)return;
    const products=factoryGoods(id);
    app.openDialog('工厂旺铺 · '+f.name,'<p>'+ui.esc(f.region+' · '+f.summary)+'</p><dl class="factory-data"><div><dt>厂房</dt><dd>'+ui.num(f.area)+' m²</dd></div><div><dt>员工数</dt><dd>'+f.employees+' 人</dd></div><div><dt>成立年限</dt><dd>'+f.years+' 年</dd></div><div><dt>年交易额</dt><dd>'+ui.num(f.turnoverWan)+' 万</dd></div></dl><p>主营 '+f.categories.map(category=>ui.esc(ui.categoryName[category])).join(' · ')+' · '+ui.esc(f.services.join(' / '))+'</p><p class="card-note">档案与认证以演示数据呈现。</p><button class="button soft" type="button" data-contact-factory="'+f.id+'">联系供应商</button><h3>全部在售货源（'+products.length+'）</h3><ul class="p2-order-items">'+products.map(p=>'<li><a class="text-button" href="#product/'+p.id+'" data-p2-dialog-link>'+ui.esc(p.name)+'</a> · '+ui.money(ui.low(p))+' 起</li>').join('')+'</ul>');
  }
  function resale(p){
    const drop=Math.round(p.prices[0].price*100);
    const recommended=Math.ceil(drop/.52/100)*100;
    return {drop,recommended,margin:Math.floor(100*(recommended-drop)/recommended)};
  }
  function productCard(p,key){
    const short=p.drop?'一件代发':p.moq+p.unit+'起批';
    const number=Number(p.id.slice(1));
    let facts='';
    let cta='';
    if(key==='crossborder'||key==='dropship'){
      const estimates=resale(p);
      facts='<dl class="p2-economics tnum"><div><dt>下游建议零售价</dt><dd>'+amount(estimates.recommended)+'</dd></div><div><dt>1688 代发价</dt><dd>'+amount(estimates.drop)+'</dd></div><div><dt>预估毛利率</dt><dd>'+estimates.margin+'%</dd></div></dl><p class="card-note">毛利未扣平台佣金、物流和税费。</p>';
      if(key==='crossborder')facts+='<p lang="en" class="p2-en">'+ui.esc(p.nameEn||english[number-1]||'English title pending')+'</p><p class="card-note tnum">外箱估算 '+(20+number%23)+'×'+(15+number%11)+'×'+(9+number%8)+' cm · 毛重 '+(0.4+number%12/10).toFixed(1)+' kg</p><div class="actions">'+ui.tags([['海外一件代发示例',true],['跨境无忧专线示例']])+'</div>';
      cta='<button class="button soft" data-p2-list="'+p.id+'" type="button">一键铺货</button>';
    }
    if(key==='industrial')facts='<p class="small">未税参考 '+ui.money(ui.low(p))+' · 含税估算 <b>'+ui.money(Math.round(ui.low(p)*113)/100)+'</b></p><p class="card-note">按演示税率 13% 估算。'+(p.credit?'标记为支持专票':'请向工厂确认专票')+'。</p>';
    if(key==='sample'){
      facts='<p class="price">¥9.9 <small>包邮拿样 · 满额返样费</small></p>';
      cta='<button class="button soft" data-p2-sample="'+p.id+'" type="button">提交样品意向</button>';
    }
    if(key==='selected')facts='<p class="small"><b class="price">'+p.repeat+'%</b> 回头率 · '+ui.esc(p.factoryTag)+'</p>';
    if(key==='subsidy')facts=Date.now()<campaignEnd?'<p class="price">'+ui.money(Math.round(ui.low(p)*90)/100)+' <small>补贴底价估算</small></p>':'<p class="card-note">本轮演示活动已结束。</p>';
    if(key==='flash')facts='<p class="small">预计 '+(p.credit?'24':'48')+' 小时内发货 · '+p.moq+p.unit+'起批</p>';
    return '<article class="panel p2-channel-good"><a class="p2-card-art" href="#product/'+p.id+'" aria-label="查看'+ui.esc(p.name)+'">'+ui.art(p)+'</a><div class="p2-channel-body"><a href="#product/'+p.id+'"><strong>'+ui.esc(p.name)+'</strong></a><p class="small muted">'+ui.esc(p.origin)+' · '+short+'</p>'+facts+'<div class="actions"><a class="button" href="#product/'+p.id+'">查看货源</a>'+cta+'</div></div></article>';
  }
  function baseListings(key){
    const g=data.goods;
    if(key==='dropship'||key==='crossborder')return g.filter(p=>p.drop);
    if(key==='industrial')return g.filter(p=>['mro','electronics','tools'].includes(p.category));
    if(key==='sample')return g.filter(p=>p.moq<=15&&p.prices[0].price<=30);
    if(key==='selected')return g.filter(p=>p.repeat>=43);
    if(key==='subsidy')return g.filter(p=>p.rankMembership.hot&&p.drop);
    return g.filter(p=>p.moq<=12);
  }
  function renderListings(key,out){
    const current=listing[key]||{category:'',condition:'',sort:''};
    listing[key]=current;
    const entries=baseListings(key);
    const conditions={industrial:['invoice','支持专票'],selected:['repeat','回头率至少 50%'],flash:['rapid','24 小时发货'],sample:['dropship','同时支持一件代发']};
    const condition=conditions[key];
    const category=[...new Set(entries.map(p=>p.category))].map(id=>[id,ui.categoryName[id]]);
    const timer=key==='subsidy'?'<p id="p2-countdown" class="p2-clock tnum"></p>':'';
    out.innerHTML=hero(key)+timer+'<div class="panel p2-filter" data-listing-channel="'+key+'"><label class="p2-field">商品类目<select data-p2-listing="category">'+options([['','全部类目'],...category],current.category)+'</select></label><label class="p2-field">排序<select data-p2-listing="sort">'+options([['','综合'],['price','低价优先'],['sales','月成交优先']],current.sort)+'</select></label>'+
      (condition?'<label class="check"><input type="checkbox" data-p2-listing="condition" value="'+condition[0]+'" '+(current.condition?'checked':'')+'> '+condition[1]+'</label>':'')+'</div><div id="p2-list-results"></div>';
    updateListings(key);
    updateTimer();
  }
  function updateListings(key){
    const {category,condition,sort}=listing[key];
    const filter=baseListings(key).filter(p=>(!category||category===p.category)&&(!condition||(condition==='repeat'?p.repeat>=50:condition==='dropship'?p.drop:p.credit)));
    if(sort==='price')filter.sort((a,b)=>ui.low(a)-ui.low(b));
    if(sort==='sales')filter.sort((a,b)=>b.monthly-a.monthly);
    document.getElementById('p2-list-results').innerHTML='<p class="p2-count small muted" aria-live="polite">'+filter.length+' 款货源</p>'+(filter.length?'<div class="p2-channel-grid">'+filter.map(p=>productCard(p,key)).join('')+'</div>':noResults('没有符合条件的商品。'));
  }
  function updateTimer(){
    const timer=document.getElementById('p2-countdown');
    if(!timer)return;
    const seconds=Math.max(0,Math.ceil((campaignEnd-Date.now())/1000));
    const time=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    if(seconds>0)timer.textContent='演示活动剩余 '+time;
    else if(!timer.dataset.ended){timer.dataset.ended='true';timer.textContent='本轮演示活动已结束';updateListings('subsidy');}
  }
  setInterval(updateTimer,1000);
  const upgrades=[['logo','印制企业 Logo',4900,85],['box','定制包装盒',7900,120],['material','改材质颜色',11900,185]];
  function showCustom(out){
    out.innerHTML=hero('custom')+'<form id="p2-custom" class="panel pad p2-stack section"><h2>配置打样询价</h2><div class="actions">'+upgrades.map(([id,label,setup,unit])=>'<label class="p2-pay"><input type="checkbox" name="upgrades" value="'+id+'"><span><b>'+label+'</b><small>打样 '+amount(setup)+' · 加工 '+amount(unit)+'/件</small></span></label>').join('')+'</div><label class="p2-field">生产数量（50–5000 件）<input type="number" name="qty" min="50" max="5000" step="1" value="100" required></label><div id="p2-custom-estimate" aria-live="polite"></div><button type="submit" class="button orange">生成定制询价单</button><p class="card-note">费用估算供选型参考。询价单保存在本机，可通过其他渠道提交给工厂。</p></form>';
    calculateCustom(out.querySelector('form'));
  }
  function calculateCustom(form){
    const formData=new FormData(form);
    const selected=upgrades.filter(([id])=>formData.getAll('upgrades').includes(id));
    const quantity=Number(formData.get('qty'));
    const valid=Number.isInteger(quantity)&&quantity>=50&&quantity<=5000&&selected.length>0;
    const sample=selected.reduce((sum,item)=>sum+item[2],0);
    const unit=selected.reduce((sum,item)=>sum+item[3],0);
    const quote={quantity,selected: selected.map(item=>item[1]),sample,unit,total:sample+unit*quantity};
    form.querySelector('#p2-custom-estimate').innerHTML=valid?'<span>打样费 <b>'+amount(sample)+'</b> · 单件加工价 <b>'+amount(unit)+'</b></span><p class="price">预估合计 '+amount(quote.total)+'</p>':'<p class="small muted">点选至少一项工艺并填写有效数量，即可查看估算。</p>';
    form.querySelector('[type=submit]').disabled=!valid;
    return valid?quote:null;
  }
  function persistRecord(key,record){
    try{
      const prior=JSON.parse(localStorage.getItem(key)||'[]');
      localStorage.setItem(key,JSON.stringify([record,...(Array.isArray(prior)?prior:[])]));
      return true;
    }catch{app.notify('无法保存本地记录。');return false;}
  }
  document.addEventListener('change',event=>{
    const input=event.target;
    if(input.dataset.p2FactoryFilter){factoryFilter[input.dataset.p2FactoryFilter]=input.value;renderFactoryResults();}
    if(input.dataset.p2Listing){
      const key=input.closest('[data-listing-channel]').dataset.listingChannel;
      listing[key][input.dataset.p2Listing]=input.type==='checkbox'?(input.checked?input.value:''):input.value;
      updateListings(key);
    }
  });
  document.addEventListener('input',event=>{
    const form=event.target.closest('#p2-custom');
    if(form)calculateCustom(form);
  });
  document.addEventListener('click',event=>{
    const node=event.target.closest('[data-p2-shop],[data-p2-list],[data-p2-sample],[data-p2-dialog-link]');
    if(!node)return;
    if(node.hasAttribute('data-p2-dialog-link')){document.getElementById('app-dialog').close();return;}
    if(node.dataset.p2Shop){storefront(node.dataset.p2Shop);return;}
    if(node.dataset.p2Sample){
      const p=data.goods.find(p=>p.id===node.dataset.p2Sample);
      if(!p)return;
      const rec={id:'SA-'+crypto.randomUUID().slice(0,8).toUpperCase(),product:p.id,priceCents:990,at:new Date().toISOString()};
      if(persistRecord('supply-desk-samples.v2',rec))app.openDialog('样品意向已登记','<p>'+ui.esc(p.name)+'</p><p>意向编号 <b>'+rec.id+'</b> · ¥9.9 包邮演示</p><p class="card-note">记录仅保存于本机，不发起付费或发货。</p>');
      return;
    }
    const p=data.goods.find(p=>p.id===node.dataset.p2List);
    if(p)app.openDialog('一键铺货 · 模拟','<form id="p2-list-form" data-product="'+p.id+'" class="p2-stack"><p>'+ui.esc(p.name)+'</p><label class="p2-field">选择铺货渠道<select name="platform"><option>淘宝</option><option>抖音</option><option>亚马逊</option></select></label><button class="button orange" type="submit">模拟生成铺货草稿</button></form>');
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id!=='p2-custom'&&form.id!=='p2-list-form')return;
    event.preventDefault();
    if(form.id==='p2-custom'){
      const q=calculateCustom(form);
      if(!q)return;
      const record={...q,id:'OEM-'+crypto.randomUUID().slice(0,8).toUpperCase(),at:new Date().toISOString()};
      if(persistRecord('supply-desk-custom.v2',record))app.openDialog('定制询价单已生成','<p class="tnum">询价单号 <strong>'+record.id+'</strong></p><p>'+ui.esc(q.selected.join(' · '))+' · '+ui.num(q.quantity)+' 件</p><p>打样 '+amount(q.sample)+' · 单件 '+amount(q.unit)+' · 合计 '+amount(q.total)+'</p><p class="card-note">询价单已在本机保存。</p>');
    }else{
      const platform=new FormData(form).get('platform');
      if(!['淘宝','抖音','亚马逊'].includes(platform))return;
      if(persistRecord('supply-desk-listings.v2',{platform,product:form.dataset.product,at:new Date().toISOString()}))app.openDialog('铺货草稿已生成','<p>'+ui.esc(platform)+' 模拟铺货草稿已保存在本机，可继续查看商品。</p>');
    }
  });
  app.registerChannel('factories',showFactories);
  app.registerChannel('preferred',showPreferred);
  app.registerChannel('custom',showCustom);
  ['dropship','crossborder','industrial','sample','selected','subsidy','flash'].forEach(key=>app.registerChannel(key,out=>renderListings(key,out)));
})();
