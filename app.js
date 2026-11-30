/* Context Room 프로토타입
   1 첫 화면(세로 스크롤) → 입장권을 찢고 입장
   2 지도(고정) → 홀을 누르면 감상 시작
   3 미술관 안(지도와 같은 배치, 세로 복도는 세로로, 가로 복도는 가로로 스크롤) → 작품을 누르면 다가감
   4 작품 방(체크박스로 맥락 복원, 캡션 떼어내기) */

(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  /* ---------- 지도 데이터 (와이어프레임 좌표, 기준 1522 × 1226) ---------- */
  const MW = 1522, MH = 1226, S = 5; // 미술관 안 = 지도 × 5
  const MAP_ROOMS = [
    { key: "hall", label: "홀", r: [521, 424, 489, 252] },
    { key: 0, label: "제 1 전시실", r: [230, 461, 240, 147] },
    { key: 1, label: "제 2 전시실", r: [645, 223, 240, 147] },
    { key: 2, label: "제 3 전시실", r: [1061, 477, 240, 147] },
    { key: 3, label: "제 4 전시실", r: [645, 730, 240, 147] },
    { key: 4, label: "제 5 전시실", r: [645, 931, 240, 147] }
  ];
  const MAP_LINKS = [
    [470, 525, 51, 20], [341, 287, 20, 174], [341, 287, 304, 20], [885, 287, 307, 20],
    [1172, 287, 20, 190], [1172, 624, 20, 190], [885, 794, 307, 20], [755, 877, 20, 54]
  ];
  const pct = (v, base) => (v / base * 100) + "%";

  function buildMap(el) {
    MAP_LINKS.forEach(([x, y, w, h]) => {
      const d = document.createElement("div");
      d.className = "lk";
      d.style.cssText = `left:${pct(x, MW)};top:${pct(y, MH)};width:${pct(w, MW)};height:${pct(h, MH)}`;
      el.appendChild(d);
    });
    MAP_ROOMS.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "rm" + (m.key === "hall" ? " hall" : "");
      b.textContent = m.label;
      b.dataset.key = m.key;
      const [x, y, w, h] = m.r;
      b.style.cssText = `left:${pct(x, MW)};top:${pct(y, MH)};width:${pct(w, MW)};height:${pct(h, MH)}`;
      el.appendChild(b);
    });
  }

  /* ---------- 작품 데이터 ---------- */
  const LABEL = { institution: "미술관", place: "장소", time: "시간", purpose: "의뢰·목적", neighbor: "연결", use: "사용" };
  const ORDER = ["institution", "place", "time", "purpose", "neighbor", "use"];

  const ROOMS = [
    {
      name: "제 1 전시실", title: "톤할레 콘서트 포스터", rep: "purpose",
      sub: "요제프 뮐러브로크만 · 1951",
      keys: ["institution", "purpose", "place", "time"],
      meta: [["작가.", "요제프 뮐러브로크만"], ["연도.", "1951"], ["매체.", "인쇄 포스터"], ["소장.", "[소장처 기입]"]],
      world: { img: "images/room1-poster.jpg", w: 376, ratio: 639 / 428, alt: "요제프 뮐러브로크만의 톤할레 연주회 포스터" },
      essay: [
        "엄격한 구성, 기하학적 도형, 절제된 산세리프. 뮐러브로크만의 톤할레 포스터는 미술관 벽에 걸렸을 때 가장 자연스러워 보이는 그래픽 디자인 가운데 하나다. 그래서 이 전시의 첫 방에 걸었다.",
        "하지만 포스터 오른쪽 아래의 작은 글자들은 장식이 아니다. 1951년 10월 16일 화요일 저녁 8시 15분, 톤할레 대연주홀. 무소륵스키, 슈만, 차이콥스키. 지휘 에리히 슈미트, 피아노 아르투르 루빈스타인. 이 포스터는 하룻밤의 특별 연주회를 알리고 표를 팔기 위한 광고였다.",
        "첫 방에서는 ‘의뢰·목적’을 켜 보자. 가장 화이트 큐브다운 작품이 가장 구체적인 필요에서 출발했다는 것이 드러난다."
      ],
      fn: "포스터 속 공연 정보는 포스터 원문에서 옮겼다. 이미지 출처와 소장처 [기입].",
      notes: {
        institution: "흰 벽과 넓은 여백, 작은 캡션. 이 상태에서 포스터는 순수한 구성으로만 보이고, 글자도 읽을 정보가 아니라 형태로 감상된다.",
        purpose: "포스터 속 글자는 장식이 아니었다. 언제, 어디서, 누가 무엇을 연주하는지, 표는 얼마이고 어디서 사는지 알리는 정보였다. 가장 화이트 큐브다운 이 디자인도 연주회를 알리기 위한 광고였다.",
        place: "포스터는 거리의 광고 기둥에 다른 광고들과 나란히 붙었다. 지나가는 사람의 눈을 붙잡아야 했고, 그 경쟁 속에서 정돈된 구성은 눈에 띄기 위한 전략이었다.",
        time: "1951년 10월 16일이 지나면 포스터는 효력을 잃는다. 미술관은 이 유효기간을 지우고 포스터를 영원한 현재형으로 만든다."
      },
      stage: () => `
        <div class="bg street" data-l="place">
          <span class="ad" style="left:4%;top:8%;width:17%;height:26%;background:#e4ddc8"></span>
          <span class="ad" style="left:6%;top:44%;width:15%;height:22%;background:#efeadf"></span>
          <span class="ad" style="right:3%;top:16%;width:12%;height:34%;background:#d9c6a6"></span>
          <div class="pillar"></div><div class="pave"></div>
        </div>
        <div class="panel"></div>
        <div class="art" style="width:calc(62vh * 428 / 639)">
          <img src="images/room1-poster.jpg" alt="요제프 뮐러브로크만의 톤할레 연주회 포스터">
          <div data-l="purpose">
            <span class="ring" style="left:57%;top:61%;width:42%;height:7%"><i>1</i></span>
            <span class="ring" style="left:57%;top:70.5%;width:42%;height:20%"><i>2</i></span>
            <span class="ring" style="left:2%;top:70.5%;width:50%;height:22.5%"><i>3</i></span>
            <span class="ring" style="left:57%;top:92.5%;width:42%;height:5.5%"><i>4</i></span>
          </div>
        </div>
        <div class="pbox" data-l="purpose" style="left:3%;top:4%;width:min(230px,31%)">
          <h5>의뢰 · 목적</h5>
          <ol>
            <li>1951. 10. 16 화 20:15<br>톤할레 대연주홀</li>
            <li>곡목: 무소륵스키, 슈만, 차이콥스키</li>
            <li>지휘 에리히 슈미트<br>피아노 아르투르 루빈스타인</li>
            <li>입장권 가격과 예매처</li>
          </ol>
          <div style="margin-top:6px">특별 연주회를 알리고 표를 팔기 위한 광고</div>
        </div>
        <div class="stamp" data-l="time" style="left:4%;bottom:24%">1951. 10. 16 공연 종료<br>이 포스터는 효력을 잃었다</div>
        <div class="proof" data-l="place" style="right:3%;bottom:12%">거리의 광고 기둥 · 다른 광고들 사이</div>`
    },
    {
      name: "제 2 전시실", title: "「현기증」 타이틀 시퀀스", rep: "neighbor",
      sub: "솔 바스 · 1958",
      keys: ["institution", "neighbor", "purpose", "use"],
      meta: [["작가.", "솔 바스"], ["연도.", "1958"], ["매체.", "영화 타이틀 시퀀스"], ["소장.", "[소장처 기입]"]],
      world: { img: "images/room2-vertigo.jpg", w: 660, ratio: 185 / 383, alt: "솔 바스 「현기증」 타이틀 시퀀스의 한 장면" },
      essay: [
        "미술관에서 영상은 대개 소리 없이 반복된다. 시작도 끝도 없으니 관객은 아무 때나 들어오고 아무 때나 나간다.",
        "타이틀 시퀀스는 반복되기 위해 만들어지지 않았다. 객석의 불이 꺼지고, 이름들이 지나가고, 몇 분 뒤 영화가 시작된다. 바스의 소용돌이는 관객을 이야기 안으로 데려가는 문턱이었다.",
        "두 번째 방에서는 ‘연결’을 켜 보자. 타이틀 바로 뒤에 무엇이 오는지를 되돌려 놓는다."
      ],
      fn: "「현기증」, 앨프리드 히치콕 감독, 1958. 음악 버나드 허먼. 수업 제출본에서는 필요한 구간만 발췌해 사용.",
      notes: {
        institution: "소리 없이 끝없이 반복된다. 시작도 끝도 없는 추상 모션으로 보인다.",
        neighbor: "타이틀 시퀀스는 혼자 존재하지 않았다. 몇 분 뒤 본편이 시작되었고, 관객은 이 그래픽을 통과해 이야기 안으로 들어갔다. 반복 재생은 그 문턱을 지운다.",
        purpose: "화면 위 이름들은 출연진과 제작진을 알리는 크레디트였다. 그래픽은 이 정보를 기억에 남게 전달하기 위해 설계되었다.",
        use: "소리가 돌아오면 그래픽의 리듬이 음악과 맞물린다. 원래 보고 듣는 것이었다."
      },
      stage: () => `
        <div class="bg" data-l="neighbor" style="background:#101014"></div>
        <div class="panel"></div>
        <div class="art" style="width:32vw">
          <img src="images/room2-vertigo.jpg" alt="솔 바스 「현기증」 타이틀 시퀀스의 한 장면">
          <span class="status" data-off="use">무음 · 반복 재생 ↻</span>
          <span class="status on" data-l="use"><span class="eq"><i></i><i></i><i></i></span>소리 켜짐 · 버나드 허먼의 음악</span>
          <div class="vbar" data-off="use"><i></i></div>
          <div class="vbar once" data-l="use"><i></i></div>
        </div>
        <div class="pbox" data-l="purpose" style="left:3%;top:4%;width:min(250px,34%)">
          <h5>의뢰 · 목적</h5>화면 위 이름은 크레디트였다. 감독 앨프리드 히치콕, 주연 제임스 스튜어트와 킴 노박, 타이틀 디자인 솔 바스.
        </div>
        <div class="film" data-l="neighbor"><div>객석 불이 꺼짐</div><div>타이틀</div><div>타이틀</div><div class="next">본편 첫 장면 →</div></div>
        <div class="proof" data-l="neighbor" style="left:8%;bottom:calc(7% + 66px)">반복 대신, 영화가 시작된다</div>`
    },
    {
      name: "제 3 전시실", title: "Sign o' the Times", rep: "time",
      sub: "프린스 · 1987",
      keys: ["institution", "time", "use", "place"],
      meta: [["작가.", "프린스"], ["연도.", "1987"], ["매체.", "뮤직비디오"], ["출처.", "[공식 채널 기입]"]],
      world: { img: "images/room3-sign.jpg", w: 540, ratio: 204 / 266, alt: "프린스 「Sign o' the Times」 뮤직비디오 화면" },
      essay: [
        "이 뮤직비디오에는 가수가 거의 등장하지 않는다. 화면을 채우는 것은 노래에 맞춰 나타나고 사라지는 글자들이다. 소리를 끄고 보면 글자들은 리듬감 있는 그래픽으로만 남는다.",
        "소리와 시점을 되돌리면 글자들은 다른 것이 된다. 1987년, 노래는 에이즈와 마약, 갱 폭력 같은 그해의 문제를 차례로 짚는다. 화면 위의 글자는 목소리였고, 그해의 뉴스였다.",
        "세 번째 방에서는 ‘시간’을 켜 보자."
      ],
      fn: "가사 원문은 인용하지 않고 다루는 주제만 서술한다. 영상은 공식 채널 업로드를 사용.",
      notes: {
        institution: "무음으로 반복되는 글자들의 움직임. 형태와 리듬만 남고, 글자가 무엇을 말하는지는 들리지 않는다.",
        time: "1987년. 노래는 에이즈 확산, 마약, 갱 폭력 같은 그해의 문제를 다룬다. 시점을 알면 움직이는 글자는 그해의 뉴스처럼 읽힌다.",
        use: "소리를 켜면 글자의 등장 타이밍이 노래와 맞물린다. 글자는 화면 위의 목소리가 된다.",
        place: "거실의 브라운관이 이 타이포그래피의 원래 벽이었다. 음악 채널에서 다른 뮤직비디오, 광고와 나란히 방송되었다."
      },
      stage: () => `
        <div class="bg living" data-l="place"><div class="floor"></div><div class="cab"></div></div>
        <div class="panel"></div>
        <div class="art" style="width:26vw">
          <div class="tv" data-l="place"><div class="knobs"><i></i><i></i></div></div>
          <img src="images/room3-sign.jpg" alt="프린스 「Sign o' the Times」 뮤직비디오 화면">
          <span class="status" data-off="use">무음 · 반복 재생 ↻</span>
          <span class="status on" data-l="use"><span class="eq"><i></i><i></i><i></i></span>소리 켜짐 · 글자가 노래와 맞물림</span>
          <span data-l="place" style="position:absolute;right:8px;top:8px;z-index:2;font:500 11px var(--mono);color:#7ef0a0;background:rgba(0,0,0,.55);padding:3px 6px">CH 24 · MUSIC</span>
        </div>
        <div class="cal" data-l="time"><div>1987<small>뮤직비디오 공개 연도</small></div></div>
        <div class="pbox" data-l="time" style="right:4%;top:5%;width:min(230px,32%)">
          <h5>노래가 다루는 그해의 문제</h5>에이즈 · 마약 · 갱 폭력
          <div style="color:#777;font-size:12px">가사 원문은 인용하지 않음</div>
        </div>
        <div class="proof" data-l="place" style="right:4%;bottom:5%">거실의 브라운관 · 음악 채널 방송</div>`
    },
    {
      name: "제 4 전시실", title: "팩맨", rep: "use",
      sub: "남코 · 이와타니 도루 · 1980",
      keys: ["institution", "use", "place", "neighbor"],
      meta: [["작가.", "남코 · 이와타니 도루"], ["연도.", "1980"], ["매체.", "비디오게임"], ["소장.", "2012 뉴욕현대미술관"]],
      world: { img: "images/room4-pacman.jpg", w: 470, ratio: 103 / 150, alt: "팩맨 게임 화면" },
      essay: [
        "2012년 뉴욕현대미술관은 팩맨을 비롯한 비디오게임들을 디자인 컬렉션으로 소장했다. 게임이 디자인으로 인정받은 일이었지만, 전시장의 게임은 다른 질문을 남긴다. 유리 너머의 게임 화면은 무엇을 보여주는가.",
        "게임의 디자인은 화면의 모양보다 규칙과 조작에 있다. 동전 하나로 산 몇 분, 뒤에서 구경하던 사람들, 하이스코어 표에 남긴 세 글자의 이니셜까지가 이 게임이었다.",
        "네 번째 방에서는 ‘사용’을 켜 보자. 이 프로토타입에서는 캐릭터 없는 오마주 미로 게임으로 대신한다."
      ],
      fn: "팩맨, 남코, 1980. 캐릭터와 상표는 권리자의 것이므로 플레이 화면은 직접 재현하지 않는다.",
      notes: {
        institution: "유리 진열장 안의 정지 화면. 게임은 픽셀로 이루어진 그림이 되고, 규칙과 조작은 보이지 않는다.",
        use: "게임은 플레이할 때만 게임이다. 조작하는 순간 미로는 그림이 아니라 규칙이 된다. 방향키나 버튼으로 움직여 보자.",
        place: "오락실의 게임기, 조이스틱, 기계 소음. 동전 하나가 한 판의 시간이었다.",
        neighbor: "하이스코어 표와 옆 게임기들. 게임은 함께 겨루고 구경하는 사회적 공간이었다."
      },
      stage: () => `
        <div class="bg arcade" data-l="place"></div>
        <div class="bg" data-l="neighbor" style="z-index:1"><div class="arcade" style="position:absolute;inset:0;background:transparent"><div class="side" style="left:3%"></div><div class="side" style="right:3%"></div></div></div>
        <div class="panel"></div>
        <div class="art" style="width:22vw">
          <div class="cabinet" data-l="place"><div class="mq">ARCADE</div><div class="coin"><b></b><span>동전 100원</span></div></div>
          <img data-off="use" src="images/room4-pacman.jpg" alt="팩맨 게임 화면">
          <span class="status" data-off="use">정지 화면</span>
          <div class="game" data-l="use">
            <canvas id="game" width="242" height="198" aria-label="캐릭터 없는 오마주 미로 게임"></canvas>
            <div class="score">SCORE <b id="sc">0</b> · 방향키</div>
            <div class="pad"><button class="u" type="button" data-d="0,-1" aria-label="위">↑</button><button class="l" type="button" data-d="-1,0" aria-label="왼쪽">←</button><button class="d" type="button" data-d="0,1" aria-label="아래">↓</button><button class="r" type="button" data-d="1,0" aria-label="오른쪽">→</button></div>
          </div>
        </div>
        <div class="hiscore" data-l="neighbor"><b>HI-SCORE</b>1 KMS 18,200<br>2 YJH 15,940<br>3 PSA 12,310</div>
        <div class="proof" data-l="place" style="left:4%;top:5%">동전 하나 = 한 판의 시간</div>
        <div class="proof" data-l="neighbor" style="right:4%;bottom:5%">뒤에서 구경하는 사람, 옆에서 겨루는 사람</div>`
    },
    {
      name: "제 5 전시실", title: "Context Room", rep: "place",
      sub: "이 웹진 자체 · 2026",
      keys: ["institution", "place", "time", "purpose", "neighbor", "use"],
      meta: [["작가.", "[이름]"], ["연도.", "2026"], ["매체.", "웹사이트"], ["소장.", "[소장처 기입]"]],
      world: { mini: true, w: 360, ratio: 5 / 4, alt: "이 웹진의 첫 화면" },
      essay: [
        "마지막 방에는 이 웹진이 걸려 있다. 지금 보고 있는 이 화면도 그래픽 디자인이고, 마감과 과제와 폐기된 이전 기획들 사이에서 만들어졌다.",
        "화이트 큐브에 대한 책을 읽고 만든 이 웹진도 액자에 걸리는 순간 앞의 네 작품과 같은 처지에 놓인다. 클릭해도 반응하지 않는 스크린샷이 된다.",
        "마지막 방에서는 모든 맥락을 켤 수 있다."
      ],
      fn: "이 방의 ‘시간’과 ‘의뢰·목적’은 첫 화면에 적힌 전시 정보를 인용한다.",
      notes: {
        institution: "처음 본 그 첫 화면이 액자 속 스크린샷이 되었다. 미술관을 비판하는 이 웹진도 전시되는 순간 같은 처지에 놓인다.",
        place: "액자가 브라우저 창으로 바뀐다. 당신은 처음부터 이 작품 안에 있었다.",
        time: "2026년 12월 14일부터 15일까지. 이 웹진은 정해진 기한 안에서 만들어졌다.",
        purpose: "커뮤니케이션디자인(2) 수업의 과제. 이 웹진도 의뢰와 조건에 대한 응답이다.",
        neighbor: "화이트 큐브 웹 갤러리와 퍼즐형 웹진을 거쳐 지금의 형태가 되었다.",
        use: "스크린샷이 다시 작동한다. 처음 화면으로 돌아가 다시 볼 수 있다."
      },
      stage: () => `
        <div class="bg" data-l="place" style="background:#f6f6f7"></div>
        <div class="panel"></div>
        <div class="art" style="width:22vw">
          <div class="browser" data-l="place"><span>●●●</span><span class="url">Context Room · 지금 보고 있는 페이지</span></div>
          <div class="mini1">
            <div class="t">Context Room:<br>A space<br>that<br>restores context</div>
            <div class="p">맥락의 방 웹진 전경 사진</div>
            <div class="i">그래픽 디자인 전시 5관<br>2026. 12. 14 - 12. 15<br>커뮤니케이션디자인(2)</div>
            <div class="k"><img src="images/room1-poster.jpg" alt=""></div>
            <button class="again" type="button" data-l="use" id="again">처음부터 다시 보기 →</button>
          </div>
          <span class="status" data-off="use" style="top:auto;bottom:8px">스크린샷 · 클릭해도 반응하지 않음</span>
        </div>
        <div class="stamp" data-l="time" style="left:4%;top:5%">발행 2026. 12. 14 - 12. 15<br>제출 마감</div>
        <div class="pbox" data-l="purpose" style="left:3%;top:30%;width:min(210px,29%)"><h5>의뢰 · 과제</h5>커뮤니케이션디자인(2) 기말 프로젝트. 선정 도서의 질문에 웹진으로 답할 것.</div>
        <div class="proof" data-l="place" style="right:4%;top:5%">당신은 이미 이 작품 안에 있었다</div>
        <div data-l="neighbor" style="position:absolute;right:4%;bottom:16%;z-index:7;display:flex;flex-direction:column;align-items:flex-end;gap:6px">
          <div class="old"><div><b>01</b>화이트 큐브<br>웹 갤러리</div><div><b>02</b>퍼즐형<br>웹진</div></div>
          <span class="proof" style="position:static">폐기된 이전 기획</span>
        </div>
        <div class="closing" id="closing" hidden>당신이 켠 맥락 역시 하나의 편집이다.</div>`
    }
  ];

  /* ---------- 미술관 안의 동선 (월드 좌표) ---------- */
  const WP = [
    { x: 3300, y: 2675 }, { x: 2550, y: 2675 }, { x: 1750, y: 2675, room: 0 }, { x: 1750, y: 2305 }, { x: 1750, y: 1485 },
    { x: 3225, y: 1485 }, { x: 3825, y: 1485, room: 1 }, { x: 4425, y: 1485 }, { x: 5910, y: 1485 }, { x: 5910, y: 2385 },
    { x: 5910, y: 2750, room: 2 }, { x: 5910, y: 3120 }, { x: 5910, y: 4020 }, { x: 4425, y: 4020 }, { x: 3825, y: 4020, room: 3 },
    { x: 3825, y: 4385 }, { x: 3825, y: 5020, room: 4 }, { x: 3825, y: 5390 }, { x: 3825, y: 5900, exit: true }
  ];
  const ROOM_WP = [2, 6, 10, 14, 16];
  const WORLD_W = 7300, WORLD_H = 6600;
  const EXIT = { x: 2875, y: 5600, w: 1900, h: 760 };

  /* ---------- 화면 전환 ---------- */
  const screens = ["s1", "s2", "s3", "s4"];
  function show(id) {
    screens.forEach((s) => { $(s).hidden = s !== id && !(id === "s4" && s === "s3"); });
    document.body.classList.toggle("locked", id !== "s1");
    if (id === "s1") window.scrollTo(0, 0);
  }

  /* 1. 입장권 */
  const ticket = $("ticket");
  ticket.addEventListener("click", () => {
    ticket.classList.add("torn");
    setTimeout(() => {
      $("s1").classList.add("fade");
      setTimeout(() => { show("s2"); $("s1").classList.remove("fade"); ticket.classList.remove("torn"); }, 450);
    }, 650);
  });

  /* 2. 지도 */
  buildMap($("bigmap"));
  $("bigmap").addEventListener("click", (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    if (b.dataset.key === "hall") enterWorld();
    else enterWorld(+b.dataset.key);
  });

  /* 3. 미술관 안 */
  const scroller = $("scroller"), world = $("world");
  world.style.width = WORLD_W + "px";
  world.style.height = WORLD_H + "px";

  function el(tag, cls, css, html) {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (css) d.style.cssText = css;
    if (html != null) d.innerHTML = html;
    world.appendChild(d);
    return d;
  }

  // 복도 (지도와 같은 회색 띠)
  MAP_LINKS.concat([[755, 1078, 20, 42]]).forEach(([x, y, w, h]) => {
    el("div", "w-lk", `left:${x * S}px;top:${y * S}px;width:${w * S}px;height:${h * S}px`);
  });

  // 바닥 화살표와 다음 방 표시
  for (let i = 0; i < WP.length - 1; i++) {
    const a = WP[i], b = WP[i + 1];
    const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
    const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    const ch = dx > 0 ? "›" : dx < 0 ? "‹" : dy > 0 ? "⌄" : "⌃";
    for (let s = 120; s < len - 60; s += 220) {
      el("span", "w-chev", `left:${a.x + dx * s}px;top:${a.y + dy * s}px`, ch);
    }
    if (len > 600) {
      const next = nextName(i);
      const arrow = dx > 0 ? "→" : dx < 0 ? "←" : dy > 0 ? "↓" : "↑";
      el("span", "w-floor", `left:${a.x + dx * 160 + (dy ? 70 : -40)}px;top:${a.y + dy * 160 + (dx ? 64 : -10)}px`, `${arrow} ${next}`);
    }
  }

  // 방
  ROOMS.forEach((r, i) => {
    const m = MAP_ROOMS[i + 1].r;
    const X = m[0] * S, Y = m[1] * S, W = m[2] * S, H = m[3] * S;
    const room = el("div", "w-room", `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`,
      `<div class="lab">${r.name}<b>${r.title}</b></div>`);
    const art = document.createElement("button");
    art.type = "button";
    art.className = "w-art";
    art.setAttribute("aria-label", `${r.title} 앞으로 다가가기`);
    art.style.width = r.world.w + "px";
    art.innerHTML = r.world.mini ? miniCover() : `<img src="${r.world.img}" alt="${r.world.alt}">`;
    art.addEventListener("click", () => openRoom(i));
    room.appendChild(art);
    // 세로 가운데 정렬 (이미지 비율로 높이 계산)
    const ah = r.world.w * r.world.ratio;
    art.style.left = "140px";
    art.style.top = Math.max(100, (H - ah) / 2 + 20) + "px";
    const cap = document.createElement("div");
    cap.className = "w-cap";
    cap.style.cssText = `left:${140 + r.world.w + 110}px;bottom:110px`;
    cap.innerHTML = `<b>${r.meta[0][1]}</b>${r.title}<br>${r.meta[1][1]} · ${r.meta[2][1]}`;
    room.appendChild(cap);
    const go = document.createElement("div");
    go.className = "w-go";
    go.style.cssText = `left:${140 + r.world.w + 110}px;bottom:70px`;
    go.textContent = "+ 작품을 눌러서 입장";
    room.appendChild(go);
  });

  // 홀
  const HX = 2605, HY = 2120, HW = 2445, HH = 1260;
  el("div", "w-room", `left:${HX}px;top:${HY}px;width:${HW}px;height:${HH}px`, `<div class="lab">홀</div>`);
  el("div", "w-lk", `left:${HX}px;top:2625px;width:700px;height:100px;opacity:.55`);
  el("div", "hall-banner", `left:${HX + 160}px;top:${HY + 60}px;width:1150px;height:420px`, `
    <div class="bn-title">Context Room:</div>
    <ul>
      <li class="cur"><span>(●)</span>홀</li>
      ${ROOMS.map((r) => `<li><span>( )</span>${r.name} · ${r.title}</li>`).join("")}
    </ul>
    <p>포스터, 타이틀, 뮤직비디오, 게임 화면은 원래 미술관을 위해 만들어지지 않았다. 흰 벽은 이들을 작품으로 만들지만, 그 대가로 쓰이던 장소와 시간과 목적을 지운다.</p>
    <span class="ph">[홀 이미지 자리]</span>`);
  el("div", "walltext", `position:absolute;left:${HX + 1420}px;top:${HY + 70}px;width:600px`, `
    <h3>편집자의 글</h3>
    <h2>미술관은 무엇을 지우고,<br>무엇을 덧씌우는가</h2>
    <p>선정 도서 《누가 화이트 큐브를 두려워하랴》는 하나의 질문에서 출발한다. 그래픽 디자인을 어떻게 전시할 것인가.</p>
    <p>흰 벽과 넓은 여백, 작가명과 소장처를 적은 캡션은 그 자체로 하나의 맥락이다. 미술관은 단순한 건물이 아니라 무엇을 작품으로 볼지 정하는 제도다.</p>
    <p>다섯 작품은 미술관이 지우는 것을 서로 다른 방식으로 보여주도록 골랐다. 포스터는 멈춰 있는 인쇄물, 타이틀 시퀀스는 움직이는 영상, 뮤직비디오는 소리, 게임은 손으로 하는 조작이다. 마지막 방에는 이 웹진 자체를 걸었다.</p>
    <p>방마다 처음에는 ‘미술관’만 켜져 있다. 아래 패널에서 맥락을 하나씩 켜고, 회색 캡션은 손으로 끌어 벽에서 떼어낼 수 있다. 회색은 미술관이 붙인 것, 빨강은 원래 있던 것이다.</p>`);
  el("div", "rules", `left:${HX + 160}px;top:${HY + 660}px`, `
    <h3>관람 안내</h3>
    <div><span>1</span><span>작품에 손대지 마세요</span></div>
    <div><span>2</span><span>조용히 관람해 주세요</span></div>
    <div><span>3</span><span>정해진 동선을 따라 주세요</span></div>
    <div><span>4</span><span>캡션은 그대로 두세요</span></div>`);
  el("div", "sign", `left:${HX + 40}px;top:${HY + 440}px`, "← 제 1 전시실 · 관람 순서");

  // 출구: 내용은 추후 채움
  el("div", "exit", `left:${EXIT.x}px;top:${EXIT.y}px;width:${EXIT.w}px;height:${EXIT.h}px`, "");

  function miniCover() {
    return `<div class="mini1"><div class="t">Context Room:<br>A space<br>that<br>restores context</div><div class="p">맥락의 방 웹진 전경 사진</div><div class="i">그래픽 디자인 전시 5관<br>2026. 12. 14 - 12. 15<br>커뮤니케이션디자인(2)</div><div class="k"><img src="images/room1-poster.jpg" alt=""></div></div>`;
  }

  function nextName(segIndex) {
    for (let j = segIndex + 1; j < WP.length; j++) {
      if (WP[j].room != null) return ROOMS[WP[j].room].name;
      if (WP[j].exit) return "출구";
    }
    return "출구";
  }

  function scrollToPoint(x, y, smooth) {
    scroller.scrollTo({ left: x - scroller.clientWidth / 2, top: y - scroller.clientHeight / 2, behavior: smooth ? "smooth" : "auto" });
  }

  function enterWorld(roomIndex) {
    show("s3");
    requestAnimationFrame(() => {
      if (roomIndex == null) scroller.scrollTo({ left: HX - 60, top: HY - 60 });
      else { const p = WP[ROOM_WP[roomIndex]]; scrollToPoint(p.x, p.y); }
      scroller.focus({ preventScroll: true });
      updateHint();
    });
  }
  $("toMap").addEventListener("click", () => show("s2"));

  // 방향 안내
  function closestOnRoute(px, py) {
    let best = { d: Infinity, i: 0, t: 0, x: 0, y: 0 };
    for (let i = 0; i < WP.length - 1; i++) {
      const a = WP[i], b = WP[i + 1];
      const vx = b.x - a.x, vy = b.y - a.y, L = vx * vx + vy * vy;
      let t = L ? ((px - a.x) * vx + (py - a.y) * vy) / L : 0;
      t = Math.max(0, Math.min(1, t));
      const x = a.x + vx * t, y = a.y + vy * t, d = Math.hypot(px - x, py - y);
      if (d < best.d) best = { d, i, t, x, y };
    }
    return best;
  }
  const DIRS = {
    r: ["→", "오른쪽으로 가로 스크롤", "Shift + 휠 · 트랙패드 좌우 · 드래그"],
    l: ["←", "왼쪽으로 가로 스크롤", "Shift + 휠 · 트랙패드 좌우 · 드래그"],
    d: ["↓", "아래로 스크롤", "휠 · 트랙패드 위아래"],
    u: ["↑", "위로 스크롤", "휠 · 트랙패드 위아래"]
  };
  function dirOf(a, b) { return b.x > a.x ? "r" : b.x < a.x ? "l" : b.y > a.y ? "d" : "u"; }
  function inRoom(px, py) {
    for (let i = 0; i < ROOMS.length; i++) {
      const [x, y, w, h] = MAP_ROOMS[i + 1].r;
      if (px > x * S && px < (x + w) * S && py > y * S && py < (y + h) * S) return i;
    }
    return -1;
  }
  function updateHint() {
    if ($("s3").hidden) return;
    const px = scroller.scrollLeft + scroller.clientWidth / 2;
    const py = scroller.scrollTop + scroller.clientHeight / 2;
    const c = closestOnRoute(px, py);
    let seg = c.i;
    if (c.t > .92 && seg < WP.length - 2) seg++;
    const a = WP[seg], b = WP[seg + 1];
    let [arw, txt, sub] = DIRS[dirOf(a, b)];
    const room = inRoom(px, py);
    if (c.d > 650) {
      const k = Math.abs(c.x - px) > Math.abs(c.y - py) ? (c.x > px ? "r" : "l") : (c.y > py ? "d" : "u");
      arw = DIRS[k][0]; txt = "복도로 돌아가기"; sub = DIRS[k][1];
    } else if (room >= 0) {
      arw = "+"; txt = `${ROOMS[room].name} · 작품을 눌러서 입장`; sub = `이어서 ${DIRS[dirOf(a, b)][1]}`;
    } else {
      sub = `다음: ${nextName(seg)} · ${sub}`;
    }
    if (WP[seg + 1].exit && py > EXIT.y) { arw = "✓"; txt = "출구 · 맺으며"; sub = "관람을 마쳤습니다"; }
    const hint = $("hint");
    if (hint) { $("hintArw").textContent = arw; $("hintTxt").textContent = txt; $("hintSub").textContent = sub; }
    // 미니맵 현재 위치
    const you = miniYou;
    you.style.left = pct(scroller.scrollLeft / S, MW);
    you.style.top = pct(scroller.scrollTop / S, MH);
    you.style.width = pct(scroller.clientWidth / S, MW);
    you.style.height = pct(scroller.clientHeight / S, MH);
  }
  scroller.addEventListener("scroll", updateHint, { passive: true });
  window.addEventListener("resize", updateHint);

  // 미니맵 (평면도): 누르면 그 자리로 이동
  const mini = $("minimap");
  buildMap(mini);
  const miniYou = document.createElement("div");
  miniYou.className = "you";
  mini.appendChild(miniYou);
  mini.addEventListener("click", (e) => {
    const r = mini.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * MW * S;
    const y = (e.clientY - r.top) / r.height * MH * S;
    scrollToPoint(x, y, true);
  });

  // 마우스로 끌어서 둘러보기
  let pan = null;
  scroller.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button, a")) return;
    pan = { x: e.clientX, y: e.clientY, l: scroller.scrollLeft, t: scroller.scrollTop, id: e.pointerId };
    scroller.setPointerCapture(e.pointerId);
    scroller.classList.add("dragging");
  });
  scroller.addEventListener("pointermove", (e) => {
    if (!pan) return;
    scroller.scrollLeft = pan.l - (e.clientX - pan.x);
    scroller.scrollTop = pan.t - (e.clientY - pan.y);
  });
  const endPan = () => { pan = null; scroller.classList.remove("dragging"); };
  scroller.addEventListener("pointerup", endPan);
  scroller.addEventListener("pointercancel", endPan);

  /* ---------- 4. 작품 방 ---------- */
  const stage = $("stage");
  let cur = 0, st = {}, peeled = false, tab = "about";

  function openRoom(i) {
    cur = i;
    st = {};
    ORDER.forEach((k) => { st[k] = k === "institution"; });
    peeled = false;
    tab = "about";
    const r = ROOMS[i];
    stopGame();
    stage.innerHTML = r.stage();
    const oldMeta = $("s4").querySelector(".meta");
    if (oldMeta) oldMeta.remove();
    $("s4").insertAdjacentHTML("beforeend", metaHTML(r));
    $("wTitle").textContent = r.title;
    $("wSub").textContent = r.sub;
    $("toggles").innerHTML = r.keys.map((k) =>
      `<label class="tg${k === "institution" ? " inst" : ""}"><input type="checkbox" data-k="${k}"${st[k] ? " checked" : ""}><span>${LABEL[k]}</span></label>`
    ).join("");
    $("nextBtn").textContent = i === ROOMS.length - 1 ? "출구로 →" : "다음 방으로 →";
    const again = $("again");
    if (again) again.addEventListener("click", restart);
    stage.querySelectorAll(".pad button").forEach((b) => b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const [x, y] = b.dataset.d.split(",").map(Number);
      if (G) G.want = { x, y };
    }));
    setupPeel();
    show("s4");
    apply();
  }

  function metaHTML(r) {
    return `<dl class="meta" tabindex="0" role="button" aria-label="캡션. 끌어서 옮기거나 화면 밖으로 던져 없앨 수 있습니다">${r.meta.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>`;
  }

  function apply() {
    const r = ROOMS[cur];
    ORDER.forEach((k) => stage.classList.toggle("on-" + k, !!st[k]));
    stage.querySelectorAll("[data-l]").forEach((e) => { e.hidden = !st[e.dataset.l]; });
    stage.querySelectorAll("[data-off]").forEach((e) => { e.hidden = !!st[e.dataset.off]; });
    const meta = $("s4").querySelector(".meta");
    if (meta) {
      if (st.institution && meta.dataset.gone) {
        delete meta.dataset.gone;
        meta._pos = { x: 0, y: 0 };
        meta.style.transform = "";
        meta.style.opacity = "";
      }
      meta.hidden = !st.institution;
    }
    const closing = $("closing");
    if (closing) closing.hidden = !r.keys.every((k) => k === "institution" || st[k]);
    const n = r.keys.filter((k) => k !== "institution" && st[k]).length;
    $("noteN").textContent = n ? n : "";
    renderTab();
    if (cur === 3) { if (st.use) startGame(); else stopGame(); }
  }

  function renderTab() {
    const r = ROOMS[cur];
    $("tabAbout").setAttribute("aria-selected", tab === "about");
    $("tabNotes").setAttribute("aria-selected", tab === "notes");
    if (tab === "about") {
      $("tabBody").innerHTML = `<div class="essay">${r.essay.map((p) => `<p>${p}</p>`).join("")}<p class="fn">${r.fn}</p></div>`;
      return;
    }
    const active = r.keys.filter((k) => st[k]);
    let html = "";
    if (!st.institution && peeled) {
      html += `<div class="note inst"><div class="k">미술관 · 던져 버림</div><p>캡션을 화면 밖으로 던져 버렸다. 미술관이 붙인 이름표가 사라지자 작품은 소장품이 아니라 원래의 인쇄물, 영상, 게임, 웹사이트로 남는다. ‘미술관’을 다시 켜면 캡션이 벽으로 돌아온다.</p></div>`;
    }
    html += active.map((k) => `<div class="note${k === "institution" ? " inst" : ""}"><div class="k">${LABEL[k]}</div><p>${r.notes[k]}</p></div>`).join("");
    $("tabBody").innerHTML = html || `<p style="color:#777">모든 레이어가 꺼져 있습니다. 작품만 남았습니다.</p>`;
  }
  $("tabAbout").addEventListener("click", () => { tab = "about"; renderTab(); });
  $("tabNotes").addEventListener("click", () => { tab = "notes"; renderTab(); });

  $("toggles").addEventListener("change", (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    st[k] = e.target.checked;
    if (k === "institution") peeled = false;
    tab = "notes";
    apply();
  });

  function leaveRoom(toWp) {
    stopGame();
    show("s3");
    const p = WP[toWp];
    requestAnimationFrame(() => { scrollToPoint(p.x, p.y); scroller.focus({ preventScroll: true }); updateHint(); });
  }
  $("closeRoom").addEventListener("click", () => leaveRoom(ROOM_WP[cur]));
  $("backBtn").addEventListener("click", () => leaveRoom(ROOM_WP[cur]));
  $("nextBtn").addEventListener("click", () => leaveRoom(Math.min(ROOM_WP[cur] + 2, WP.length - 1)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("s4").hidden) leaveRoom(ROOM_WP[cur]);
  });

  function restart() {
    stopGame();
    show("s1");
  }

  /* 캡션: 끌어서 아무 곳에나 옮겨 붙이고, 화면 밖으로 던지면 사라진다 */
  function setupPeel() {
    const lab = $("s4").querySelector(".meta");
    if (!lab) return;
    lab._pos = { x: 0, y: 0 };
    let drag = false, sx = 0, sy = 0, bx = 0, by = 0, ox = 0, oy = 0, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0;
    const place = (x, y, rot) => { lab.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; };
    lab.addEventListener("pointerdown", (e) => {
      if (!st.institution || lab.dataset.gone) return;
      drag = true;
      sx = lx = e.clientX; sy = ly = e.clientY; lt = performance.now(); vx = vy = 0;
      bx = ox = lab._pos.x; by = oy = lab._pos.y;
      try { lab.setPointerCapture(e.pointerId); } catch (_) {}
      lab.classList.add("dragging");
      e.preventDefault();
    });
    lab.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const now = performance.now(), dt = Math.max(1, now - lt);
      vx = vx * 0.5 + ((e.clientX - lx) / dt) * 0.5;
      vy = vy * 0.5 + ((e.clientY - ly) / dt) * 0.5;
      lx = e.clientX; ly = e.clientY; lt = now;
      ox = bx + e.clientX - sx; oy = by + e.clientY - sy;
      place(ox, oy, Math.max(-10, Math.min(10, vx * 6)));
    });
    lab.addEventListener("pointerup", () => {
      if (!drag) return;
      drag = false;
      lab.classList.remove("dragging");
      if (performance.now() - lt > 90) { vx = 0; vy = 0; } // 멈췄다가 놓으면 던진 게 아님
      const r = lab.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const outside = cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight;
      const flung = Math.hypot(vx, vy) > 1.6;
      if (outside || flung) throwAway(lab, ox, oy, vx, vy);
      else { lab._pos = { x: ox, y: oy }; place(ox, oy, 0); }
    });
    lab.addEventListener("pointercancel", () => {
      drag = false;
      lab.classList.remove("dragging");
      place(lab._pos.x, lab._pos.y, 0);
    });
    lab.addEventListener("keydown", (e) => {
      if (["Delete", "Backspace"].includes(e.key) && st.institution) { e.preventDefault(); throwAway(lab, lab._pos.x, lab._pos.y, -1.5, 1); }
    });
  }
  function throwAway(lab, x, y, vx, vy) {
    let n = Math.hypot(vx, vy);
    if (n < 0.5) { vx = x <= 0 ? -1 : 1; vy = 0.5; n = Math.hypot(vx, vy); }
    const d = Math.max(window.innerWidth, window.innerHeight) * 1.3;
    lab.dataset.gone = "1";
    lab.style.transition = "transform .55s cubic-bezier(.2,.6,.4,1), opacity .55s ease";
    lab.style.transform = `translate(${x + vx / n * d}px,${y + vy / n * d}px) rotate(${vx >= 0 ? 35 : -35}deg)`;
    lab.style.opacity = "0";
    setTimeout(() => {
      lab.style.transition = "";
      peeled = true;
      st.institution = false;
      const cb = $("toggles").querySelector('[data-k="institution"]');
      if (cb) cb.checked = false;
      tab = "notes";
      apply();
    }, 560);
  }

  /* 오마주 미로 게임 (캐릭터 없음) */
  const MAZE = ["###########", "#....#....#", "#.##.#.##.#", "#.........#", "#.##.#.##.#", "#....#....#", "##.#####.##", "#.........#", "###########"];
  const CELL = 22;
  let G = null, timer = null;
  function gInit(keep) {
    const score = keep && G ? G.score : 0;
    G = { grid: MAZE.map((r) => r.split("")), p: { x: 1, y: 1 }, dir: { x: 0, y: 0 }, want: { x: 1, y: 0 }, e: { x: 9, y: 7 }, edir: { x: -1, y: 0 }, score, tick: 0 };
    G.grid[1][1] = " ";
  }
  const open = (x, y) => G.grid[y] && G.grid[y][x] && G.grid[y][x] !== "#";
  function step() {
    const p = G.p;
    if (open(p.x + G.want.x, p.y + G.want.y)) G.dir = { ...G.want };
    if (open(p.x + G.dir.x, p.y + G.dir.y)) { p.x += G.dir.x; p.y += G.dir.y; }
    if (G.grid[p.y][p.x] === ".") { G.grid[p.y][p.x] = " "; G.score += 10; }
    G.tick++;
    if (G.tick % 2 === 0) {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => open(G.e.x + x, G.e.y + y));
      let opts = dirs.filter(([x, y]) => !(x === -G.edir.x && y === -G.edir.y));
      if (!opts.length) opts = dirs;
      opts.sort((a, b) => (Math.abs(G.e.x + a[0] - p.x) + Math.abs(G.e.y + a[1] - p.y)) - (Math.abs(G.e.x + b[0] - p.x) + Math.abs(G.e.y + b[1] - p.y)));
      const [dx, dy] = Math.random() < .2 && opts.length > 1 ? opts[1] : opts[0];
      G.e.x += dx; G.e.y += dy; G.edir = { x: dx, y: dy };
    }
    if (G.e.x === p.x && G.e.y === p.y) gInit(false);
    else if (!G.grid.some((r) => r.includes("."))) gInit(true);
    const sc = $("sc");
    if (sc) sc.textContent = G.score.toLocaleString("ko-KR");
    draw();
  }
  function draw() {
    const c = $("game");
    if (!c) return;
    const x = c.getContext("2d");
    x.fillStyle = "#0d0d12"; x.fillRect(0, 0, c.width, c.height);
    G.grid.forEach((row, j) => row.forEach((ch, i) => {
      if (ch === "#") { x.fillStyle = "#34343f"; x.fillRect(i * CELL + 1, j * CELL + 1, CELL - 2, CELL - 2); }
      else if (ch === ".") { x.fillStyle = "#e9e9ee"; x.fillRect(i * CELL + CELL / 2 - 2, j * CELL + CELL / 2 - 2, 4, 4); }
    }));
    x.fillStyle = "#e2553f"; x.fillRect(G.p.x * CELL + 4, G.p.y * CELL + 4, CELL - 8, CELL - 8);
    x.strokeStyle = "#ffffff"; x.lineWidth = 2; x.strokeRect(G.e.x * CELL + 5, G.e.y * CELL + 5, CELL - 10, CELL - 10);
  }
  function startGame() { if (timer) return; gInit(false); draw(); timer = setInterval(step, 170); }
  function stopGame() { if (timer) { clearInterval(timer); timer = null; } }
  document.addEventListener("keydown", (e) => {
    if (!timer) return;
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (m) { e.preventDefault(); G.want = { x: m[0], y: m[1] }; }
  });

  show("s1");
})();
