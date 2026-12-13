/* 첫 화면 유리문
   - 문짝을 잡고 옆으로 당기면 손을 따라 움직이고, 손을 놓으면 그 자리에 멈춘다.
   - 반대로 밀면 다시 닫힌다.
   - 문 하나를 끝까지 열면 입구가 열린 것으로 보고 두 문이 모두 열린 채로 사라진다. 그 뒤로는 닫을 수 없다. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const door = $("gdoor"), L = $("gdL"), R = $("gdR");
  if (!door) return;
  let opened = false;
  const pos = new Map([[L, 0], [R, 0]]); // 각 문이 열린 거리(px, 0 = 닫힘)

  // 새로고침해도 맨 위(제목)에서 시작
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const toTop = () => window.scrollTo(0, 0);
  function lock(on) { document.body.style.overflow = on ? "hidden" : ""; }
  const full = (p) => p.offsetWidth + 24;
  function setPos(p, d) { pos.set(p, d); p.style.transform = `translateX(${p === L ? -d : d}px)`; }

  function open() {
    if (opened) return;
    opened = true;
    [L, R].forEach((p) => { p.classList.remove("dragging"); p.classList.add("glide"); setPos(p, full(p)); });
    toTop();
    door.classList.add("opening");
    if (window.sfxDoor) window.sfxDoor(); // 문 열리는 소리 (app.js)
    setTimeout(() => { door.classList.add("gone"); lock(false); toTop(); }, 700);
  }

  function close() {
    opened = false;
    door.classList.remove("gone", "opening");
    [L, R].forEach((p) => { p.classList.remove("glide"); setPos(p, 0); });
    lock(true);
    toTop();
  }

  function drag(panel) {
    const dir = panel === L ? -1 : 1;
    let sx = 0, base = 0, on = false;
    panel.addEventListener("pointerdown", (e) => {
      if (opened) return;
      on = true; sx = e.clientX; base = pos.get(panel);
      try { panel.setPointerCapture(e.pointerId); } catch (_) {}
      panel.classList.add("dragging");
      e.preventDefault();
    });
    panel.addEventListener("pointermove", (e) => {
      if (!on) return;
      const d = Math.max(0, Math.min(full(panel), base + (e.clientX - sx) * dir));
      setPos(panel, d);
      if (d >= panel.offsetWidth * 0.85) { on = false; open(); } // 끝까지 열림 → 되돌릴 수 없음
    });
    const end = () => { on = false; panel.classList.remove("dragging"); }; // 놓은 자리에 그대로 멈춘다
    panel.addEventListener("pointerup", end);
    panel.addEventListener("pointercancel", end);
  }
  drag(L);
  drag(R);
  // 키보드: 문에 초점을 두고 Enter 또는 Space
  [L, R].forEach((p) => p.addEventListener("keydown", (e) => { if (!opened && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } }));

  // 처음 화면으로 돌아오면 문이 다시 닫혀 있다
  new MutationObserver(() => { if (!$("s1").hidden) close(); })
    .observe($("s1"), { attributes: true, attributeFilter: ["hidden"] });
  window.addEventListener("resize", () => { if (!opened) [L, R].forEach((p) => setPos(p, Math.min(pos.get(p), full(p)))); });

  close();
})();
