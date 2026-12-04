import { useEffect, useId, useRef, useState } from 'react';
import { Bodies, Body, Composite, Engine, Events, Mouse, MouseConstraint } from 'matter-js';
import { ArrowDown, Hand, RotateCcw, Sparkles, WandSparkles } from 'lucide-react';
import ToyArt from './ToyArt';
import { CHARACTERS } from './data';

type Sticker = { kind: 'badge' | 'box' | 'ticket'; w: number; h: number; color: string; character: number; label?: string };
const STICKERS: Sticker[] = [
  { kind: 'badge', w: 182, h: 182, color: '#FF7A9E', character: 0 },
  { kind: 'badge', w: 164, h: 164, color: '#68C7D6', character: 15 },
  { kind: 'badge', w: 124, h: 124, color: '#FFD15C', character: 2 },
  { kind: 'badge', w: 112, h: 112, color: '#f5e3cc', character: 7 },
  { kind: 'badge', w: 108, h: 108, color: '#FF7A9E', character: 14 },
  { kind: 'badge', w: 100, h: 100, color: '#b9d7bd', character: 18 },
  { kind: 'badge', w: 104, h: 104, color: '#FFD15C', character: 6 },
  { kind: 'box', w: 112, h: 138, color: '#FF7A9E', character: 1 },
  { kind: 'box', w: 100, h: 124, color: '#68C7D6', character: 9 },
  { kind: 'box', w: 98, h: 120, color: '#FFD15C', character: 16 },
  { kind: 'ticket', w: 154, h: 86, color: '#fff9e9', character: 0, label: 'teeth' },
  { kind: 'ticket', w: 140, h: 90, color: '#FFD15C', character: 6, label: 'secret' },
  { kind: 'ticket', w: 178, h: 86, color: '#FF7A9E', character: 0, label: 'milk' },
  { kind: 'ticket', w: 136, h: 78, color: '#68C7D6', character: 0, label: 'PLAY!' },
];

// Matter's public typings omit the listener functions installed by Mouse.create.
type InputMouse = Mouse & {
  mousemove: EventListener; mousedown: EventListener; mouseup: EventListener; mousewheel: EventListener;
  sourceEvents: { mousemove: Event | null; mousedown: Event | null; mouseup: Event | null; mousewheel: Event | null };
};

