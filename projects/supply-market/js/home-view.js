(() => {
  'use strict';
  const app=window.SupplyDesk;
  const {categories,goods}=app.data;
  const categoryName=Object.fromEntries(categories.map(({id,name})=>[id,name]));
  const nf=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
  const num=value=>nf.format(value);
  const money=value=>'¥'+num(value);
  const esc=value=>String(value??'').replace(/[&<>"']/g,letter=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[letter]));
  const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const words=query=>String(query||'').normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=(attributes,query)=>{
    const haystack=attributes.join(' ').normalize('NFKC').toLowerCase();
    return words(query).every(token=>haystack.includes(token));
  };
  function highlight(text,query) {
    const tokens=Array.from(new Set(words(query))).sort((a,b)=>b.length-a.length);
    if(!tokens.length) return esc(text);
    const pattern=new RegExp('('+tokens.map(token=>token.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')).join('|')+')','giu');
    return String(text).split(pattern).map((piece,index)=>index%2?'<mark>'+esc(piece)+'</mark>':esc(piece)).join('');
  }
  const low=product=>product.prices.at(-1).price;
  const tags=values=>values.map(([label,accent=false])=>'<span class="tag'+(accent?' accent':'')+'">'+esc(label)+'</span>').join('');
  const button=(label,action,attrs='',classes='')=>'<button type="button" class="button '+classes+'" data-action="'+action+'" '+attrs+'>'+esc(label)+'</button>';
  function art(subject, variant=0) {
    const photos = typeof subject==='string' ? app.data.photos[subject] : subject?.photos;
    const photo = photos?.[variant];
    const label = typeof subject==='object' ? subject.name : '';
    if (!photo) return '<span class="art p4-photo-empty">暂无实拍图</span>';
    return '<span class="art p4-photo"><img src="'+esc(photo.path)+'" alt="'+esc(label||photo.title)+'" loading="lazy" decoding="async"></span>';
  }
  function photoCredit(photo) {
    return '<a href="'+esc(photo.source)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.title)+'</a> · '+esc(photo.author)+' · '+(photo.license_url?'<a href="'+esc(photo.license_url)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.license)+'</a>':esc(photo.license)) + (photo.modified?' · '+esc(photo.modified):'');
  }
  const categoryOptions=()=>'<option value="">全部类目</option>'+categories.map(({id,name})=>'<option value="'+id+'">'+name+'</option>').join('');
  const banners=[
    {label:'从产业带直接采购',title:'把工厂货源<br>放进采购清单',text:'查看阶梯报价、起批门槛与供应商档案。先选规格，再比成本。',action:'浏览全行业货盘',target:'catalog',key:'',shape:'carton'},
    {label:'源头制造商查询',title:'先看产能，<br>再谈定制',text:'对照厂房、员工规模和 OEM / ODM 能力，缩短询价路径。',action:'查看源头工厂',target:'channel',key:'factories',shape:'chip'},
    {label:'小批量试单',title:'轻库存选品，<br>从一件发货开始',text:'将一件代发和起批量一起筛选，适合测试新款和补货。',action:'筛出一件代发',target:'catalog',key:'drop',shape:'case'}
  ];
  const ranks=[['hot','必采爆款榜'],['market','市场爆款认证'],['new','人气新品榜'],['trend','黑马趋势新品']];
  function home(container,state) {
    container.innerHTML='<div class="lobby"><aside class="panel categories" aria-label="一级类目"><h2>全部行业 <span class="small muted tnum">16</span></h2><div class="category-list">'+
      categories.map(category=>'<div class="category-row" data-category-row="'+category.id+'"><button type="button" class="category-pick" data-action="category" data-key="'+category.id+'"><span class="category-icon" aria-hidden="true">'+category.icon+'</span><span>'+category.name+'</span></button><button type="button" class="category-expand" data-action="submenu" data-key="'+category.id+'" aria-expanded="false" aria-controls="category-'+category.id+'" aria-label="展开'+category.name+'">›</button><div class="submenu" id="category-'+category.id+'"><h3>'+category.name+'</h3><p class="small muted">二级货源</p><div class="actions">'+category.children.map(child=>button(child,'subcategory','data-key="'+category.id+'" data-query="'+esc(child)+'"','soft')).join('')+'</div></div></div>').join('')+
      '</div></aside><div class="center-lobby"><div class="carousel" id="carousel" aria-label="采购专题轮播"></div><div class="shortcuts">'+
      '<button type="button" class="panel shortcut" data-action="channel" data-key="factories"><span class="shortcut-mark">'+icon('factory')+'</span><span><b>必采好店</b><small>查工厂和主营类目</small></span>'+icon('arrow')+'</button>'+
      '<button type="button" class="panel shortcut" data-action="channel" data-key="sample"><span class="shortcut-mark">'+icon('bolt')+'</span><span><b>闪电拿样</b><small>找低起批货源</small></span>'+icon('arrow')+'</button>'+
      '</div></div><aside class="panel buyer-panel" id="buyer-panel"></aside></div>'+
      '<section class="section panel rank-panel" aria-label="商机选品"><div class="rankbar"><h2>商机选品</h2><div class="rank-tabs" role="tablist" aria-label="榜单类型">'+ranks.map(([key,name])=>'<button type="button" role="tab" id="rank-'+key+'" aria-controls="rank-results" aria-selected="false" tabindex="-1" data-action="rank" data-key="'+key+'">'+name+'</button>').join('')+'</div></div><div class="rank-grid" id="rank-results" role="tabpanel" tabindex="0"></div></section>'+
      '<section id="catalog" class="section" aria-labelledby="catalog-title"><div class="section-heading"><div><h2 id="catalog-title">全行业货盘</h2><p>按类目、起批量、价格和供货条件一起筛选。</p></div><span class="tag">'+goods.length+' 款货源</span></div><div id="catalog-area"></div></section>';
    renderBanner(state.banner);renderBuyer(state);renderRank(state.rank);
    mountCatalog(document.getElementById('catalog-area'),{filters:state.filters,items:goods,query:''});
  }
  function renderBanner(index) {
    const container=document.getElementById('carousel');
    if(!container) return;
    const b=banners[index];
    container.innerHTML='<article class="banner b'+(index+1)+'"><p class="banner-kicker">'+b.label+'</p><h2>'+b.title+'</h2><p class="copy">'+b.text+'</p>'+
      button(b.action,b.target,'data-key="'+b.key+'"','orange')+'<div class="banner-art">'+art('B0'+(index+1))+'</div></article>'+
      '<div class="carousel-controls"><div class="dots">'+banners.map((_,i)=>'<button type="button" data-action="banner" data-key="'+i+'" aria-label="专题 '+(i+1)+'" aria-pressed="'+(i===index)+'">'+(i+1)+'</button>').join('')+'</div><div class="carousel-arrows"><button type="button" data-action="banner-prev" aria-label="上一专题">←</button><button type="button" data-action="banner-next" aria-label="下一专题">→</button></div></div>';
  }
  function renderBuyer(state) {
    const buyer=document.getElementById('buyer-panel');
    if(!buyer) return;
    buyer.innerHTML='<div class="buyer-heading"><span class="shortcut-mark">'+icon('user')+'</span><div><h2>'+esc(state.account?.name||'买家数字工作台')+'</h2><p>'+ (state.role==='seller'?'当前为卖家角色':'采购订单与供应商')+'</p></div></div>'+
      '<div class="buyer-status"><div><b class="tnum">0</b><span>待付款</span></div><div><b class="tnum">0</b><span>待收货</span></div><div><b class="tnum">'+state.saved.length+'</b><span>进货单</span></div></div>'+
      '<div class="credit-box"><span>诚e赊 · 演示可用额度</span><b class="tnum">¥20,000</b></div>'+
      '<div class="work-links"><button type="button" data-action="catalog" data-key="credit">'+icon('box')+'查看可诚e赊货源</button><button type="button" data-action="ai">'+icon('spark')+'AI 数字经营</button><a href="#account">'+icon('user')+' '+(state.role==='seller'?'卖家工作台':'我的阿里')+'</a></div>'+
      '<p class="buyer-demo">工作台数据为本地示例。</p>';
  }
  function rankProduct(product,key) {
    const label=key==='trend'?'下游周销增长 '+product.weekGrowth+'%':key==='market'?'市场认证 · '+num(product.monthly)+' 月成交':key==='new'?'新品 · '+product.moq+product.unit+'起批':'月成交 '+num(product.monthly)+' '+product.unit;
    return '<button type="button" class="rank-item" data-action="product" data-key="'+product.id+'">'+art(product)+'<div><strong>'+esc(product.name)+'</strong><span>'+label+'</span></div></button>';
  }
  function renderRank(key,focus=false) {
    const panel=document.getElementById('rank-results');
    if(!panel) return;
    const selected=goods.filter(product=>product.rankMembership[key]);
    selected.sort((a,b)=>key==='trend'?b.weekGrowth-a.weekGrowth:b.monthly-a.monthly);
    panel.innerHTML=selected.slice(0,4).map(product=>rankProduct(product,key)).join('');
    panel.setAttribute('aria-labelledby','rank-'+key);
    document.querySelectorAll('.rank-tabs [role=tab]').forEach(tab=>{
      const active=tab.dataset.key===key;
      tab.setAttribute('aria-selected',active);tab.tabIndex=active?0:-1;
      if(active&&focus) tab.focus({preventScroll:true});
    });
  }
  function goodCard(product,query='',compare=false) {
    const stock=compare?'首档 '+money(product.prices[0].price):'月成交 '+num(product.monthly);
    return '<article class="panel good" data-product-id="'+product.id+'"><button type="button" class="goods-picture" data-action="product" data-key="'+product.id+'" aria-label="查看'+esc(product.name)+'">'+art(product)+'<span class="factory-label '+(product.factoryTag==='超级工厂'?'super':'')+'">'+product.factoryTag+'</span></button>'+
      '<div class="good-info"><button class="good-title" role="button" type="button" data-action="product" data-key="'+product.id+'">'+highlight(product.name,query)+'</button>'+
      '<p class="price">'+money(low(product))+' <small>/ '+product.unit+'起</small></p><div class="good-quantity tnum"><span>'+product.moq+product.unit+'起批</span><span>'+stock+'</span></div>'+
      '<div class="goods-tags">'+tags([[product.origin],...(product.drop?[['一件代发',true]]:[]),...(product.credit?[['诚e赊']]:[])])+'</div><button type="button" class="text-button good-factory" data-action="factory" data-key="'+product.factoryId+'">'+highlight(product.factoryName,query)+'</button></div></article>';
  }
  const filterDefaults=()=>({category:'',moq:'',min:'',max:'',drop:false,credit:false,super:false,sort:'default'});
  function filterGoods(items,filters,query='') {
    const numeric=['moq','min','max'].every(key=>filters[key]===''||(Number.isFinite(Number(filters[key]))&&Number(filters[key])>=0));
    if(!numeric || (filters.min!==''&&filters.max!==''&&Number(filters.min)>Number(filters.max))) return [];
    return items.filter(product=>
      (!filters.category||product.category===filters.category)&&
      (filters.moq===''||product.moq<=Number(filters.moq))&&
      (filters.min===''||low(product)>=Number(filters.min))&&
      (filters.max===''||low(product)<=Number(filters.max))&&
      (!filters.drop||product.drop)&&(!filters.credit||product.credit)&&(!filters.super||product.factoryTag==='超级工厂')&&
      matches([product.name,product.origin,product.factoryName,product.factoryTag,categoryName[product.category],...product.keywords,...product.skus.map(sku=>sku.name)],query)
    ).sort((a,b)=>{
      if(filters.sort==='price')return low(a)-low(b);
      if(filters.sort==='sales')return b.monthly-a.monthly;
      if(filters.sort==='moq')return a.moq-b.moq;
      return 0;
    });
  }
  function mountCatalog(root,context) {
    root.innerHTML='<div class="panel catalog-head"><div class="filters" aria-label="货源组合筛选"><label><span>一级类目</span><select data-filter="category" aria-label="一级类目">'+categoryOptions()+'</select></label>'+
      '<label><span>最高起批量</span><input type="number" min="0" step="1" data-filter="moq" placeholder="不限"></label><label><span>最低单价</span><input type="number" min="0" step="0.01" data-filter="min" placeholder="¥ 不限"></label><label><span>最高单价</span><input type="number" min="0" step="0.01" data-filter="max" placeholder="¥ 不限"></label>'+
      '<div class="restrictions">'+[['drop','一件代发'],['credit','诚e赊'],['super','超级工厂']].map(([key,label])=>'<label class="check"><input type="checkbox" data-filter="'+key+'">'+label+'</label>').join('')+button('重置筛选','reset-filters')+'</div></div>'+
      '<p class="filter-error" data-filter-error role="alert" hidden></p></div><div class="catalog-meta"><p data-count aria-live="polite"></p><label>排序 <select data-filter="sort"><option value="default">综合</option><option value="price">最低价优先</option><option value="sales">月成交优先</option><option value="moq">低起批优先</option></select></label></div><div data-goods></div>';
    root.querySelectorAll('[data-filter]').forEach(control=>{
      const value=context.filters[control.dataset.filter];
      if(control.type==='checkbox') control.checked=value;
      else control.value=value;
    });
    renderCatalog(root,context);
  }
  function renderCatalog(root,{filters,items,query='',compare=false}) {
    const itemsShown=filterGoods(items,filters,query);
    const error=root.querySelector('[data-filter-error]');
    const incoherent=filters.min!==''&&filters.max!==''&&Number(filters.min)>Number(filters.max);
    const negative=['moq','min','max'].some(key=>filters[key]!==''&&(!Number.isFinite(Number(filters[key]))||Number(filters[key])<0));
    error.hidden=!(incoherent||negative);
    if(!error.hidden) error.textContent=incoherent?'最低单价须小于或等于最高单价。':'请填写非负的数量或价格。';
    root.querySelector('[data-count]').textContent='显示 '+itemsShown.length+' 款货源 · 价格按阶梯最低价筛选';
    const grid=root.querySelector('[data-goods]');
    grid.className=itemsShown.length?'goods-grid':'panel empty';
    grid.innerHTML=itemsShown.length?itemsShown.map(item=>goodCard(item,query,compare)).join(''):
      '<h3>没有符合条件的货源</h3><p>调整关键词、起批量或单价再查看。</p><div class="actions">'+button('重置筛选','reset-filters')+'</div>';
  }
  app.ui={num,money,esc,icon,words,matches,highlight,art,photoCredit,button,tags,low,categoryName,filterDefaults};
  app.home={render:home,banner:renderBanner,buyer:renderBuyer,rank:renderRank,bannerCount:banners.length,rankKeys:ranks.map(pair=>pair[0]),mountCatalog,renderCatalog,filterGoods};
})();
