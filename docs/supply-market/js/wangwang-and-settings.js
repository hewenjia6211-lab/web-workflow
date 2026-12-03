(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui,cart}=app;
  const SETTINGS='supply-desk-settings.v3', CHAT='supply-desk-wangwang.v3';
  const dialog=document.getElementById('app-dialog');
  const allTabs=[['profile','企业实名与账号安全'],['address','收货地址簿'],['invoice','开票信息管理'],['prefs','系统偏好与数据管理']];
  const storeKeys=['supply-desk-phase1.v1','supply-desk-commerce.v2','supply-desk-favorites.v2','supply-desk-promos.v2','supply-desk-samples.v2','supply-desk-custom.v2','supply-desk-listings.v2','supply-desk-rfq.v3','supply-desk-seller-goods.v3','supply-desk-seller-services.v3',SETTINGS,CHAT];
  const defaults=()=>({profile:{company:'',contact:'',phone:''},invoice:{company:'',taxId:'',bank:'',type:'13% 增值税专用发票'},prefs:{message:true,shipping:true}});
  const first=data.factories[0]?.id;
  const welcome=()=>({[first]:{factoryId:first,unread:1,productId:null,messages:[{from:'factory',text:'您好，欢迎咨询。可发送规格、拿样或阶梯报价需求。',at:new Date().toISOString()}]}});
  let settingTab='profile',editAddress=null,active=null,draft='',offerSku='';
  const pending=new Map();
  const esc=ui.esc;
  const iso=()=>new Date().toISOString();
  function read(key,fallback){
    try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}
  }
  function write(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true;}
    catch{app.notify('浏览器无法保存本地数据。');return false;}
  }
  function snapshot(){
    const seed=defaults();
    const stored=read(SETTINGS,{});
    return {profile:{...seed.profile,...stored.profile},invoice:{...seed.invoice,...stored.invoice},prefs:{...seed.prefs,...stored.prefs}};
  }
  function getChat(){return read(CHAT,welcome());}
  function saveChat(records){
    const result=write(CHAT,records);
    if(result)updateBadge(records);
    return result;
  }
  function updateBadge(records=getChat()){
    const unread=Object.values(records).reduce((n,x)=>n+Number(x.unread||0),0);
    const node=document.querySelector('[data-wang-badge]');
    if(node){node.textContent=unread;node.hidden=!unread;}
  }
  function openChat(details={}){
    const records=getChat();
    const f=details.factory?.id||details.product?.factoryId||active||Object.keys(records)[0]||first;
    if(!data.factoryById[f])return;
    const thread=records[f]||(records[f]={factoryId:f,unread:0,productId:null,messages:[]});
    if(details.product)thread.productId=details.product.id;
    thread.unread=0;
    active=f;draft='';
    const product=productFor(thread);
    offerSku=product?.skus.find(sku=>sku.id===details.skuId)?.id||product?.skus[0]?.id||'';
    saveChat(records);renderChat();
  }
  function productFor(thread){
    return data.goods.find(p=>p.id===thread.productId&&p.factoryId===thread.factoryId);
  }
  function messageHtml(message){
    if(message.offer){
      const {productId,skuId}=message.offer;
      const deal=cart.agreementFor(productId,skuId);
      const expired=Date.now()>=message.offer.expiresAt;
      const action=deal?'已按协议价加入进货单':expired?'报价已过期':'按协议价立即加入进货单';
      return '<li class="p3-bubble p4-offer"><b>专属议价改价单</b><p>'+esc(message.text)+'</p><button class="button soft" type="button" data-wang-accept="'+esc(message.offer.id)+'" '+(deal||expired?'disabled':'')+'>'+action+'</button></li>';
    }
    const content=message.product
      ?'<a class="p3-chat-card" href="#product/'+esc(message.product.id)+'"><b>'+esc(message.product.name)+'</b><span>'+esc(message.product.note)+'</span></a>'
      :'<p>'+esc(message.text)+'</p>';
    return '<li class="p3-bubble '+(message.from==='buyer'?'mine':'')+'">'+content+'</li>';
  }
  function renderChat({refocus=false}={}){
    const records=getChat();
    const f=data.factoryById[active];
    if(!f)return;
    const thread=records[active]||{messages:[]};
    const p=productFor(thread);
    const menu=Object.values(records).filter(t=>data.factoryById[t.factoryId]).map(t=>'<button class="button" type="button" data-wang-contact="'+t.factoryId+'" aria-pressed="'+(t.factoryId===active)+'">'+esc(data.factoryById[t.factoryId].name)+(t.unread?' · '+t.unread:'')+'</button>').join('');
    const waiting=[...pending.values()].filter(item=>item.factoryId===active);
    const history=thread.messages.map(messageHtml).join('')+(waiting.length?'<li class="small muted p4-typing" role="status">'+(waiting.some(item=>item.agreement)?'工厂客户经理正在核对阶梯底价…':'工厂正在输入…')+'</li>':'');
    const negotiation=p?'<label>议价规格 <select data-wang-sku>'+p.skus.map(sku=>'<option value="'+esc(sku.id)+'" '+(offerSku===sku.id?'selected':'')+'>'+esc(sku.name)+'</option>').join('')+'</select></label><button type="button" class="button" data-wang-offer>请求协议价</button>':'<span class="small muted">从商品详情联系工厂，按规格议价。</span>';
    app.openDialog('旺旺消息 · 本机演示','<div class="p3-chat"><aside aria-label="最近联系的工厂">'+menu+'</aside><section><div class="p3-chat-info"><b>'+esc(f.name)+'</b><p class="small muted">'+(p?'正在咨询：'+esc(p.name):'咨询打样、运费或最低起订量')+'</p></div><ul class="p3-messages" role="log" aria-live="polite">'+(history||'<li class="small muted">还没有消息。</li>')+'</ul><div class="actions">'+
      (p?'<button type="button" class="button soft" data-wang-product>发送商品卡片</button>':'')+
      negotiation+'</div><form id="p3-wang-send"><label class="sr" for="p3-chat-input">消息内容</label><input id="p3-chat-input" name="message" maxlength="500" required value="'+esc(draft)+'" placeholder="输入消息"><button type="submit" class="button orange">发送</button></form></section></div>');
    dialog.classList.add('p3-chat-open');
    const messages=dialog.querySelector('.p3-messages');
    messages.scrollTop=messages.scrollHeight;
    if(refocus)dialog.querySelector('#p3-chat-input').focus();
  }
  function reply(factory,p,message){
    if(!p)return '您好，这里是 '+factory.name+' 的演示客服。请发送具体产品与预计订购数量，我可以说明阶梯价与样品信息。';
    const end=p.prices.at(-1);
    if(/样|寄|试/.test(message))return '关于「'+p.name+'」：可先确认规格并申请样品。首档参考 '+ui.money(p.prices[0].price)+' / '+p.unit+'，打样与运费以双方确认的报价为准。';
    if(/优惠|最低|价格|底价|砍价|批|卡片/.test(message))return '「'+p.name+'」的演示阶梯底价为 '+ui.money(end.price)+' / '+p.unit+'（满 '+end.min+p.unit+'）。如需专属大货价，请补充数量与交付地。';
    return '收到您对「'+p.name+'」的咨询。批发 '+p.moq+p.unit+' 起订，发货地 '+p.origin+'。可继续咨询拿样或大货报价。';
  }
  const offerDuration=24*60*60*1000;
  function send(text,asProduct=false,skuId=''){
    if(!active)return;
    const all=getChat(),thread=all[active];
    if(!thread)return;
    const p=productFor(thread);
    if(asProduct&&!p)return;
    const negotiate=!asProduct && /砍价|议价|便宜|底价|协议价|优惠|降价|少点|折扣/.test(String(text));
    const requestedSku=skuId||(negotiate?offerSku:'');
    const variant=p?.skus.find(sku=>sku.id===requestedSku);
    if(skuId&&!variant)return;
    const message=skuId&&variant?'请为「'+p.name+' · '+variant.name+'」报一个批发协议价。':String(text).trim().slice(0,500);
    if(!message&&!asProduct)return;
    const f=data.factoryById[active];
    const msg={from:'buyer',text:message,at:iso()};
    if(asProduct)msg.product={id:p.id,name:p.name,note:'阶梯价 '+ui.money(ui.low(p))+' 起'};
    thread.messages=[...thread.messages,msg].slice(-160);
    if(!saveChat(all))return;
    draft='';
    const factoryId=active;
    const task=setTimeout(()=>{
      pending.delete(task);
      const updated=getChat(),list=updated[factoryId];
      if(!list)return;
      const reading=dialog.open&&dialog.classList.contains('p3-chat-open')&&active===factoryId;
      const response={from:'factory',text:reply(f,p,asProduct?'商品卡片':message),at:iso()};
      if(variant){
        const unitCents=cart.offerPrice(p);
        if(unitCents<Math.round(p.prices.at(-1).price*100)){
          response.offer={id:app.newId(),productId:p.id,skuId:variant.id,unitCents,expiresAt:Date.now()+offerDuration};
          response.text=p.name+' · '+variant.name+'。原价 ¥'+p.prices[0].price.toFixed(2)+' → 协议价 ¥'+(unitCents/100).toFixed(2)+' / '+p.unit+'。本次报价有效期 24 小时，'+p.moq+p.unit+'起订。';
        }
      }
      list.messages=[...list.messages,response].slice(-160);
      if(!reading)list.unread=(list.unread||0)+1;
      if(!saveChat(updated))return;
      if(reading){draft=dialog.querySelector('#p3-chat-input')?.value||'';renderChat({refocus:document.activeElement?.id==='p3-chat-input'});}
      else if(snapshot().prefs.message)app.notify(f.name+' 有一条新回复');
    },800);
    pending.set(task,{factoryId,agreement:Boolean(variant)});
    renderChat({refocus:true});
  }
  function acceptOffer(id){
    const thread=getChat()[active];
    const offer=thread?.messages.find(message=>message.offer?.id===id)?.offer;
    if(!offer)return;
    draft=dialog.querySelector('#p3-chat-input')?.value||'';
    if(Date.now()>=offer.expiresAt){app.notify('报价已过期，请重新议价。');renderChat();return;}
    if(cart.agreementFor(offer.productId,offer.skuId)){renderChat();return;}
    if(!cart.acceptAgreement(offer.productId,offer.skuId,offer.unitCents,offer.expiresAt))return;
    renderChat();
    app.notify('已按协议价加入进货单。');
  }
  function field(label,name,val='',attrs=''){
    return '<label class="p2-field">'+label+'<input name="'+name+'" value="'+esc(val)+'" '+attrs+'></label>';
  }
  function settings(tab=settingTab){
    settingTab=tab;dialog.classList.remove('p3-chat-open');
    const s=snapshot();
    const addr=cart.getState().addresses;
    const current=cart.defaultAddress();
    let body='';
    if(tab==='profile')body='<form class="p2-stack" data-p3-setting-form="profile">'+field('企业名称','company',s.profile.company,'maxlength="60"')+field('采购联系人','contact',s.profile.contact,'maxlength="30" required')+field('绑定手机（本机联系信息）','phone',s.profile.phone,'type="tel" maxlength="20" required')+'<p><b>企业营业执照认证</b> · <span class="tag">未认证</span></p><p class="card-note">可维护联系人与手机号。演示不提交认证或发送短信。</p><p role="alert" class="form-error" hidden></p><button class="button orange" type="submit">保存企业资料</button></form>';
    if(tab==='address')body='<div class="p2-stack">'+addr.map(a=>'<article class="panel pad"><div class="row"><strong>'+esc(a.label)+'</strong>'+(current?.id===a.id?'<span class="tag accent">默认仓库</span>':'')+'</div><p>'+esc(a.person)+' · '+esc(a.phone)+'</p><p class="small muted">'+esc(a.detail)+'</p><div class="actions"><button class="button" data-addr-edit="'+esc(a.id)+'" type="button">编辑</button><button class="button" data-addr-default="'+esc(a.id)+'" type="button" '+(current?.id===a.id?'disabled':'')+'>设为默认</button><button class="button" data-addr-remove="'+esc(a.id)+'" type="button">删除</button></div></article>').join('')+'<button class="button orange" type="button" data-addr-edit="">新增仓库地址</button></div>';
    if(tab==='invoice')body='<form class="p2-stack" data-p3-setting-form="invoice"><span class="tag accent">13% 增值税专用发票</span>'+field('公司抬头','company',s.invoice.company,'maxlength="80" required')+field('统一社会信用代码 / 税号','taxId',s.invoice.taxId,'maxlength="20" required')+field('开户行','bank',s.invoice.bank,'maxlength="60" required')+'<p class="card-note">保存后，开票抬头和税号将带入本机收银台。</p><p role="alert" class="form-error" hidden></p><div class="actions"><button class="button orange" type="submit">保存开票信息</button><button class="button" type="button" data-p3-invoice-preview>预览增值税发票</button></div></form>';
    if(tab==='prefs')body='<div class="p2-stack">'+[['message','旺旺消息通知'],['shipping','物流异常提醒']].map(([k,label])=>'<label class="p3-switch"><span>'+label+'</span><input type="checkbox" role="switch" data-p3-pref="'+k+'" '+(s.prefs[k]?'checked':'')+'></label>').join('')+'<p class="card-note">物流异常提醒仅在订单含异常记录时触发。</p><button type="button" class="button" data-p3-reset>恢复出厂演示数据</button></div>';
    app.openDialog('全站系统设置','<div class="actions p3-tabstrip" role="group" aria-label="系统设置">'+allTabs.map(([key,label])=>'<button type="button" aria-pressed="'+(key===tab)+'" class="button" data-p3-setting="'+key+'">'+label+'</button>').join('')+'</div>'+body);
  }
  function addrForm(id){
    editAddress=id||null;
    const address=cart.getState().addresses.find(a=>a.id===id)||{};
    app.openDialog(id?'编辑仓库地址':'新增仓库地址','<form class="p2-stack" data-p3-setting-form="address">'+field('仓库名称','label',address.label,'maxlength="28" required')+field('收货人','person',address.person,'maxlength="30" required')+field('联系电话','phone',address.phone,'type="tel" maxlength="20" required')+field('详细地址','detail',address.detail,'maxlength="150" required')+'<label class="check"><input type="checkbox" name="default"> 设为默认仓库</label><p role="alert" class="form-error" hidden></p><div class="actions"><button class="button orange" type="submit">保存地址</button><button class="button" data-p3-setting="address" type="button">返回地址簿</button></div></form>');
  }
  function formError(form,text){const n=form.querySelector('[role=alert]');n.hidden=false;n.textContent=text;}
  const validPhone=p=>/^\+?[\d ().-]+$/.test(p)&&p.replace(/\D/g,'').length>=7&&p.replace(/\D/g,'').length<=15;
  function saveSettings(form){
    const f=new FormData(form),tab=form.dataset.p3SettingForm,entry=key=>String(f.get(key)||'').trim();
    let ok=false;
    if(tab==='profile'){
      const company=entry('company'),contact=entry('contact'),phone=entry('phone');
      if(!contact||!validPhone(phone))return formError(form,'请填写联系人与有效的电话号码。');
      ok=write(SETTINGS,{...snapshot(),profile:{company,contact,phone}});
    }else if(tab==='invoice'){
      const company=entry('company'),taxId=entry('taxId').toUpperCase(),bank=entry('bank');
      if(!company||!bank||!/^[A-Z0-9]{15,20}$/.test(taxId))return formError(form,'请填写抬头、开户行及 15–20 位字母数字税号。');
      ok=write(SETTINGS,{...snapshot(),invoice:{company,taxId,bank,type:'13% 增值税专用发票'}});
    }else if(tab==='address'){
      const label=entry('label'),person=entry('person'),phone=entry('phone'),detail=entry('detail');
      if(!label||!person||!validPhone(phone)||detail.length<5)return formError(form,'请填写仓库、收货人、有效电话及详细地址。');
      const id=editAddress||app.newId();
      ok=cart.update(s=>{
        const address={id,label,person,phone,detail};
        if(editAddress&&!s.addresses.some(a=>a.id===editAddress))return false;
        if(editAddress)s.addresses=s.addresses.map(a=>a.id===id?address:a);
        else s.addresses.push(address);
        if(f.has('default')||!s.defaultAddressId)s.defaultAddressId=id;
        return true;
      });
    }
    if(ok){settings(tab);if(location.hash==='#account')app.refreshView();app.notify('设置已保存。');}
  }
  document.addEventListener('click',event=>{
    const n=event.target.closest('[data-open-wang],[data-contact-factory],[data-wang-contact],[data-wang-product],[data-wang-offer],[data-wang-accept],[data-p3-invoice-preview],[data-open-settings],[data-p3-setting],[data-addr-edit],[data-addr-default],[data-addr-remove],[data-addr-delete-confirm],[data-p3-reset],[data-p3-reset-confirm]');
    if(!n)return;
    if(n.hasAttribute('data-open-wang')){openChat();return;}
    if(n.dataset.contactFactory){openChat({factory:data.factoryById[n.dataset.contactFactory],product:data.goods.find(p=>p.id===n.dataset.contactProduct)});return;}
    if(n.dataset.wangContact){openChat({factory:data.factoryById[n.dataset.wangContact]});return;}
    if(n.hasAttribute('data-wang-product')){send('',true);return;}
    if(n.hasAttribute('data-wang-offer')){if(offerSku)send('',false,offerSku);return;}
    if(n.dataset.wangAccept){acceptOffer(n.dataset.wangAccept);return;}
    if(n.hasAttribute('data-p3-invoice-preview')){app.phase4.invoice();return;}
    if(n.hasAttribute('data-open-settings')){settings('profile');return;}
    if(n.dataset.p3Setting){settings(n.dataset.p3Setting);return;}
    if(n.hasAttribute('data-addr-edit')){addrForm(n.dataset.addrEdit);return;}
    if(n.dataset.addrDefault){if(cart.update(s=>{if(!s.addresses.some(a=>a.id===n.dataset.addrDefault))return false;s.defaultAddressId=n.dataset.addrDefault;return true;}))settings('address');return;}
    if(n.dataset.addrRemove){
      app.openDialog('确认删除地址','<p>已提交的订单保留原收货地址快照。删除后，新订单将无法选中此仓库地址。</p><div class="actions"><button class="button orange" type="button" data-addr-delete-confirm="'+esc(n.dataset.addrRemove)+'">确认删除</button><button class="button" type="button" data-p3-setting="address">取消</button></div>');
      return;
    }
    if(n.dataset.addrDeleteConfirm){
      const id=n.dataset.addrDeleteConfirm;
      if(cart.update(s=>{s.addresses=s.addresses.filter(a=>a.id!==id);if(s.defaultAddressId===id)s.defaultAddressId=s.addresses[0]?.id||null;return true;}))settings('address');
      return;
    }
    if(n.hasAttribute('data-p3-reset')){
      app.openDialog('恢复出厂演示数据','<p>将清除本项目的本机商品上架、订单、收藏、地址、账号、询价和聊天记录，并重置演示数据。</p><div class="actions"><button class="button orange" type="button" data-p3-reset-confirm>确认恢复演示数据</button><button class="button" type="button" data-p3-setting="prefs">取消</button></div>');
      return;
    }
    try{
      for(const task of pending.keys())clearTimeout(task);
      pending.clear();
      storeKeys.forEach(key=>localStorage.removeItem(key));
      history.replaceState(null,'','#home');location.reload();
    }catch{app.notify('浏览器阻止了数据恢复。');}
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id==='p3-wang-send'){event.preventDefault();send(new FormData(form).get('message'));return;}
    if(form.dataset.p3SettingForm){event.preventDefault();saveSettings(form);}
  });
  document.addEventListener('change',event=>{
    const n=event.target,key=n.dataset.p3Pref;
    if(n.hasAttribute('data-wang-sku')){offerSku=n.value;return;}
    if(!key)return;
    const next=snapshot();next.prefs[key]=n.checked;
    if(!write(SETTINGS,next))n.checked=!n.checked;
    else app.notify('偏好已保存。');
  });
  dialog.addEventListener('close',()=>{if(!dialog.open)dialog.classList.remove('p3-chat-open');});
  window.addEventListener('storage',event=>{if(event.key===CHAT){updateBadge();if(dialog.open&&dialog.classList.contains('p3-chat-open')){draft=dialog.querySelector('#p3-chat-input')?.value||'';renderChat();}}});
  const seenExceptions=new Set();
  function checkExceptions(){
    if(!snapshot().prefs.shipping)return;
    const o=cart.getState().orders.find(order=>order.logistics?.exception&&!seenExceptions.has(order.id));
    if(o){seenExceptions.add(o.id);app.notify('物流异常：'+o.id+' · '+o.logistics.exception);}
  }
  window.addEventListener('storage',event=>{if(event.key==='supply-desk-commerce.v2')checkExceptions();});
  app.openSupplierChat=openChat;
  app.settings={snapshot,open:settings,checkExceptions};
  updateBadge();checkExceptions();
})();
