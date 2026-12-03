(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {data,ui,home}=app;
  const {num,money,esc,icon,matches,highlight,art,button,tags,low,categoryName,filterDefaults}=ui;
  const $=id=>document.getElementById(id);
  const view=$('app-view');
  const dialog=$('app-dialog');
  const input=$('search-field');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const searchTypes={goods:['找货源','输入商品、类目、产地或工厂关键词'],factories:['找工厂','输入工厂、产业带、主营类目或 OEM / ODM'],requests:['找求购','输入采购关键词、品类或地区']};
  const channels=[
    ['home','首页'],['factories','找工厂'],['dropship','一件代发'],['crossborder','跨境专供'],['industrial','工业品'],
    ['custom','哇噢定制'],['sample','闪电拿样'],['selected','严选好物'],['subsidy','百亿补贴'],['flash','闪购直供'],['preferred','必采好店'],['purchase','进货单'],['account','我的阿里 / 卖家工作台']
  ];
  const channelNames=Object.fromEntries(channels);
  const mountable=new Set([...Object.keys(channelNames),'product','orders','rfq']);
  const examples={
    scissors:{name:'剪刀',art:'scissors'},
    nails:{name:'美甲',art:'nails'},
    cap:{name:'帽子',art:'cap'},
    glue:{name:'胶粘剂',art:'glue'}
  };
  const productMap=Object.fromEntries(data.goods.map(product=>[product.id,product]));
  const KEY='supply-desk-phase1.v1';
  let local={};
  try {local=JSON.parse(localStorage.getItem(KEY)||'{}')||{};} catch { /* File browsers may disable storage. */ }
  const initialFilters=filterDefaults();
  const state={page:null,hash:'',searchType:'goods',filters:initialFilters,homeFilters:initialFilters,
    banner:0,rank:'hot',role:local.role==='seller'?'seller':'buyer',
    saved:Array.isArray(local.saved)?Array.from(new Set(local.saved.filter(id=>Object.hasOwn(productMap,id)))):[],
    account:typeof local.account?.name==='string'?{name:local.account.name.slice(0,30)}:null};
  const renderers=new Map();
  let currentCatalog=null;
  let toastTimer;
  let isComposing=false;

  // Phase 2 can mount a view by calling registerChannel(route, render).
  // A renderer receives the view element and a context with state, data, and routing helpers.
  app.registerChannel=(key,render)=>{
    if(!mountable.has(key)||typeof render!=='function') return false;
    renderers.set(key,render);
    if(state.page?.type===key) renderView();
    return true;
  };

  function persist() {
    try {localStorage.setItem(KEY,JSON.stringify({role:state.role,saved:state.saved,account:state.account}));}
    catch { /* Lists remain usable in the current tab. */ }
  }
  function notify(message) {
    clearTimeout(toastTimer);
    const toast=$('toast');
    toast.textContent=message;
    toast.hidden=false;
    toastTimer=setTimeout(()=>{toast.hidden=true;},2450);
  }
  app.role=()=>state.role;
  app.refreshView=()=>renderView();
  app.newId=()=>((typeof crypto.randomUUID==='function'?crypto.randomUUID().replace(/-/g,''):Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('')).slice(0,12).toUpperCase());
  function changeRole(role,enter=false){
    state.role=role==='seller'?'seller':'buyer';
    persist();identity();home.buyer(state);app.cart?.refreshBadge();
    if(enter)navigate('#account',{force:true});
    else if(state.page.type==='account')renderView();
    notify(state.role==='seller'?'已切换到卖家工作台':'已切换到买家采购端');
  }
  function identity() {
    $('login-entry').textContent=state.account?.name||'本地登录';
    $('role-switch').value=state.role;
    document.querySelectorAll('[data-role-toggle]').forEach(b=>{b.textContent=state.role==='seller'?'卖家工作台 ⇄ 买家采购端':'买家采购端 ⇄ 卖家工作台';});
  }
  function title(titleText,detail='') {
    return '<div class="section-heading"><div><h1 id="view-title">'+titleText+'</h1>'+(detail?'<p>'+esc(detail)+'</p>':'')+'</div></div>';
  }
  function resultTitle(head,description) {
    return '<div class="panel result-heading"><p class="crumb"><a href="#home">首页</a> / 搜索与筛选</p>'+title(head,description)+'</div>';
  }
  function resetOrOpen(key) {
    const defaults=filterDefaults();
    if(key==='drop') defaults.drop=true;
    if(key==='credit') defaults.credit=true;
    if(key==='super') defaults.super=true;
    if(key==='sample') defaults.moq='12';
    if(key==='mro') defaults.category='mro';
    state.homeFilters=defaults;
    navigate('#home');
    state.filters=state.homeFilters;
    mountHomeCatalog();
    document.getElementById('catalog').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }
  function mountHomeCatalog() {
    currentCatalog={items:data.goods,filters:state.homeFilters,query:''};
    home.mountCatalog($('catalog-area'),currentCatalog);
  }
  function setFilter(control) {
    if(!currentCatalog||!(control.dataset.filter in currentCatalog.filters)) return;
    const key=control.dataset.filter;
    currentCatalog.filters[key]=control.type==='checkbox'?control.checked:control.value;
    home.renderCatalog($('catalog-area'),currentCatalog);
  }
  function resetFilterControls() {
    if(!currentCatalog) return;
    Object.assign(currentCatalog.filters,filterDefaults());
    home.mountCatalog($('catalog-area'),currentCatalog);
    $('catalog-area').querySelector('[data-filter=category]')?.focus({preventScroll:true});
  }
  function searchHash(type,query) {
    return '#search/'+type+'/'+encodeURIComponent(query.trim().slice(0,100));
  }
  function readHash(value) {
    const parts=(value||'#home').replace(/^#/,'').split('/');
    if(parts[0]==='search') {
      let query='';
      try {query=decodeURIComponent(parts.slice(2).join('/')).slice(0,100);} catch { /* Malformed hashes show the default search list. */ }
      if(parts[1]==='photo'&&Object.hasOwn(examples,query)) return {type:'photo',query};
      return {type:'search',mode:Object.hasOwn(searchTypes,parts[1])?parts[1]:'goods',query};
    }
    if(parts[0]==='product')return {type:'product',key:parts[1]||''};
    return {type:mountable.has(parts[0])?parts[0]:'home'};
  }
  function navigate(hash,{replace=false,force=false,scroll=true,preserveInput=false}={}) {
    if(!force&&hash===state.hash) return;
    const previous=state.page;
    const next=readHash(hash);
    if(next.type==='home') state.filters=state.homeFilters;
    else if(next.type!=='search'||previous?.type!=='search'||previous?.mode!==next.mode) state.filters=filterDefaults();
    state.page=next;
    state.hash=hash;
    if(location.hash!==hash) {
      try {history[replace?'replaceState':'pushState'](null,'',hash);}
      catch {location.hash=hash;}
    }
    if(next.type==='search') {
      state.searchType=next.mode;
      if(!preserveInput&&input.value!==next.query) input.value=next.query;
    } else if(next.type==='photo') {
      state.searchType='goods';
      input.value='';
    } else {
      state.searchType=next.type==='factories'?'factories':'goods';
      input.value='';
    }
    updateSearch();
    renderView();
    if(scroll) window.scrollTo({top:0,behavior:'instant'});
  }
  app.navigate=(hash)=>navigate(hash);
  function updateSearch() {
    input.placeholder=searchTypes[state.searchType][1];
    document.querySelectorAll('[data-search-type]').forEach(tab=>tab.setAttribute('aria-pressed',tab.dataset.searchType===state.searchType));
    document.querySelector('[data-action=clear-search]').hidden=!input.value;
    document.querySelectorAll('#channels a').forEach(a=>{
      if(a.hash==='#'+state.page?.type) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
  }
  function showSearch({replace=false,force=false,scroll=true,preserveInput=false}={}) {
    const query=input.value.trim().slice(0,100);
    navigate(searchHash(state.searchType,query),{replace,force,scroll,preserveInput});
  }
  function renderFactories(query='') {
    const found=data.factories.filter(factory=>{
      const categories=factory.categories.flatMap(key=>[categoryName[key],...(data.categories.find(item=>item.id===key)?.children||[])]);
      const catalog=data.goods.filter(product=>product.factoryId===factory.id).flatMap(product=>[product.name,...product.keywords]);
      return matches([factory.name,factory.region,...factory.services,factory.summary,...categories,...catalog],query);
    });
    const html=found.map(factory=>{
      const metrics=[['厂房面积',num(factory.area)+' m²'],['员工人数',num(factory.employees)+' 人'],['成立年限',factory.years+' 年'],['年交易额',num(factory.turnoverWan)+' 万']];
      return '<article class="panel factory-card" data-factory-id="'+factory.id+'">'+tags([[factory.region],...factory.services.map(service=>[service,true])])+
        '<h3>'+highlight(factory.name,query)+'</h3><p>'+highlight(factory.summary,query)+'</p><div class="p4-factory-photo">'+art(factory)+'</div><dl class="factory-data tnum">'+metrics.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
        '<p>主营 '+factory.categories.map(key=>highlight(categoryName[key],query)).join(' · ')+'</p><div class="actions">'+'<button class="button soft" data-p4-audit="'+factory.id+'" type="button">深度验厂 / 工商验资</button>'+button('看该厂货源','factory-goods','data-key="'+factory.id+'"')+'</div></article>';
    }).join('');
    view.innerHTML=resultTitle(query?'工厂搜索 · '+highlight(query,query):'找工厂','显示 '+found.length+' 家源头工厂 · 面积、产能与代工方式为演示档案。')+
      (html?'<div class="factories-grid">'+html+'</div>':empty('没有匹配工厂','试试产业带、工厂名或 OEM / ODM。'));
  }
  function renderRequests(query='') {
    const list=data.inquiries.filter(item=>matches([item.name,item.region,categoryName[item.category],...item.keywords],query));
    const items=list.map(item=>'<article class="panel" data-request-id="'+item.id+'"><div><h3>'+highlight(item.name,query)+'</h3><p class="small muted">'+highlight(item.region,query)+' · '+categoryName[item.category]+'</p></div><span class="tag accent">采购 '+num(item.qty)+' '+item.unit+'</span></article>').join('');
    view.innerHTML=resultTitle(query?'求购搜索 · '+highlight(query,query):'找求购','显示 '+list.length+' 条采购意向示例。')+
      (items?'<div class="request-list">'+items+'</div>':empty('没有匹配求购','调整名称、品类或地区。'));
  }
  function empty(header,detail) {
    return '<div class="panel empty"><h3>'+esc(header)+'</h3><p>'+esc(detail)+'</p><div class="actions"><a class="button soft" href="#home">返回采购首页</a></div></div>';
  }
  function priceComparison(items) {
    return '<div class="panel pad section"><div class="section-heading"><div><h2>同组价格对比</h2><p>按各自单位展示三个采购量档位。</p></div></div><table class="tier-table tnum" aria-label="同组货源价格对比"><thead><tr><th>货源</th><th>首档</th><th>中档</th><th>批量档</th></tr></thead><tbody>'+
      items.map(product=>'<tr><td><button type="button" class="text-button" data-action="product" data-key="'+product.id+'">'+esc(product.name)+'</button></td>'+
        product.prices.map(tier=>'<td>'+num(tier.min)+product.unit+'起<br><b>'+money(tier.price)+'</b></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function renderGoods(query='',photo=null) {
    const items=photo?data.goods.filter(product=>product.imageGroup===photo):data.goods;
    const heading=photo?'以图搜款 · '+examples[photo].name:query?'货源搜索 · '+highlight(query,query):'找货源';
    const subtitle=photo?'按内置样例在本地匹配货源，支持对比阶梯价格。':'搜索商品名称、工厂、产地及 SKU，支持组合筛选。';
    view.innerHTML=resultTitle(heading,subtitle)+'<div id="catalog-area"></div>'+(photo?priceComparison(items):'');
    currentCatalog={items,filters:state.filters,query,compare:Boolean(photo)};
    home.mountCatalog($('catalog-area'),currentCatalog);
  }
  function accountShell() {
    return '<section class="panel channel-shell">'+title(state.role==='seller'?'卖家工作台':'我的阿里','账号和进货进度为本地演示。订单与经营模块保留下一期扩展接口。')+
      '<p>当前身份 '+esc(state.account?.name||'访客')+' · '+(state.role==='seller'?'卖家':'买家')+'</p><div class="actions">'+
      button(state.account?'账户设置':'本地登录','login','','soft')+'<a class="button" href="#purchase">查看进货单（'+(app.cart?.getState().cart.reduce((n,line)=>n+line.qty,0)||0)+'）</a><a class="button" href="#orders">订单中心</a></div></section>';
  }
  function renderView() {
    currentCatalog=null;
    const {type,mode,query}=state.page;
    if(type==='search'){
      if(mode==='factories') renderFactories(query);
      else if(mode==='requests') renderRequests(query);
      else renderGoods(query);
    } else if(type==='photo') renderGoods('',query);
    else if(renderers.has(type)) renderers.get(type)(view,{state,route:state.page,data,ui,navigate});
    else if(type==='home'){home.render(view,state);currentCatalog={items:data.goods,filters:state.filters,query:''};}
    else if(type==='factories')renderFactories();
    else if(type==='account')view.innerHTML=accountShell();
    else view.innerHTML=empty('频道加载中','如页面未更新，请确认项目文件完整。');
    app.cart?.refreshBadge();
  }
  function openDialog(heading,content,actions='') {
    dialog.classList.remove('p3-chat-open');
    dialog.innerHTML='<div class="row dialog-head"><h2 id="dialog-title">'+esc(heading)+'</h2><button class="button" type="button" aria-label="关闭弹窗" data-action="close">'+icon('close')+'</button></div><div class="dialog-body">'+content+'</div>'+(actions?'<div class="dialog-actions">'+actions+'</div>':'');
    if(!dialog.open) dialog.showModal();
    dialog.querySelector('[data-action=close]').focus({preventScroll:true});
  }
  app.openDialog=openDialog;
  app.notify=notify;
  function openPhoto() {
    const samples=Object.entries(examples).map(([key,value])=>'<button class="button photo-sample" type="button" data-action="photo-example" data-key="'+key+'">'+art(data.goods.find(product=>product.imageGroup===key && product.photos?.length))+'<span>'+value.name+'</span></button>').join('');
    openDialog('1688 以图搜款 · 模拟','<p class="small muted">选一张示例图，在本地查看同组货源与价格对比。</p><div class="photo-samples">'+samples+'</div>');
  }
  function openFactory(key) {
    const f=data.factoryById[key];
    if(!f) return;
    const facts=[['厂房面积',num(f.area)+' m²'],['员工人数',num(f.employees)+' 人'],['成立年限',f.years+' 年'],['年交易额',num(f.turnoverWan)+' 万']];
    openDialog('源头工厂档案','<h3>'+esc(f.name)+'</h3><p class="small muted">'+esc(f.region)+' · '+esc(f.summary)+'</p><dl class="factory-data tnum">'+facts.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+
      '</dl><p><b>代工模式</b> '+esc(f.services.join(' / '))+'</p><p><b>主营类目</b> '+f.categories.map(key=>esc(categoryName[key])).join(' · ')+'</p><p class="card-note">该档案为内置示例。</p>',button('查看该厂货源','factory-goods','data-key="'+key+'"','orange'));
  }
  function openLogin() {
    const logout=state.account?button('退出登录','logout','',''):'';
    openDialog('本地演示登录','<form id="local-login" class="field"><label>采购昵称<input name="name" required maxlength="30" placeholder="例如，周采购" value="'+esc(state.account?.name)+'"></label><p class="card-note">昵称保存在本机，仅用于演示工作台角色。</p><div class="actions"><button class="button orange" type="submit">保存并进入工作台</button>'+logout+'</div></form>');
  }
  function closeSubmenus(except=null) {
    document.querySelectorAll('.category-row.open').forEach(row=>{
      if(row!==except){
        row.classList.remove('open');
        row.querySelector('.category-expand').setAttribute('aria-expanded','false');
      }
    });
  }
  function openCategory(key) {
    closeSubmenus();
    state.homeFilters.category=key;
    mountHomeCatalog();
    $('catalog').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }
  function setBanner(index,focusAction) {
    state.banner=(index+home.bannerCount)%home.bannerCount;
    home.banner(state.banner);
    const selector=focusAction==='banner'?'[data-action=banner][data-key="'+state.banner+'"]':'[data-action="'+focusAction+'"]';
    $('carousel').querySelector(selector)?.focus({preventScroll:true});
  }

  $('channels').innerHTML=channels.map(([id,label])=>'<a href="#'+id+'">'+esc(label)+'</a>').join('')+'<button type="button" class="text-button p3-role" data-role-toggle></button>';
  identity();
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-role-toggle]')){changeRole(state.role==='seller'?'buyer':'seller',true);return;}
    const link=event.target.closest('a[href^="#"]');
    if(link&&link.hash!=='#app-view'&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey) {
      event.preventDefault();
      if(dialog.open)dialog.close();
      navigate(link.hash,{force:link.hash==='#home'});
      return;
    }
    const type=event.target.closest('[data-search-type]');
    if(type){
      state.searchType=type.dataset.searchType;
      showSearch({force:true});
      input.focus({preventScroll:true});
      return;
    }
    const quick=event.target.closest('[data-keyword]');
    if(quick){
      state.searchType='goods';input.value=quick.dataset.keyword;showSearch({force:true});return;
    }
    const control=event.target.closest('[data-action]');
    if(!control){if(!event.target.closest('.category-row'))closeSubmenus();return;}
    const {action,key,query}=control.dataset;
    switch(action){
      case 'channel': navigate('#'+(key==='factories'&&control.classList.contains('shortcut')?'preferred':key));break;
      case 'catalog': resetOrOpen(key);break;
      case 'close': dialog.close();break;
      case 'login': openLogin();break;
      case 'logout':
        state.account=null;persist();identity();dialog.close();home.buyer(state);app.cart?.refreshBadge();if(state.page.type==='account')renderView();break;
      case 'photo': openPhoto();break;
      case 'photo-example': dialog.close();navigate('#search/photo/'+key,{force:true});break;
      case 'clear-search': input.value='';showSearch({force:true});input.focus({preventScroll:true});break;
      case 'category': openCategory(key);break;
      case 'subcategory':
        closeSubmenus();
        state.searchType='goods';input.value=query;showSearch({force:true});
        state.filters.category=key;
        home.mountCatalog($('catalog-area'),currentCatalog);
        break;
      case 'submenu': {
        const row=control.closest('.category-row');
        closeSubmenus(row);
        control.setAttribute('aria-expanded',row.classList.toggle('open'));
        break;
      }
      case 'banner': setBanner(Number(key),action);break;
      case 'banner-prev': setBanner(state.banner-1,action);break;
      case 'banner-next': setBanner(state.banner+1,action);break;
      case 'rank': state.rank=key;home.rank(key,true);break;
      case 'reset-filters': resetFilterControls();break;
      case 'product': if(dialog.open)dialog.close();navigate('#product/'+encodeURIComponent(key));break;
      case 'factory': openFactory(key);break;
      case 'factory-goods':
        dialog.close();state.filters=filterDefaults();state.searchType='goods';input.value=data.factoryById[key].name;showSearch({force:true});break;
      case 'ai':
        openDialog('AI 数字经营','<p>经营助手入口已挂载。当前可查看工厂档案与采购热度，可按类目和起批量筛选货源。</p>',button('关闭','close','','soft'));break;
    }
  });
  document.addEventListener('keydown',event=>{
    const tab=event.target.closest('.rank-tabs [role=tab]');
    if(tab && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
      const keys=home.rankKeys;
      const i=keys.indexOf(tab.dataset.key);
      const next=event.key==='Home'?0:event.key==='End'?keys.length-1:(i+(event.key==='ArrowRight'?1:-1)+keys.length)%keys.length;
      event.preventDefault();state.rank=keys[next];home.rank(state.rank,true);
    }
    if(event.key==='Escape'&&!dialog.open){
      const inside=event.target.closest('.category-row.open');
      closeSubmenus();
      inside?.querySelector('.category-expand').focus();
    }
  });
  $('global-search').addEventListener('submit',event=>{event.preventDefault();showSearch({force:true});});
  input.addEventListener('compositionstart',()=>{isComposing=true;});
  input.addEventListener('compositionend',()=>{isComposing=false;showSearch({replace:state.page.type==='search',scroll:state.page.type!=='search',preserveInput:true});});
  input.addEventListener('input',event=>{if(!isComposing&&!event.isComposing)showSearch({replace:state.page.type==='search',scroll:state.page.type!=='search',preserveInput:true});});
  view.addEventListener('change',event=>{if(event.target.matches('select[data-filter], input[type=checkbox][data-filter]'))setFilter(event.target);});
  view.addEventListener('input',event=>{if(event.target.matches('input[type=number][data-filter]'))setFilter(event.target);});
  $('role-switch').addEventListener('change',event=>changeRole(event.target.value));
  dialog.addEventListener('submit',event=>{
    if(event.target.id!=='local-login')return;
    event.preventDefault();
    const name=String(new FormData(event.target).get('name')||'').trim();
    if(!name){event.target.querySelector('input').focus();return;}
    state.account={name};persist();identity();dialog.close();home.buyer(state);app.cart?.refreshBadge();
    if(state.page.type==='account')renderView();
    notify('本地演示登录成功');
  });
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  addEventListener('hashchange',()=>navigate(location.hash||'#home'));
  addEventListener('popstate',()=>navigate(location.hash||'#home'));
  navigate(location.hash||'#home',{replace:true});
})();