export default function PhysicsPlayground() {
  const stageRef = useRef<HTMLDivElement>(null);
  const piecesRef = useRef<(HTMLDivElement | null)[]>([]);
  const controlsRef = useRef<{ rain: () => void; gravity: (zero: boolean) => void } | null>(null);
  const zeroRef = useRef(false);
  const [zero, setZero] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const stage = stageRef.current!;
    const engine = Engine.create({ enableSleeping: false });
    engine.gravity.y = zeroRef.current ? 0 : 1;
    const mouse = Mouse.create(stage) as InputMouse;
    const nativeListeners: [string, EventListener][] = [
      ['mousemove', mouse.mousemove], ['mousedown', mouse.mousedown], ['mouseup', mouse.mouseup],
      ['wheel', mouse.mousewheel], ['touchmove', mouse.mousemove],
      ['touchstart', mouse.mousedown], ['touchend', mouse.mouseup],
    ];
    // Pointer capture unifies touch/pen/mouse; removing wheel preserves page scrolling.
    nativeListeners.forEach(([name, handler]) => stage.removeEventListener(name, handler));
    const drag = MouseConstraint.create(engine, {
      mouse, constraint: { stiffness: 0.18, damping: 0.12, render: { visible: false } },
    });
    Composite.add(engine.world, drag);
    let pointer: number | null = null;
    const positionPointer = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      mouse.position.x = (event.clientX - rect.left) * stage.clientWidth / rect.width;
      mouse.position.y = (event.clientY - rect.top) * stage.clientHeight / rect.height;
      mouse.absolute.x = mouse.position.x;
      mouse.absolute.y = mouse.position.y;
    };
    const release = () => {
      const captured = pointer;
      pointer = null;
      mouse.button = -1;
      // Matter clears this to null internally; its published types declare Body.
      (drag as Omit<MouseConstraint, 'body'> & { body: Body | null }).body = null;
      drag.constraint.bodyB = null;
      drag.constraint.pointB = { x: 0, y: 0 };
      if (captured !== null && stage.hasPointerCapture(captured)) stage.releasePointerCapture(captured);
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
      pointer = event.pointerId;
      positionPointer(event);
      mouse.button = 0;
      mouse.mousedownPosition = { ...mouse.position };
      mouse.sourceEvents.mousedown = event;
      stage.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      positionPointer(event);
      mouse.sourceEvents.mousemove = event;
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      positionPointer(event);
      mouse.mouseupPosition = { ...mouse.position };
      mouse.sourceEvents.mouseup = event;
      release();
    };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('lostpointercapture', release);
    window.addEventListener('blur', release);

    let width = 0;
    let height = 0;
    let scale = 1;
    let walls: Body[] = [];
    const pieces: { body: Body; element: HTMLDivElement; entered: boolean }[] = [];
    const inset = 7;
    const contain = (piece: typeof pieces[number]) => {
      const { body } = piece;
      const { min, max } = body.bounds;
      const dx = min.x < inset ? inset - min.x : max.x > width - inset ? width - inset - max.x : 0;
      const dy = max.y > height - inset ? height - inset - max.y
        : piece.entered && min.y < inset ? inset - min.y : 0;
      if (dx || dy) {
        Body.translate(body, { x: dx, y: dy });
        Body.setVelocity(body, {
          x: dx ? Math.sign(dx) * Math.min(Math.abs(body.velocity.x) * 0.55, 8) : body.velocity.x,
          y: dy ? Math.sign(dy) * Math.min(Math.abs(body.velocity.y) * 0.55, 8) : body.velocity.y,
        });
      }
    };
    const paint = () => {
      pieces.forEach(({ body, element }) => {
        element.style.transform = `translate3d(${body.position.x}px,${body.position.y}px,0) rotate(${body.angle}rad) scale(${scale}) translate(-50%,-50%)`;
      });
    };
    const rain = () => {
      release();
      pieces.forEach((piece, index) => {
        const radius = Math.hypot(STICKERS[index].w, STICKERS[index].h) * scale / 2 + inset;
        Body.setPosition(piece.body, {
          x: radius + Math.random() * Math.max(0, width - 2 * radius),
          y: -radius - index * 62 * scale,
        });
        Body.setAngle(piece.body, (Math.random() - 0.5) * 0.8);
        Body.setVelocity(piece.body, { x: (Math.random() - 0.5) * 2, y: 3 + Math.random() * 2 });
        Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.035);
        piece.body.force.x = 0;
        piece.body.force.y = 0;
        piece.body.torque = 0;
        piece.entered = false;
      });
      paint();
    };
    const resize = () => {
      const nextWidth = stage.clientWidth;
      const nextHeight = stage.clientHeight;
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
      release();
      const previousWidth = width;
      const previousHeight = height;
      const previousScale = scale;
      width = nextWidth;
      height = nextHeight;
      scale = Math.min(1, width / 620, height / 420);
      Composite.remove(engine.world, walls);
      const thickness = 100;
      walls = [
        Bodies.rectangle(width / 2, height + thickness / 2, width + thickness * 2, thickness, { isStatic: true }),
        Bodies.rectangle(-thickness / 2, -height, thickness, height * 4, { isStatic: true }),
        Bodies.rectangle(width + thickness / 2, -height, thickness, height * 4, { isStatic: true }),
        Bodies.rectangle(width / 2, -height * 3, width + thickness * 2, thickness, { isStatic: true }),
      ];
      Composite.add(engine.world, walls);
      if (!pieces.length) {
        STICKERS.forEach((item, index) => {
          const options = { restitution: 0.48, friction: 0.25, frictionAir: 0.018, density: 0.0018, label: `sticker-${index}` };
          const body = item.kind === 'badge'
            ? Bodies.circle(0, 0, item.w * scale / 2, options)
            : Bodies.rectangle(0, 0, item.w * scale, item.h * scale, { ...options, chamfer: { radius: 10 * scale } });
          pieces.push({ body, element: piecesRef.current[index]!, entered: false });
        });
        Composite.add(engine.world, pieces.map(piece => piece.body));
        rain();
      } else {
        pieces.forEach(piece => {
          Body.scale(piece.body, scale / previousScale, scale / previousScale);
          Body.setPosition(piece.body, {
            x: piece.body.position.x * width / previousWidth,
            y: piece.body.position.y * height / previousHeight,
          });
          contain(piece);
        });
        paint();
      }
    };
    controlsRef.current = {
      rain,
      gravity: (floating) => {
        engine.gravity.y = floating ? 0 : 1;
        if (floating) pieces.forEach(({ body }, index) => {
          Body.setVelocity(body, { x: Math.sin(index * 2.4) * 1.8, y: -2 - index % 3 });
          Body.setAngularVelocity(body, (index % 2 ? 1 : -1) * 0.015);
        });
      },
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const step = 1000 / 60;
    let previous = 0;
    let accumulator = 0;
    let frame = 0;
    const tick = (now: number) => {
      if (!previous) previous = now;
      accumulator += Math.min(now - previous, step * 3);
      previous = now;
      while (accumulator >= step) {
        pieces.forEach((piece, index) => {
          if (!piece.entered && piece.body.bounds.min.y >= inset) piece.entered = true;
          if (!piece.entered) {
            // Rain must still enter the stage while global gravity is zero.
            Body.applyForce(piece.body, piece.body.position, { x: 0, y: piece.body.mass * 0.0012 });
          } else if (zeroRef.current && drag.body !== piece.body) {
            const phase = engine.timing.timestamp * 0.0008 + index * 2.4;
            Body.applyForce(piece.body, piece.body.position, {
              x: Math.sin(phase) * piece.body.mass * 0.000045,
              y: Math.cos(phase * 1.3) * piece.body.mass * 0.000045,
            });
          }
        });
        Engine.update(engine, step);
        pieces.forEach(contain);
        accumulator -= step;
      }
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controlsRef.current = null;
      release();
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      stage.removeEventListener('lostpointercapture', release);
      window.removeEventListener('blur', release);
      Mouse.clearSourceEvents(mouse);
      Events.off(drag, '');
      Events.off(engine, '');
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  const toggleGravity = () => {
    zeroRef.current = !zeroRef.current;
    setZero(zeroRef.current);
    controlsRef.current?.gravity(zeroRef.current);
  };

  return (
    <section className="ppg" aria-labelledby={titleId}>
      <style>{`
        .ppg{--ppg-ink:#3B2417;--ppg-pink:#FF7A9E;--ppg-mint:#68C7D6;--ppg-yellow:#FFD15C;width:100%;min-width:0;color:var(--ppg-ink);font-family:inherit;isolation:isolate}
        .ppg,.ppg *{box-sizing:border-box}
        .ppg-header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:22px}
        .ppg-eyebrow{display:flex;align-items:center;gap:7px;margin:0 0 8px;font-size:11px;font-weight:900;letter-spacing:.15em}
        .ppg h2{font-size:clamp(28px,4vw,44px);font-weight:950;letter-spacing:-.055em;line-height:1.05;margin:0}
        .ppg h2 span{color:#b5375a}
        .ppg-description{font-size:13px;line-height:1.7;margin:10px 0 0;opacity:.8}
        .ppg-controls{display:flex;flex-wrap:wrap;gap:10px;padding:0 5px 5px 0}
        .ppg-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:11px 15px;border:2px solid var(--ppg-ink);border-radius:13px;background:#fff9ec;color:var(--ppg-ink);box-shadow:4px 4px 0 var(--ppg-ink);font:inherit;font-size:12px;font-weight:850;cursor:pointer;transition:transform .15s,box-shadow .15s}
        .ppg-button:first-child{background:var(--ppg-pink)}
        .ppg-button[aria-pressed=true]{background:var(--ppg-yellow)}
        .ppg-button:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 var(--ppg-ink)}
        .ppg-button:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--ppg-ink)}
        .ppg-button:focus-visible,.ppg-stage:focus-visible{outline:3px solid #a52a52;outline-offset:5px}
        .ppg-stage{position:relative;width:100%;height:520px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;border-radius:26px;background-color:#dceee6;background-image:radial-gradient(ellipse at 40% 30%,#fff8 0,transparent 65%),repeating-linear-gradient(16deg,#3b241706 0px,#3b241706 1px,transparent 1px,transparent 4px),radial-gradient(#3b24171c .7px,transparent .9px);background-size:auto,auto,7px 7px;box-shadow:inset 0 0 0 3px var(--ppg-ink)}
        .ppg-stage:active{cursor:grabbing}
        .ppg-backdrop{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;opacity:.12;transform:rotate(-9deg);line-height:.92;font-size:clamp(54px,10vw,112px);font-weight:1000;letter-spacing:-.075em}
        .ppg-backdrop small{font-size:13px;letter-spacing:.3em;margin-top:18px}
        .ppg-stage-note{position:absolute;left:20px;top:17px;display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800;pointer-events:none;opacity:.65}
        .ppg-floor{position:absolute;bottom:13px;left:0;right:0;text-align:center;font-size:10px;font-weight:900;letter-spacing:.18em;opacity:.45;pointer-events:none}
        .ppg-piece{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;will-change:transform;contain:layout style}
        .ppg-sticker{position:relative;width:100%;height:100%;overflow:hidden;border:3px solid var(--ppg-ink);box-shadow:4px 5px 0 var(--ppg-ink);color:var(--ppg-ink)}
        .ppg-badge{border-radius:50%;outline:5px solid #fff9ed;outline-offset:-8px}
        .ppg-art{position:absolute;inset:10% 9% 14%;display:flex;align-items:center;justify-content:center}
        .ppg-art>*{width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}
        .ppg-badge-name{position:absolute;left:6px;right:6px;bottom:8%;font-size:10px;font-weight:1000;text-align:center;letter-spacing:.025em;text-shadow:0 1px #fff9}
        .ppg-badge-star{position:absolute;right:10%;top:13%;font-size:18px;transform:rotate(12deg)}
        .ppg-box{border-radius:12px;background-image:repeating-linear-gradient(135deg,transparent 0,transparent 12px,#ffffff22 12px,#ffffff22 22px)}
        .ppg-box:before{content:'';position:absolute;left:0;right:0;top:17px;border-top:2px dashed #3b24176b}
        .ppg-box .ppg-art{inset:19% 12% 19%}
        .ppg-box-top{position:absolute;left:0;right:0;top:4px;text-align:center;font-size:8px;font-weight:950;letter-spacing:.13em}
        .ppg-box-bottom{position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:space-around;align-items:center;font-size:9px;font-weight:950}
        .ppg-box-bottom b{font-size:20px;line-height:1}
        .ppg-ticket{border-radius:12px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:9px 12px;text-align:center}
        .ppg-ticket:before,.ppg-ticket:after{content:'';position:absolute;width:12px;height:12px;border:2px solid var(--ppg-ink);border-radius:50%;background:#dceee6;top:calc(50% - 6px)}
        .ppg-ticket:before{left:-8px}.ppg-ticket:after{right:-8px}
        .ppg-ticket strong{font-size:26px;line-height:.95;font-weight:1000;letter-spacing:-.06em}
        .ppg-ticket small{font-size:8px;font-weight:900;letter-spacing:.12em;margin-top:6px}
        .ppg-teeth{display:flex;gap:2px;margin:8px 0 3px}
        .ppg-teeth i{display:block;width:10px;height:15px;background:#fff;border:1.5px solid var(--ppg-ink);border-radius:2px 2px 6px 6px}
        .ppg-ticket .ppg-secret{font-size:39px}.ppg-ticket .ppg-milk{font-size:24px}
        .ppg-footer{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:13px 3px 0;font-size:10px;font-weight:750;opacity:.65}
        .ppg-status{display:inline-flex;align-items:center;gap:5px}
        @media(max-width:600px){.ppg-stage{height:420px;border-radius:20px}.ppg-header{gap:16px;margin-bottom:18px}.ppg-controls{width:100%}.ppg-button{flex:1;padding:10px 9px;font-size:11px}.ppg-stage-note{left:14px;font-size:10px}.ppg-description{font-size:12px}}
        @media(prefers-reduced-motion:reduce){.ppg-button{transition:none}}
      `}</style>
      <div className="ppg-header">
        <div>
          <p className="ppg-eyebrow"><Sparkles size={14} aria-hidden="true" /> LITTLE MONSTERS, BIG MOOD</p>
          <h2 id={titleId}>怪可爱<span>游乐场</span></h2>
          <p className="ppg-description">捏住一只小怪物，甩掉一点不开心。这里的可爱，真的会撞在一起。</p>
        </div>
        <div className="ppg-controls">
          <button className="ppg-button" type="button" onClick={() => controlsRef.current?.rain()}>
            <RotateCcw size={15} aria-hidden="true" />再撒一波盲盒雨
          </button>
          <button className="ppg-button" type="button" aria-pressed={zero} onClick={toggleGravity}>
            <WandSparkles size={15} aria-hidden="true" />失重漂浮
          </button>
        </div>
      </div>
      <div ref={stageRef} className="ppg-stage" data-testid="physics-stage" data-gravity={zero ? 'zero' : 'normal'} role="group" aria-label="可用鼠标或触屏拖动的物理贴纸游乐场">
        <div className="ppg-backdrop" aria-hidden="true">LET'S<br />MISCHIEF!<small>GOOD VIBES · SOFT BITES</small></div>
        <div className="ppg-stage-note"><Hand size={14} aria-hidden="true" /> 抓一只，拖一拖 · 放手有惊喜</div>
        <div className="ppg-floor" aria-hidden="true">100% CUTE · HANDLE WITH MISCHIEF</div>
        {STICKERS.map((item, index) => (
          <div key={index} ref={element => { piecesRef.current[index] = element; }} className="ppg-piece" style={{ width: item.w, height: item.h }} aria-hidden="true">
            <div className={`ppg-sticker ppg-${item.kind}`} style={{ backgroundColor: item.color }}>
              {item.kind === 'badge' && <>
                <div className="ppg-art"><ToyArt character={CHARACTERS[item.character]} /></div>
                <span className="ppg-badge-star">✦</span>
                <span className="ppg-badge-name">{CHARACTERS[item.character].en}</span>
              </>}
              {item.kind === 'box' && <>
                <span className="ppg-box-top">A LITTLE SURPRISE</span>
                <div className="ppg-art"><ToyArt character={CHARACTERS[item.character]} /></div>
                <span className="ppg-box-bottom">BLIND BOX <b>?</b></span>
              </>}
              {item.kind === 'ticket' && <>
                {item.label === 'teeth' ? <><small>NINE TINY TEETH</small><div className="ppg-teeth">{Array.from({ length: 9 }, (_, tooth) => <i key={tooth} />)}</div><small>九颗牙齿 · 可爱认证</small></>
                  : item.label === 'secret' ? <><strong className="ppg-secret">1:72</strong><small>SECRET LITTLE MONSTER</small></>
                  : item.label === 'milk' ? <><strong className="ppg-milk">MILK &amp;<br />MISCHIEF</strong><small>A DAILY DOSE OF CUTE</small></>
                  : <><strong>PLAY!</strong><small>一点顽皮，十分开心</small></>}
              </>}
            </div>
          </div>
        ))}
      </div>
      <div className="ppg-footer">
        <span>14 枚小可爱 · 拖动 / 碰撞 / 随心玩</span>
        <span className="ppg-status" role="status" aria-live="polite"><ArrowDown size={12} aria-hidden="true" />{zero ? '失重中 · 可爱正在漂浮' : '重力开启 · 稳稳接住可爱'}</span>
      </div>
    </section>
  );
}
