import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const localDate = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

export default function ReserveDialog({ onClose }) {
 const dialogRef = useRef(null);
 const panelRef = useRef(null);
 const [receipt, setReceipt] = useState(null);
 const today = localDate(new Date());
 useEffect(() => {
  const dialog = dialogRef.current;
  const previous = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  dialog.showModal();
  const animation = gsap.fromTo(panelRef.current, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
  return () => { animation.kill(); dialog.close(); document.body.style.overflow = previous; };
 }, []);
 const submit = (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const date = form.elements.date;
  const time = form.elements.time;
  const name = form.elements.name;
  const phone = form.elements.phone;
  date.setCustomValidity(date.value >= localDate(new Date()) ? '' : '请选择今天或之后的日期');
  time.setCustomValidity(new Date(date.value + 'T' + time.value + ':00') > new Date() ? '' : '这个时段已过，请选择稍晚的时间或其他日期');
  name.setCustomValidity(name.value.trim().length >= 2 ? '' : '请填写至少两个字的姓名或称呼');
  phone.setCustomValidity(/^1[3-9]\d{9}$/.test(phone.value.trim()) ? '' : '请输入有效的 11 位大陆手机号');
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  setReceipt({ date: data.get('date'), time: data.get('time'), guests: data.get('guests'), seat: data.get('seat'), name: data.get('name').trim(), code: 'VP-' + crypto.randomUUID().slice(0, 8).toUpperCase() });
 };
 const clearValidity = (event) => {
  event.currentTarget.setCustomValidity('');
  if (event.currentTarget.form) event.currentTarget.form.elements.time.setCustomValidity('');
 };
 return (
  <dialog ref={dialogRef} className="reserve-dialog" aria-labelledby="reserve-title" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
   <div ref={panelRef} className="reserve-panel">
    <button type="button" className="reserve-close" onClick={onClose} aria-label="关闭订座弹窗">×</button>
    <p className="reserve-kicker">VELVET POUR / AN EVENING TO REMEMBER</p>
    {receipt ? <div className="ticket-confirmation" aria-live="polite">
     <h2 id="reserve-title">夜色，为你留席。</h2>
     <p className="reserve-intro">暮色微醺 · 夜间入场席位确认函</p>
     <div className="night-ticket">
      <div className="ticket-header"><span>ADMIT TO THE NIGHT</span><span>SHANGHAI</span></div>
      <p className="ticket-name">{receipt.name} · 夜色有约</p>
      <dl><div><dt>到店日期</dt><dd>{receipt.date}</dd></div><div><dt>入场时段</dt><dd>{receipt.time}</dd></div><div><dt>同行人数</dt><dd>{receipt.guests} 位</dd></div><div><dt>偏好席位</dt><dd>{receipt.seat}</dd></div></dl>
      <div className="ticket-stub"><span>你的席位暗号</span><strong>{receipt.code}</strong></div>
      <p className="ticket-disclosure">本地订座意向凭证 · 尚未发送至门店，也未锁定真实席位。正式预约以门店确认为准。</p>
     </div>
     <button className="reserve-submit" type="button" onClick={onClose}>收好暗号，继续赏味 ↗</button>
    </div> : <>
     <h2 id="reserve-title">预约一段好时光</h2>
     <p className="reserve-intro">两三好友，一杯手作。为下一次相聚，留下你的偏好。</p>
     <form onSubmit={submit}>
      <div className="reserve-fields"><label>到店日期<input type="date" name="date" min={today} defaultValue={today} required onInput={clearValidity} /></label><label>入场时段<select name="time" defaultValue="21:00" required onChange={clearValidity}><option>19:30</option><option>21:00</option><option>22:30</option></select></label></div>
      <div className="reserve-fields"><label>同行人数<select name="guests" defaultValue="2" required>{[2,3,4,5,6].map(n => <option key={n} value={n}>{n} 位</option>)}</select></label><label>偏好席位<select name="seat" defaultValue="吧台观演席" required><option>吧台观演席</option><option>窗边静谧卡座</option><option>私密包厢</option></select></label></div>
      <div className="reserve-fields"><label>你的称呼<input type="text" name="name" placeholder="姓名或称呼" required minLength={2} maxLength={40} autoComplete="name" onInput={clearValidity} /></label><label>联系电话<input type="tel" inputMode="tel" name="phone" placeholder="11 位大陆手机号" required maxLength={11} autoComplete="tel" onInput={clearValidity} /></label></div>
      <p className="reserve-disclosure">当前为本地交互预览，填写信息仅用于生成本页席位意向单，不会上传或保存。</p>
      <button type="submit" className="reserve-submit">生成我的夜间入场函 ↗</button>
     </form>
    </>}
   </div>
  </dialog>
 );
}
