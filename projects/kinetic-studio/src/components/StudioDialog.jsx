import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Native dialog provides keyboard focus containment and Escape-to-close.
export default function StudioDialog({ dialog, onClose }) {
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const [view, setView] = useState(dialog.type);
  const [receipt, setReceipt] = useState(null);
  const [service, setService] = useState(dialog.service || "品牌广告片");
  useEffect(() => {
    const element = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    const animation = gsap.fromTo(panelRef.current, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
    return () => { animation.kill(); element.close(); document.body.style.overflow = previousOverflow; };
  }, []);

  const validateContact = (input) => {
    const value = input.value.trim();
    const valid = /^1[3-9]\d{9}$/.test(value) || /^[a-zA-Z][a-zA-Z0-9_-]{5,19}$/.test(value);
    input.setCustomValidity(valid ? "" : "请输入 11 位大陆手机号，或 6–20 位、以字母开头的微信号");
  };
  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const contact = form.elements.contact;
    validateContact(contact);
    const name = form.elements.name;
    name.setCustomValidity(name.value.trim().length >= 2 ? "" : "请填写至少两个字的联系人称呼");
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    setReceipt({
      id: "KIN-" + new Date().getFullYear() + "-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      name: data.get("name").trim(), contact: data.get("contact").trim(),
      service: data.get("service"), budget: data.get("budget"),
      date: new Date().toLocaleString("zh-CN", { hour12: false }),
    });
    setView("receipt");
  };

  return (
    <dialog ref={dialogRef} className={"studio-dialog " + (view === "reel" ? "reel-dialog" : "")} aria-labelledby="studio-dialog-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panelRef} className="studio-dialog-panel">
        <button type="button" className="dialog-close" onClick={onClose} aria-label="关闭弹窗">×</button>
        <p className="dialog-eyebrow">KINETIC STUDIO / PRODUCTION OFFICE</p>
        {view === "reel" ? <>
          <h2 id="studio-dialog-title">影像，不设边界。</h2>
          <p className="dialog-intro">原版视觉样片 · 概念展示</p>
          <video className="showreel" src="/web-workflow/kinetic-studio/videos/feature-1.mp4" poster="/web-workflow/kinetic-studio/img/about.webp" controls autoPlay playsInline />
          <div className="reel-footer"><span>让下一帧，属于你的品牌。</span><button className="dialog-primary" onClick={() => setView("booking")}>预约制片 ↗</button></div>
        </> : view === "receipt" ? <>
          <p className="receipt-status">✓ 项目需求单已生成</p>
          <h2 id="studio-dialog-title">让想法，进入下一幕。</h2>
          <div className="production-receipt">
            <p className="receipt-id">PROJECT NO. {receipt.id}</p>
            <dl><div><dt>项目方向</dt><dd>{receipt.service}</dd></div><div><dt>预算区间</dt><dd>{receipt.budget}</dd></div><div><dt>联系人</dt><dd>{receipt.name}</dd></div><div><dt>微信 / 手机</dt><dd>{receipt.contact}</dd></div><div><dt>生成时间</dt><dd>{receipt.date}</dd></div></dl>
            <p className="receipt-note">本地预览回执 · 该需求尚未发送至制片团队。正式预约需接入接收服务；关闭弹窗后不保存个人信息。</p>
          </div>
          <button className="dialog-primary" type="button" onClick={onClose}>收好灵感，继续探索 ↗</button>
        </> : <>
          <h2 id="studio-dialog-title">一起，开拍。</h2>
          <p className="dialog-intro">告诉我们你的项目，让创意从一次真诚的对话开始。</p>
          <form onSubmit={submit}>
            <fieldset className="service-options"><legend>需求类型</legend>{["品牌广告片", "发布会视觉", "互动官网定制"].map(item => <label key={item} className={service === item ? "selected" : ""}><input type="radio" name="service" value={item} checked={service === item} onChange={() => setService(item)} />{item}</label>)}</fieldset>
            <label className="form-label">预算区间<select name="budget" defaultValue="" required><option value="" disabled>请选择项目预算</option><option>5 万元以下</option><option>5–15 万元</option><option>15–50 万元</option><option>50 万元以上</option><option>希望先沟通方案</option></select></label>
            <div className="form-columns"><label className="form-label">联系人<input name="name" placeholder="如何称呼您" autoComplete="name" required minLength={2} maxLength={40} onInput={e => e.currentTarget.setCustomValidity("")} /></label><label className="form-label">微信 / 手机<input name="contact" placeholder="微信号或 11 位手机号" required maxLength={20} onInput={e => e.currentTarget.setCustomValidity("")} onBlur={e => validateContact(e.currentTarget)} /></label></div>
            <p className="form-privacy">当前为本地交互预览：填写信息仅用于生成本页需求单，不会上传或保存。</p>
            <button type="submit" className="dialog-primary">提交项目需求 ↗</button>
          </form>
        </>}
      </div>
    </dialog>
  );
}
