(() => {
  'use strict';
  const app = window.SupplyDesk;
  const {esc, num} = app.ui;
  const profiles = [
    ['邵维','激光切割机 × 4 台','12,000 件'], ['梁皓','自动灌装机 × 3 台','18,000 瓶'],
    ['唐嘉','真空行星搅拌机 × 4 台','9,600 支'], ['许鹤','四色柔印机 × 2 台','32,000 箱'],
    ['谢宜','精密注塑机 × 6 台','20,000 套'], ['顾平','电脑平缝机 × 42 台','5,200 件'],
    ['范棠','电气安规测试台 × 8 套','6,800 台'], ['苏黎','剑杆织机 × 24 台','8,500 条'],
    ['孟程','数控车床 × 8 台','14,000 件'], ['韩易','SMT 贴片线 × 3 条','24,000 件'],
    ['林岳','自动称重分装线 × 4 条','11,000 份'], ['温宁','全电动注塑机 × 10 台','19,000 套']
  ];
  const tabs = ['工商验资与信用核验','车间实景与核心设备','质检与体系认证'];
  const money = cents => '¥'+(cents/100).toFixed(2);
  let audit = null;
  let lastTab = 0;

  function busy(button, task, delay=420) {
    if (!button || button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy','true');
    setTimeout(() => {
      try { task(); }
      finally { button.removeAttribute('aria-busy'); button.disabled = false; }
    },delay);
  }
  function table(rows) {
    return '<table class="tier-table p4-facts"><tbody>'+rows.map(([key,value]) => '<tr><th scope="row">'+esc(key)+'</th><td>'+esc(value)+'</td></tr>').join('')+'</tbody></table>';
  }
  function factoryCard(factory, index=0) {
    const n = Number(factory.id.slice(1));
    const [person, equipment, capacity] = profiles[n-1];
    const capital = [2000,1200,3500,1600,800,2300,5000,2800,3600,3200,1500,2600][n-1];
    const paid = n%4 ? capital : capital-600;
    const certs = certificates(factory);
    const pictures = factory.photos;
    const content = [
      '<div class="p4-seal">演示核验 · 档案已查阅</div>'+table([
        ['统一社会信用代码（样例）','000000DEMO'+String(n).padStart(8,'0')], ['成立日期（样例）',(new Date().getFullYear()-factory.years)+'-06-12'],
        ['企业法人（虚构）',person], ['参保人数（样例）',Math.floor(factory.employees*.86)+' 人'],
        ['注册 / 实缴资本',num(capital)+' 万元 / '+num(paid)+' 万元 · '+(capital===paid?'样例全额实缴':'样例部分实缴')],
        ['诚意保障金冻结余额（样例）','¥'+num(25000+n*5000)], ['近 90 天纠纷率（样例）',n%2?'0.02%':'0.06%'], ['准时履约率（样例）',n%2?'98.6%':'97.8%']
      ]),
      (pictures.length?'<div class="p4-workshop">'+pictures.map(photo => '<figure><img src="'+esc(photo.path)+'" alt="'+esc(photo.title)+'"><figcaption>'+app.ui.photoCredit(photo)+'</figcaption></figure>').join('')+'</div>':'<p class="card-note">暂无已核对来源的车间照片。</p>')+
        '<p class="card-note">现场图片来自公开图库，用于展示行业场景。</p>'+table([['核心设备（样例）',equipment],['日均产能（样例）',capacity],['厂房面积（样例）',num(factory.area)+' m²']]),
      '<div class="p4-cert-grid">'+certs.map((cert,i) => '<button class="button p4-cert-tile" type="button" data-p4-cert="'+i+'"><b>'+esc(cert)+'</b><span>打开证书样张 →</span></button>').join('')+'</div>'
    ][index];
    audit = factory;
    lastTab = index;
    app.openDialog('深度验厂报告', '<div class="p4-report"><div class="p4-report-head"><div><span class="small muted">SUPPLIER AUDIT / 本地演示</span><h3>'+esc(factory.name)+'</h3><p>'+esc(factory.region)+' · '+esc(factory.summary)+'</p></div><span class="tag accent">档案样张</span></div><p class="card-note">工商、验资、履约及认证字段均为演示数据。未连接任何公示或认证机构。</p><div class="actions p4-tabs" role="tablist" aria-label="验厂报告内容">'+tabs.map((tab,i) => '<button class="button" type="button" role="tab" id="p4-audit-'+i+'" aria-controls="p4-audit-panel" aria-selected="'+(i===index)+'" tabindex="'+(i===index?0:-1)+'" data-p4-tab="'+i+'">'+esc(tab)+'</button>').join('')+'</div><section id="p4-audit-panel" role="tabpanel" aria-labelledby="p4-audit-'+index+'">'+content+'</section></div>');
  }
  function certificates(factory) {
    if (factory.id==='F02') return ['ISO 9001 质量管理体系','化妆品生产许可证'];
    if (factory.id==='F11') return ['ISO 9001 质量管理体系','食品生产许可证'];
    if (['F07','F10','F12'].includes(factory.id)) return ['ISO 9001 质量管理体系','CE / RoHS 出口认证'];
    return ['ISO 9001 质量管理体系','出厂质检记录'];
  }
  function certificate(index) {
    const name = certificates(audit)[index];
    app.openDialog('证书样张 · '+name,'<div class="p4-document"><p class="p4-watermark">DEMO</p><h3>'+esc(name)+'</h3>'+table([['受审单位',audit.name],['样张编号','SAMPLE-'+audit.id+'-0'+(index+1)],['文件状态','用于界面演示 · 无认证效力']])+'<div class="p4-seal red">样张专用章</div></div>','<button class="button" type="button" data-p4-tab="'+lastTab+'">返回验厂报告</button>');
  }
  function waybill(order) {
    const logistics = order.logistics;
    const origin = app.data.factoryById[order.items[0]?.factoryId]?.region || '工厂仓';
    const address = order.address || {};
    const key = String(logistics.waybill);
    const hash = [...key].reduce((n,c) => (Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
    const route = String(hash%1000).padStart(3,'0')+'–'+String((hash>>>9)%1000).padStart(3,'0')+' / DMO';
    const bars = Array.from({length:77},(_,i) => '<rect x="'+(i*4+8)+'" y="4" width="'+(1+((hash>>>(i%26))^(i*17))%3)+'" height="43"/>').join('');
    const cells = [];
    for (let y=0;y<25;y++) for (let x=0;x<25;x++) {
      const finder = [[0,0],[18,0],[0,18]].find(([a,b])=>x>=a&&x<a+7&&y>=b&&y<b+7);
      const edge = finder && Math.max(Math.abs(x-finder[0]-3),Math.abs(y-finder[1]-3));
      if (finder ? edge!==2 : ((Math.imul(x+hash,131) ^ Math.imul(y+17,977) ^ (x*y*59))&7)<3)
        cells.push('<rect x="'+(x+2)+'" y="'+(y+2)+'" width="1" height="1"/>');
    }
    app.openDialog('查看电子面单 · 演示','<div class="p4-document p4-waybill"><div class="row"><b>'+esc(logistics.carrier)+'</b><span class="tag">电子面单样张</span></div><strong class="p4-route tnum">'+route+'</strong>'+table([['寄件网点',origin+' · 演示出库网点'],['收件网点',String(address.region||address.city||address.label||'收货地')+' · 演示分拨网点'],['关联订单',order.id]])+'<div class="p4-codes"><div><svg viewBox="0 0 324 52" role="img" aria-label="示意条形码">'+bars+'</svg><b class="tnum">'+esc(key)+'</b></div><svg viewBox="0 0 29 29" role="img" aria-label="示意二维码">'+cells.join('')+'</svg></div><p class="card-note">条码为面单样张图案，仅供界面预览。</p></div>');
  }
  function invoice(order) {
    const total = order ? Number(order.amountCents)||0 : 11300;
    const net = Math.round(total*100/113);
    const descriptions = order?.items?.map(item=>item.productName).filter(Boolean) || ['工业耗材（样例）'];
    app.openDialog('13% 增值税专用发票样张','<div class="p4-document p4-invoice"><p class="p4-watermark">样 张</p><h3>增值税专用发票（样张）</h3>'+table([['关联订单',order?.id||'DEMO-INVOICE'],['购买方','本地采购方（演示）'],['销售方',order?.items?.[0]?.factoryName||'示例供应商'],['货物名称',[...new Set(descriptions)].join('、')],['不含税金额',money(net)],['税率','13%'],['税额',money(total-net)],['价税合计',money(total)]])+'<p class="card-note">金额按演示税率拆分，仅供版式预览。</p></div>');
  }
  function readOrder(id) { return app.cart.getState().orders.find(order=>order.id===id); }
  function openAudit(id, button) {
    const factory = app.data.factoryById[id];
    if (!factory) return;
    const open = () => { if(button && !button.isConnected) return; factoryCard(factory); app.notify('验厂样张已打开'); };
    if (button) busy(button,open);
    else open();
  }
  document.addEventListener('click',event=>{
    const control=event.target.closest('[data-p4-audit],[data-p4-tab],[data-p4-cert],[data-p4-waybill],[data-p4-invoice],[data-p4-photo-credits]');
    if (!control) return;
    const {p4Audit,p4Tab,p4Cert,p4Waybill,p4Invoice,p4PhotoCredits}=control.dataset;
    if (p4PhotoCredits!==undefined) {
      const groups=Object.entries(app.data.photos).filter(([,photos])=>photos.length);
      app.openDialog('照片来源与许可','<p class="card-note">公开图库照片用于场景参考，厂商及商品规格请以实物资料为准。</p><dl class="p4-photo-credits">'+groups.map(([id,photos])=>'<dt>'+esc(app.data.goods.find(item=>item.id===id)?.name||app.data.factoryById[id]?.name||'首页横幅 '+id)+'</dt><dd>'+photos.map(photo=>app.ui.photoCredit(photo)).join('<br>')+'</dd>').join('')+'</dl>');
    }
    if (p4Audit) openAudit(p4Audit,control);
    if (p4Tab!==undefined) { factoryCard(audit,Number(p4Tab)); document.querySelector('[data-p4-tab="'+p4Tab+'"]').focus(); }
    if (p4Cert!==undefined) certificate(Number(p4Cert));
    if (p4Waybill && readOrder(p4Waybill)?.logistics) waybill(readOrder(p4Waybill));
    if (p4Invoice!==undefined) invoice(readOrder(p4Invoice));
  });
  document.addEventListener('keydown',event=>{
    if (!event.target.matches('.p4-tabs [data-p4-tab]') || !['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const index = event.key==='Home'?0:event.key==='End'?2:(lastTab+(event.key==='ArrowRight'?1:2))%3;
    document.querySelector('.p4-tabs [data-p4-tab="'+index+'"]').click();
  });
  app.phase4 = {busy,invoice,openAudit,waybill};
})();
