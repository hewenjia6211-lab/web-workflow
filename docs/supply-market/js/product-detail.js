(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui,cart}=app;
  const pref='supply-desk-favorites.v2';
  function read(){
    try{const o=JSON.parse(localStorage.getItem(pref)||'null');if(Array.isArray(o?.goods)&&Array.isArray(o?.shops))return o;}
    catch{}
    return {goods:[],shops:[]};
  }
  let favorites=read();
  let active=null;
  const amount=n=>ui.money(n/100);
  const tabs=[['params','商品详情参数'],['audit','工厂资质与验厂报告'],['reviews','买家采购评价']];
  function guarantees(p){
    const f=app.seller?.services(p.factoryId)||{return:true,dispatch:true,bond:false};
    return [...(f.return?[['7天包退']]:[]),...(f.dispatch?[['48小时发货']]:[]),...(f.bond?[['实力商家保证金',true]]:[]),['假一赔四'],...(p.credit?[['先采后付',true]]:[])];
  }
  function render(out,context){
    const p=data.goods.find(p=>p.id===context.route.key);
    if(!p){
      out.innerHTML='<div class="panel empty"><h1>未找到货源</h1><p>请从货盘重新选择商品。</p><a class="button" href="#home">返回首页</a></div>';
      active=null;return;
    }
    active={id:p.id,product:p,mode:'bulk',quantity:{bulk:{},drop:{}},index:0,tab:'params',out};
    out.innerHTML='<div class="p2-crumb"><a href="#home">首页</a> / '+ui.esc(ui.categoryName[p.category])+' / 商品详情</div>'+
      '<article class="panel p2-detail"><section class="p2-picture"><div id="p2-visual"></div><div id="p2-thumbnails" class="actions"></div><div class="p2-guarantees">'+ui.tags(guarantees(p))+'<small class="muted">保障标识为演示标签。</small></div><div id="p2-favorites" class="actions"></div></section>'+
      '<section class="p2-trade"><p class="small muted">'+ui.esc(p.origin+' · '+p.factoryTag)+'</p><h1>'+ui.esc(p.name)+'</h1><div id="p2-trade-controls"></div></section></article>'+
      '<section class="panel section p2-tab-area"><div class="actions" role="tablist" aria-label="详情内容">'+tabs.map(([id,label])=>'<button class="button" type="button" id="detail-tab-'+id+'" data-detail-tab="'+id+'" role="tab" aria-controls="p2-detail-panel">'+label+'</button>').join('')+'</div><div id="p2-detail-panel" role="tabpanel" tabindex="0"></div></section>';
    visual();favoriteControls();trade();subtab('params');
  }
  function visual(){
    const {product,index,out}=active;
    const photos=product.photos||[];
    const main=out.querySelector('#p2-visual');
    const selected=photos[index];
    main.innerHTML='<div class="p2-main-art p4-zoom">'+ui.art(product,index)+(selected?'<span class="p4-lens" hidden></span><div class="p4-magnified" aria-hidden="true" hidden></div>':'')+'</div>';
    out.querySelector('#p2-thumbnails').innerHTML=photos.map((photo,i)=>'<button class="button p2-thumb" type="button" data-detail-image="'+i+'" aria-label="查看实拍 '+(i+1)+'" aria-pressed="'+(index===i)+'">'+ui.art(product,i)+'</button>').join('')+
      (selected?'<span class="small muted p4-credit">图库参考照片 · '+ui.photoCredit(selected)+'</span>':'');
    if(!selected)return;
    const box=main.querySelector('.p4-zoom');
    const img=box.querySelector('img'), lens=box.querySelector('.p4-lens'), pane=box.querySelector('.p4-magnified');
    pane.style.backgroundImage='url("'+selected.path+'")';
    box.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch'||!img.naturalWidth)return;
      const bounds=box.getBoundingClientRect();
      const scale=Math.min(bounds.width/img.naturalWidth,bounds.height/img.naturalHeight);
      const width=img.naturalWidth*scale,height=img.naturalHeight*scale;
      const sx=(bounds.width-width)/2,sy=(bounds.height-height)/2;
      const x=Math.max(0,Math.min(width,event.clientX-bounds.left-sx));
      const y=Math.max(0,Math.min(height,event.clientY-bounds.top-sy));
      lens.hidden=false;pane.hidden=false;
      const w=Math.min(width,pane.clientWidth/2.5),h=Math.min(height,pane.clientHeight/2.5);
      const left=Math.max(0,Math.min(width-w,x-w/2)),top=Math.max(0,Math.min(height-h,y-h/2));
      Object.assign(lens.style,{width:w+'px',height:h+'px',left:(sx+left)+'px',top:(sy+top)+'px'});
      pane.style.backgroundSize=(width*2.5)+'px '+(height*2.5)+'px';
      pane.style.backgroundPosition=(-left*2.5)+'px '+(-top*2.5)+'px';
    });
    box.addEventListener('pointerleave',()=>{lens.hidden=true;pane.hidden=true;});
  }
  function favoriteControls(){
    const {product:p,out}=active;
    out.querySelector('#p2-favorites').innerHTML=[['goods',p.id,'商品'],['shops',p.factoryId,'店铺']].map(([group,key,label])=>{
      const selected=favorites[group].includes(key);
      return '<button class="button" type="button" data-detail-favorite="'+group+'" data-favorite-key="'+key+'" aria-pressed="'+selected+'">'+(selected?'已收藏':'收藏')+label+'</button>';
    }).join('');
  }
  function trade(){
    const {out,product:p,mode,quantity}=active;
    const quantities=quantity[mode];
    out.querySelector('#p2-trade-controls').innerHTML='<div class="actions p2-mode" aria-label="交易模式">'+
      '<button class="button" type="button" data-detail-mode="bulk" aria-pressed="'+(mode==='bulk')+'">批发拿货 · 阶梯低价</button>'+
      '<button class="button" type="button" data-detail-mode="drop" aria-pressed="'+(mode==='drop')+'" '+(!p.drop?'disabled title="该货源暂不支持一件代发"':'')+'>一件代发 · 1 件起发包邮</button></div>'+
      '<div id="p2-tiers" class="p2-tiers"></div><div class="p2-sku-wrap"><table class="tier-table p2-sku-table tnum"><thead><tr><th>SKU 规格</th><th>库存</th><th>采购数量</th></tr></thead><tbody>'+
      p.skus.map((sku,i)=>'<tr><th scope="row">'+ui.esc(sku.name)+'</th><td>'+ui.num(cart.stock(p,i))+'</td><td><div class="p2-stepper"><button class="button" data-detail-step="-1" data-sku="'+sku.id+'" aria-label="减少 '+ui.esc(sku.name)+'" type="button">−</button><input type="number" min="0" max="'+cart.stock(p,i)+'" step="1" inputmode="numeric" aria-label="'+ui.esc(sku.name)+' 的采购数量" data-detail-qty="'+sku.id+'" value="'+(quantities[sku.id]||0)+'"><button class="button" data-detail-step="1" data-sku="'+sku.id+'" aria-label="增加 '+ui.esc(sku.name)+'" type="button">+</button></div></td></tr>').join('')+
      '</tbody></table></div><p class="small muted p2-shipping">发货地 '+ui.esc(p.origin)+' · '+(mode==='drop'?'演示包邮':'每家工厂预计运费 ¥8')+'</p>'+
      '<div id="p2-quote" class="p2-quote" aria-live="polite"></div><div class="actions"><button class="button orange" type="button" data-detail-buy="add">加入进货单</button><button class="button soft" type="button" data-detail-buy="now">立即订购</button><button class="button" type="button" data-detail-contact>联系工厂客服</button></div>'+
      '<p id="p2-limit" class="form-error" role="status"></p>';
    quote();
  }
  function quote(previous){
    const {out,product:p,mode,quantity}=active;
    const {quote:q,qty:total,units,subtotal,notice}=cart.detailQuote(p,mode,quantity[mode],previous);
    const tiers=mode==='drop'?[{min:1,price:p.prices[0].price}]:p.prices;
    out.querySelector('#p2-tiers').innerHTML=tiers.map((tier,i)=>{
      const ceiling=tiers[i+1]?.min;
      const label=ceiling?tier.min+'–'+(ceiling-1)+p.unit:'≥'+tier.min+p.unit;
      return '<div class="p2-tier '+(q.valid&&q.tier===i?'hit':'')+'" data-tier="'+i+'"><span>'+label+'</span><strong>'+ui.money(tier.price)+'</strong> / '+p.unit+'</div>';
    }).join('');
    const unitLabel=units.length>1?amount(units[0])+'–'+amount(units.at(-1)):amount(units[0]??q.unit);
    out.querySelector('#p2-quote').innerHTML='<span>当前单价 <strong>'+unitLabel+'</strong> · 共 '+total+' '+p.unit+'</span><b class="price">货款 '+amount(subtotal)+'</b>';
    const limit=out.querySelector('#p2-limit');
    limit.classList.toggle('p4-tier-hit',notice.saved>0);
    limit.textContent=!q.valid?'至少 '+(mode==='drop'?1:p.moq)+' '+p.unit+'起订。':mode==='bulk'?notice.text:'';
    out.querySelectorAll('[data-detail-buy]').forEach(b=>b.disabled=!q.valid);
  }
  function setQuantity(id,value,updateField){
    const {out,product:p,mode,quantity}=active;
    const index=p.skus.findIndex(s=>s.id===id);
    if(index<0)return;
    const next=Math.max(0,Math.min(cart.stock(p,index),Math.floor(Number(value)||0)));
    const previous=Object.values(quantity[mode]).reduce((sum,n)=>sum+n,0);
    quantity[mode][id]=next;
    if(updateField)out.querySelector('[data-detail-qty="'+id+'"]').value=next;
    quote(previous);
  }
  function subtab(key,focus=false){
    const {out,product:p}=active;
    const f=data.factoryById[p.factoryId];
    active.tab=key;
    out.querySelectorAll('[data-detail-tab]').forEach(tab=>{
      const current=tab.dataset.detailTab===key;
      tab.setAttribute('aria-selected',current);tab.tabIndex=current?0:-1;
      if(current&&focus)tab.focus();
    });
    const panel=out.querySelector('#p2-detail-panel');
    panel.setAttribute('aria-labelledby','detail-tab-'+key);
    if(key==='params')panel.innerHTML='<dl class="factory-data"><div><dt>一级类目</dt><dd>'+ui.esc(ui.categoryName[p.category])+'</dd></div><div><dt>发货地</dt><dd>'+ui.esc(p.origin)+'</dd></div><div><dt>计价单位</dt><dd>'+p.unit+'</dd></div><div><dt>包装规格</dt><dd>'+p.skus.map(s=>ui.esc(s.name)).join(' / ')+'</dd></div></dl>';
    if(key==='audit')panel.innerHTML='<p><b>'+ui.esc(f.name)+'</b> · '+ui.esc(p.factoryTag)+'</p><p>厂房 '+ui.num(f.area)+' m² · 员工 '+ui.num(f.employees)+' 人 · 经营 '+f.years+' 年 · '+ui.esc(f.services.join(' / '))+'</p><p class="card-note">档案与资质为本地演示样张。</p><button class="button soft" type="button" data-p4-audit="'+f.id+'">深度验厂 / 工商验资</button>';
    if(key==='reviews')panel.innerHTML='<p><b class="price">'+p.repeat+'%</b> 回头率 · 月成交 '+ui.num(p.monthly)+' '+p.unit+'</p><p class="card-note">统计为演示数据。</p><blockquote>复购先按样品确认同规格的包装、到货时间与批次差异。</blockquote><p class="card-note">采购评价样例</p>';
  }
  document.addEventListener('input',event=>{
    if(active?.out.contains(event.target)&&event.target.matches('[data-detail-qty]'))setQuantity(event.target.dataset.detailQty,event.target.value,false);
  });
  document.addEventListener('change',event=>{
    if(active?.out.contains(event.target)&&event.target.matches('[data-detail-qty]'))setQuantity(event.target.dataset.detailQty,event.target.value,true);
  });
  document.addEventListener('click',event=>{
    const btn=event.target.closest('[data-detail-image],[data-detail-favorite],[data-detail-mode],[data-detail-step],[data-detail-buy],[data-detail-contact],[data-detail-tab]');
    if(!btn||!active?.out.contains(btn)||btn.disabled)return;
    const {product:p,mode,quantity,out}=active;
    if(btn.dataset.detailImage!==undefined){active.index=Number(btn.dataset.detailImage);visual();out.querySelector('[data-detail-image="'+active.index+'"]').focus();return;}
    if(btn.dataset.detailFavorite){
      const group=btn.dataset.detailFavorite,key=btn.dataset.favoriteKey;
      const prior=favorites[group];
      const next={...favorites,[group]:prior.includes(key)?prior.filter(id=>id!==key):[...prior,key]};
      try{localStorage.setItem(pref,JSON.stringify(next));favorites=next;favoriteControls();out.querySelector('[data-detail-favorite="'+group+'"]').focus();}
      catch{app.notify('浏览器无法保存收藏。');}
      return;
    }
    if(btn.dataset.detailMode){
      active.mode=btn.dataset.detailMode;trade();out.querySelector('[data-detail-mode="'+active.mode+'"]').focus();return;
    }
    if(btn.dataset.detailStep){const key=btn.dataset.sku;setQuantity(key,(quantity[mode][key]||0)+Number(btn.dataset.detailStep),true);return;}
    if(btn.dataset.detailTab){subtab(btn.dataset.detailTab,true);return;}
    if(btn.dataset.detailBuy==='add'){cart.add(p,mode,quantity[mode]);return;}
    if(btn.dataset.detailBuy==='now'){cart.immediate(p,mode,quantity[mode]);return;}
    if(btn.hasAttribute('data-detail-contact')){
      const details={factory:data.factoryById[p.factoryId],product:p};
      if(typeof app.openSupplierChat==='function'){app.openSupplierChat(details);return;}
      app.openDialog('工厂客服 · 快捷回复预览','<p><b>'+ui.esc(p.factoryName)+'</b></p><p>您好，发货地为 '+ui.esc(p.origin)+'。批发 '+p.moq+p.unit+' 起批，'+(p.drop?'支持一件代发':'请按批发起订量采购')+'。询价时可一并说明规格、采购数量和到货时间。</p>');
    }
  });
  document.addEventListener('keydown',event=>{
    const tab=event.target.closest('[data-detail-tab]');
    if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    const i=tabs.findIndex(([id])=>id===tab.dataset.detailTab);
    const next=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:2))%3;
    event.preventDefault();subtab(tabs[next][0],true);
  });
  app.registerChannel('product',render);
})();
