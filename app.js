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
  const LABEL = { institution: "미술관", place: "장소", time: "시간", purpose: "목적", neighbor: "연결", use: "사용", sound: "소리", device: "기기" };
  const lab = (r, k) => (r.labels && r.labels[k]) || LABEL[k]; // 방마다 이름을 바꿀 수 있다
  const ORDER = ["institution", "place", "time", "purpose", "neighbor", "sound", "device", "use"];

  const ROOMS = [
    {
      name: "제 1 전시실", title: "톤할레 콘서트 포스터", rep: "purpose",
      sub: "요제프 뮐러브로크만 · 1951",
      keys: ["institution", "purpose", "place", "time"],
      meta: [["작가.", "요제프 뮐러브로크만"], ["연도.", "1951"], ["매체.", "인쇄 포스터"], ["소장.", "[소장처 기입]"]],
      world: { img: "images/room1-poster.jpg", w: 376, ratio: 933 / 664, alt: "요제프 뮐러브로크만의 톤할레 연주회 포스터" },
      essay: [
        "엄격한 구성, 기하학적 도형, 절제된 산세리프. 보랏빛 바탕 위로 쐐기 모양의 삼각형들이 사선으로 흩어지고, 아래쪽에는 세로선을 사이에 두고 연주회 정보가 두 단으로 정렬되어 있다.",
        "하지만 포스터 오른쪽 아래의 작은 글자들은 단순한 장식이 아니다. 톤할레 대연주홀. 무소륵스키, 슈만, 차이콥스키. 지휘 에리히 슈미트, 피아노 아르투르 루빈스타인. 이 포스터는 특별 연주회의 정보를 알려주며, 표를 팔기 위한 광고의 역할을 수행했다."
      ],
      fn: "포스터 속 공연 정보는 포스터 원문에서 옮겼다. 이미지 출처와 소장처 [기입].",
      notes: {
        institution: "뉴욕현대미술관(MoMA)이 이 포스터를 소장하고 있다. 1953년, 석판 인쇄, 100 × 69.9cm",
        purpose: "1951년 10월 16일 톤할레 대연주홀에서 열린 특별 연주회(Extra-Konzert)의 포스터다. 뮐러브로크만은 1950년부터 1970년대까지 톤할레의 포스터와 프로그램북을 맡았고, 이 포스터도 연주회를 위해 만들어졌다.",
        place: "포스터가 붙은 취리히의 거리. 지나가는 사람이 멈춰 서서 날짜와 연주곡을 읽고 예매처를 확인하는 자리였다.",
        time: "인쇄되어 거리에 붙은 날부터 공연 날 밤까지 소명을 다한 뒤, 이 포스터는 효력을 잃어버렸다."
      },

      stage: () => `
        <div class="bg street photo" data-l="place" role="img" aria-label="벽돌과 흰 회벽이 있는 도시 거리의 건물 벽"></div>
        <div class="panel"></div>
        <div class="art r1" style="width:calc(62vh * 664 / 933)">
          <div class="series" data-l="purpose" aria-hidden="true">
            <span style="--x:-2;background-image:url(images/tonhalle-1.jpg)"></span><span style="--x:-1;background-image:url(images/tonhalle-3.jpg)"></span><span style="--x:1;background-image:url(images/tonhalle-2.jpg)"></span><span style="--x:2;background-image:url(images/tonhalle-4.jpg)"></span>
          </div>
          <img class="orig" src="images/room1-poster.jpg" alt="요제프 뮐러브로크만의 톤할레 연주회 포스터">
          <span class="hl" data-l="purpose" aria-hidden="true"></span>
          <span class="tix" data-l="purpose" aria-hidden="true"></span>
          <span class="flapw" data-l="time" aria-hidden="true"><span class="flap"></span></span>
          <span class="cover" data-l="time" aria-hidden="true"></span>
        </div>
        <div class="crowd" data-l="purpose" aria-hidden="true">
          <i class="walker w1"><img src="images/person-a.png" alt=""></i><i class="walker w2"><img src="images/person-c.png" alt=""></i><i class="walker w3"><img src="images/person-b.png" alt=""></i>
        </div>
`
    },
    {
      name: "제 2 전시실", title: "「현기증」 타이틀 시퀀스", rep: "neighbor",
      sub: "솔 바스 · 1958",
      keys: ["institution", "place", "neighbor", "use"], labels: { neighbor: "상황" },
      video: { file: "video/vertigo.mp4", yt: "SkLn8mamU78" },
      meta: [["작가.", "솔 바스"], ["연도.", "1958"], ["매체.", "영화 타이틀 시퀀스"], ["소장.", "[소장처 기입]"]],
      world: { img: "images/room2-vertigo.jpg", w: 600, ratio: 1 / 1.85, alt: "솔 바스 「현기증」 타이틀 시퀀스의 한 장면" },
      essay: [
        "1958년 앨프리드 히치콕 감독의 영화 「현기증」을 여는 약 3분 길이의 타이틀 시퀀스다. 그래픽 디자이너 솔 바스가 디자인했고, 화면에서 돌아가는 나선 그래픽은 애니메이터 존 휘트니가 만들었다. 음악은 버나드 허먼이 맡았다.",
        "미술관에서 영상은 대개 가만히 반복된다. 시작도 끝도 없으니 관객은 무작위로 들어오고 나간다.",
        "영화, 드라마가 시작되기 전에 분위기와 정보를 전달하는 타이틀 시퀀스는 그저 무의미하게 반복되기 위해 만들어지지 않았다. 객석의 불이 꺼지고, 이름들이 지나가고, 몇 분 뒤 영화가 시작된다. 바스의 소용돌이는 관객을 이야기 안으로 데려간다."
      ],
      fn: "「현기증」, 앨프리드 히치콕 감독, 1958. 음악 버나드 허먼. 수업 제출본에서는 필요한 구간만 발췌해 사용.",
      notes: {
        institution: "극장을 떠난 타이틀 시퀀스는 디자인 전시와 영상 아카이브에서 따로 상영되며, 솔 바스의 대표작이자 타이틀 디자인 역사의 이정표로 소개된다.",
        place: "관객은 불 꺼진 객석에 앉아 커다란 스크린으로 이 타이틀을 보았을 것이다. 「현기증」 타이틀 시퀀스는 아무 곳에서나 틀어 놓고 보는 영상이 아니라, 영화가 시작되기 전에 상영되는 영화 속 영화이다.",
        neighbor: "앨프리드 히치콕의 영화 「현기증」 본편 바로 앞에 붙은 오프닝이다. 킴 노박의 얼굴을 가까이 비추는 장면에서 나선이 피어나고, 타이틀이 끝나면 지붕 위 추격 장면으로 영화가 시작된다.",
        purpose: "출연진과 제작진의 이름을 알리는 크레디트이면서, 영화의 주제인 집착과 어지럼증을 첫 장면에서 예고하기 위해 만들어졌다. 솔 바스는 이 타이틀과 함께 영화 포스터도 디자인했다.",
        use: "2차 세계대전 대공포용 아날로그 컴퓨터를 개조해 그린 나선이 돌아가는 이 장면을, 전시실에 입장한 순간 틀어져 있는 무작위의 장면부터 보기보다 처음부터 천천히 감상해 보길 바란다."
      },

      stage: () => `
        <div class="bg theater" data-l="place"></div>
        <div class="panel"></div>
        <div class="art r2" style="width:60vw">
          <img src="images/room2-vertigo.jpg" alt="솔 바스 「현기증」 타이틀 시퀀스의 한 장면">
          <div class="yt" data-l="use"></div>
          <span class="dim" data-l="neighbor" aria-hidden="true"></span>
          <span class="screenlight" data-l="neighbor" aria-hidden="true"></span>
        </div>
        <div class="seats" data-l="place" aria-hidden="true"><svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice"><g fill="#3e0a0c"><path d="M-73.1 105 V71.7 Q-73.1 57.0 -58.4 57.0 H-35.3 Q-20.6 57.0 -20.6 71.7 V105 Z"/><path d="M-10.6 105 V71.7 Q-10.6 57.0 4.1 57.0 H27.2 Q41.9 57.0 41.9 71.7 V105 Z"/><path d="M51.9 105 V71.7 Q51.9 57.0 66.6 57.0 H89.7 Q104.4 57.0 104.4 71.7 V105 Z"/><path d="M114.4 105 V71.7 Q114.4 57.0 129.1 57.0 H152.2 Q166.9 57.0 166.9 71.7 V105 Z"/><path d="M176.9 105 V71.7 Q176.9 57.0 191.6 57.0 H214.7 Q229.4 57.0 229.4 71.7 V105 Z"/><path d="M239.4 105 V71.7 Q239.4 57.0 254.1 57.0 H277.2 Q291.9 57.0 291.9 71.7 V105 Z"/><path d="M301.9 105 V71.7 Q301.9 57.0 316.6 57.0 H339.7 Q354.4 57.0 354.4 71.7 V105 Z"/><path d="M364.4 105 V71.7 Q364.4 57.0 379.1 57.0 H402.2 Q416.9 57.0 416.9 71.7 V105 Z"/><path d="M426.9 105 V71.7 Q426.9 57.0 441.6 57.0 H464.7 Q479.4 57.0 479.4 71.7 V105 Z"/><path d="M520.6 105 V71.7 Q520.6 57.0 535.3 57.0 H558.4 Q573.1 57.0 573.1 71.7 V105 Z"/><path d="M583.1 105 V71.7 Q583.1 57.0 597.8 57.0 H620.9 Q635.6 57.0 635.6 71.7 V105 Z"/><path d="M645.6 105 V71.7 Q645.6 57.0 660.3 57.0 H683.4 Q698.1 57.0 698.1 71.7 V105 Z"/><path d="M708.1 105 V71.7 Q708.1 57.0 722.8 57.0 H745.9 Q760.6 57.0 760.6 71.7 V105 Z"/><path d="M770.6 105 V71.7 Q770.6 57.0 785.3 57.0 H808.4 Q823.1 57.0 823.1 71.7 V105 Z"/><path d="M833.1 105 V71.7 Q833.1 57.0 847.8 57.0 H870.9 Q885.6 57.0 885.6 71.7 V105 Z"/><path d="M895.6 105 V71.7 Q895.6 57.0 910.3 57.0 H933.4 Q948.1 57.0 948.1 71.7 V105 Z"/><path d="M958.1 105 V71.7 Q958.1 57.0 972.8 57.0 H995.9 Q1010.6 57.0 1010.6 71.7 V105 Z"/><path d="M1020.6 105 V71.7 Q1020.6 57.0 1035.3 57.0 H1058.4 Q1073.1 57.0 1073.1 71.7 V105 Z"/></g><g fill="#4d0d0f"><path d="M-51.5 170 V126.1 Q-51.5 108.0 -33.4 108.0 H-5.0 Q13.1 108.0 13.1 126.1 V170 Z"/><path d="M25.4 170 V126.1 Q25.4 108.0 43.5 108.0 H71.9 Q90.0 108.0 90.0 126.1 V170 Z"/><path d="M102.3 170 V126.1 Q102.3 108.0 120.4 108.0 H148.8 Q166.9 108.0 166.9 126.1 V170 Z"/><path d="M179.2 170 V126.1 Q179.2 108.0 197.3 108.0 H225.8 Q243.8 108.0 243.8 126.1 V170 Z"/><path d="M256.2 170 V126.1 Q256.2 108.0 274.2 108.0 H302.7 Q320.8 108.0 320.8 126.1 V170 Z"/><path d="M333.1 170 V126.1 Q333.1 108.0 351.2 108.0 H379.6 Q397.7 108.0 397.7 126.1 V170 Z"/><path d="M410.0 170 V126.1 Q410.0 108.0 428.1 108.0 H456.5 Q474.6 108.0 474.6 126.1 V170 Z"/><path d="M525.4 170 V126.1 Q525.4 108.0 543.5 108.0 H571.9 Q590.0 108.0 590.0 126.1 V170 Z"/><path d="M602.3 170 V126.1 Q602.3 108.0 620.4 108.0 H648.8 Q666.9 108.0 666.9 126.1 V170 Z"/><path d="M679.2 170 V126.1 Q679.2 108.0 697.3 108.0 H725.8 Q743.8 108.0 743.8 126.1 V170 Z"/><path d="M756.2 170 V126.1 Q756.2 108.0 774.2 108.0 H802.7 Q820.8 108.0 820.8 126.1 V170 Z"/><path d="M833.1 170 V126.1 Q833.1 108.0 851.2 108.0 H879.6 Q897.7 108.0 897.7 126.1 V170 Z"/><path d="M910.0 170 V126.1 Q910.0 108.0 928.1 108.0 H956.5 Q974.6 108.0 974.6 126.1 V170 Z"/><path d="M986.9 170 V126.1 Q986.9 108.0 1005.0 108.0 H1033.4 Q1051.5 108.0 1051.5 126.1 V170 Z"/></g><g fill="#5e1013"><path d="M-117.0 235 V180.5 Q-117.0 157.0 -93.5 157.0 H-56.5 Q-33.0 157.0 -33.0 180.5 V235 Z"/><path d="M-17.0 235 V180.5 Q-17.0 157.0 6.5 157.0 H43.5 Q67.0 157.0 67.0 180.5 V235 Z"/><path d="M83.0 235 V180.5 Q83.0 157.0 106.5 157.0 H143.5 Q167.0 157.0 167.0 180.5 V235 Z"/><path d="M183.0 235 V180.5 Q183.0 157.0 206.5 157.0 H243.5 Q267.0 157.0 267.0 180.5 V235 Z"/><path d="M283.0 235 V180.5 Q283.0 157.0 306.5 157.0 H343.5 Q367.0 157.0 367.0 180.5 V235 Z"/><path d="M383.0 235 V180.5 Q383.0 157.0 406.5 157.0 H443.5 Q467.0 157.0 467.0 180.5 V235 Z"/><path d="M533.0 235 V180.5 Q533.0 157.0 556.5 157.0 H593.5 Q617.0 157.0 617.0 180.5 V235 Z"/><path d="M633.0 235 V180.5 Q633.0 157.0 656.5 157.0 H693.5 Q717.0 157.0 717.0 180.5 V235 Z"/><path d="M733.0 235 V180.5 Q733.0 157.0 756.5 157.0 H793.5 Q817.0 157.0 817.0 180.5 V235 Z"/><path d="M833.0 235 V180.5 Q833.0 157.0 856.5 157.0 H893.5 Q917.0 157.0 917.0 180.5 V235 Z"/><path d="M933.0 235 V180.5 Q933.0 157.0 956.5 157.0 H993.5 Q1017.0 157.0 1017.0 180.5 V235 Z"/><path d="M1033.0 235 V180.5 Q1033.0 157.0 1056.5 157.0 H1093.5 Q1117.0 157.0 1117.0 180.5 V235 Z"/></g><g fill="#701417"><path d="M-146.2 300 V233.4 Q-146.2 204.0 -116.8 204.0 H-70.7 Q-41.2 204.0 -41.2 233.4 V300 Z"/><path d="M-21.2 300 V233.4 Q-21.2 204.0 8.2 204.0 H54.3 Q83.8 204.0 83.8 233.4 V300 Z"/><path d="M103.8 300 V233.4 Q103.8 204.0 133.2 204.0 H179.3 Q208.8 204.0 208.8 233.4 V300 Z"/><path d="M228.8 300 V233.4 Q228.8 204.0 258.1 204.0 H304.4 Q333.8 204.0 333.8 233.4 V300 Z"/><path d="M353.8 300 V233.4 Q353.8 204.0 383.1 204.0 H429.4 Q458.8 204.0 458.8 233.4 V300 Z"/><path d="M541.2 300 V233.4 Q541.2 204.0 570.6 204.0 H616.9 Q646.2 204.0 646.2 233.4 V300 Z"/><path d="M666.2 300 V233.4 Q666.2 204.0 695.6 204.0 H741.9 Q771.2 204.0 771.2 233.4 V300 Z"/><path d="M791.2 300 V233.4 Q791.2 204.0 820.6 204.0 H866.9 Q896.2 204.0 896.2 233.4 V300 Z"/><path d="M916.2 300 V233.4 Q916.2 204.0 945.6 204.0 H991.9 Q1021.2 204.0 1021.2 233.4 V300 Z"/><path d="M1041.2 300 V233.4 Q1041.2 204.0 1070.7 204.0 H1116.8 Q1146.2 204.0 1146.2 233.4 V300 Z"/></g></svg></div>`
    },
    {
      name: "제 3 전시실", title: "Sign o' the Times", rep: "time",
      sub: "프린스 · 1987",
      keys: ["institution", "purpose", "sound", "use"],
      video: { file: "video/sign.mp4", yt: "8EdxM72EZ94" },
      // 소리: 같은 앨범의 다른 곡. audio 폴더의 파일을 먼저 찾고, 없으면 yt(유튜브 ID)로 재생한다
      tracks: [
        { title: "Sign o' the Times", file: "audio/sign-o-the-times.mp3", yt: "8EdxM72EZ94" },
        { title: "U Got the Look", file: "audio/u-got-the-look.mp3", yt: "_jCuroTbqBI" },
        { title: "If I Was Your Girlfriend", file: "audio/if-i-was-your-girlfriend.mp3", yt: "TxdlbQ79RcM" },
        { title: "I Could Never Take the Place of Your Man", file: "audio/i-could-never-take-the-place-of-your-man.mp3", yt: "t5Px4jY1TVc" }
      ],
      meta: [["작가.", "프린스"], ["연도.", "1987"], ["매체.", "뮤직비디오"], ["출처.", "[공식 채널 기입]"]],
      world: { img: "images/room3-sign.jpg", w: 500, ratio: 3 / 4, alt: "프린스 「Sign o' the Times」 뮤직비디오 화면" },
      essay: [
        "1987년 3월 처음 방송된 이 영상은 프린스의 같은 이름 앨범의 첫 싱글을 위해 만들어졌다. 감독은 그래픽 디자이너 출신의 빌 코너스먼이고, 플로라 필름스가 제작했다. 가사를 화면의 주인공으로 삼은 이 영상은 가장 이른 시기의 가사 영상(lyric video) 가운데 하나로 꼽힌다.",
        "이 뮤직비디오에는 가수가 거의 등장하지 않는다. 화면을 채우는 것은 노래에 맞춰 나타나고 사라지는 글자들이다. 소리를 끄고 보면 글자들은 리듬감 있는 그래픽으로만 남는다."
      ],
      fn: "가사 원문은 인용하지 않고 다루는 주제만 서술한다. 영상은 공식 채널 업로드를 사용.",
      notes: {
        institution: "가수가 나오지 않고 가사만 움직이는 이 영상은, 오늘날 최초의 가사 영상(lyric video) 가운데 하나로 디자인 역사에서 다뤄진다.",
        sound: "「Sign o' the Times」는 같은 이름의 더블 앨범에 실린 한 곡이다. 같은 해 「If I Was Your Girlfriend」, 「U Got the Look」, 「I Could Never Take the Place of Your Man」이 차례로 싱글로 나왔다.",
        use: "그래픽 디자이너 출신 감독 빌 코너스먼이 만들었다. 가사 글자를 컴퓨터로 만든 3차원 공간 안에서 움직이게 해, 노래에 맞춰 글자가 나타나고 사라진다.",
        purpose: "1987년 2월에 나온 싱글이자, 같은 해 3월에 나온 더블 앨범 「Sign o' the Times」의 첫 곡을 알리기 위한 영상이다."
      },

      stage: () => `
        <div class="bg store" data-l="purpose"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1600" height="900" fill="#6b4325"/><rect x="0" y="0" width="1600" height="40" fill="#3b2414"/><rect x="0" y="40" width="1600" height="10" fill="#f4e7c3"/><g transform="translate(-57,70) rotate(0.3 75.0 150)"><rect width="150" height="150" fill="#e46f6f"/><path d="M0 150 L150 0 V150 Z" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(111,70) rotate(0.4 75.0 150)"><rect width="150" height="150" fill="#e46f6f"/><rect y="93.0" width="150" height="24.0" fill="#2b5d4a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(279,70) rotate(0.6 75.0 150)"><rect width="150" height="150" fill="#8e3b6a"/><rect y="93.0" width="150" height="24.0" fill="#e8b23a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(446,70) rotate(-1.8 75.0 150)"><rect width="150" height="150" fill="#1f1f22"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#e46f6f"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#e46f6f"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(617,70) rotate(-2.3 75.0 150)"><rect width="150" height="150" fill="#6b4c9a"/><path d="M0 150 L150 0 V150 Z" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(787,70) rotate(0.6 75.0 150)"><rect width="150" height="150" fill="#b8b2a6"/><rect y="93.0" width="150" height="24.0" fill="#f0d7a1"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(947,70) rotate(0.1 75.0 150)"><rect width="150" height="150" fill="#e46f6f"/><circle cx="75.0" cy="72.0" r="39.0" fill="#c23b2a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1110,70) rotate(0.5 75.0 150)"><rect width="150" height="150" fill="#e9e4d8"/><path d="M0 150 L150 0 V150 Z" fill="#d97a3a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1277,70) rotate(1.7 75.0 150)"><rect width="150" height="150" fill="#f0d7a1"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#e9e4d8"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#e9e4d8"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1447,70) rotate(-0.0 75.0 150)"><rect width="150" height="150" fill="#1f1f22"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><rect x="0" y="220" width="1600" height="16" fill="#b9804b"/><rect x="0" y="236" width="1600" height="8" fill="#4e2f18"/><g transform="translate(-35,270) rotate(2.5 75.0 150)"><rect width="150" height="150" fill="#d97a3a"/><circle cx="75.0" cy="72.0" r="39.0" fill="#2b5d4a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(129,270) rotate(1.3 75.0 150)"><rect width="150" height="150" fill="#5d8a5a"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#1f1f22"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#1f1f22"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(289,270) rotate(0.3 75.0 150)"><rect width="150" height="150" fill="#e8b23a"/><circle cx="75.0" cy="72.0" r="39.0" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(450,270) rotate(-1.0 75.0 150)"><rect width="150" height="150" fill="#e46f6f"/><circle cx="75.0" cy="72.0" r="39.0" fill="#c23b2a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(620,270) rotate(-1.4 75.0 150)"><rect width="150" height="150" fill="#c23b2a"/><circle cx="75.0" cy="72.0" r="39.0" fill="#3a7ca5"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(786,270) rotate(-0.5 75.0 150)"><rect width="150" height="150" fill="#b8b2a6"/><circle cx="75.0" cy="72.0" r="39.0" fill="#f0d7a1"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(956,270) rotate(1.4 75.0 150)"><rect width="150" height="150" fill="#e9e4d8"/><rect x="18.0" y="18.0" width="75.0" height="75.0" fill="#d97a3a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1117,270) rotate(-0.8 75.0 150)"><rect width="150" height="150" fill="#1f1f22"/><path d="M0 150 L150 0 V150 Z" fill="#e46f6f"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1278,270) rotate(-1.3 75.0 150)"><rect width="150" height="150" fill="#2f4b7c"/><circle cx="75.0" cy="72.0" r="39.0" fill="#c23b2a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1438,270) rotate(1.5 75.0 150)"><rect width="150" height="150" fill="#8e3b6a"/><rect y="93.0" width="150" height="24.0" fill="#b8b2a6"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><rect x="0" y="420" width="1600" height="16" fill="#b9804b"/><rect x="0" y="436" width="1600" height="8" fill="#4e2f18"/><g transform="translate(-24,470) rotate(0.0 75.0 150)"><rect width="150" height="150" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(138,470) rotate(0.7 75.0 150)"><rect width="150" height="150" fill="#d97a3a"/><circle cx="75.0" cy="72.0" r="39.0" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(304,470) rotate(-2.5 75.0 150)"><rect width="150" height="150" fill="#e9e4d8"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#5d8a5a"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#5d8a5a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(464,470) rotate(-1.6 75.0 150)"><rect width="150" height="150" fill="#e9e4d8"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#b8b2a6"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#b8b2a6"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(633,470) rotate(-2.3 75.0 150)"><rect width="150" height="150" fill="#e8b23a"/><rect y="93.0" width="150" height="24.0" fill="#1f1f22"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(800,470) rotate(-2.5 75.0 150)"><rect width="150" height="150" fill="#1f1f22"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#d97a3a"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#d97a3a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(964,470) rotate(-2.1 75.0 150)"><rect width="150" height="150" fill="#d97a3a"/><circle cx="75.0" cy="72.0" r="39.0" fill="#e9e4d8"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1133,470) rotate(-1.3 75.0 150)"><rect width="150" height="150" fill="#6b4c9a"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#5d8a5a"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#5d8a5a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1298,470) rotate(-0.2 75.0 150)"><rect width="150" height="150" fill="#f0d7a1"/><rect x="15.0" y="15.0" width="120.0" height="21.000000000000004" fill="#8e3b6a"/><rect x="15.0" y="45.0" width="75.0" height="9.0" fill="#8e3b6a"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><g transform="translate(1467,470) rotate(1.8 75.0 150)"><rect width="150" height="150" fill="#2f4b7c"/><rect y="93.0" width="150" height="24.0" fill="#b8b2a6"/><rect width="150" height="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/></g><rect x="0" y="620" width="1600" height="16" fill="#b9804b"/><rect x="0" y="636" width="1600" height="8" fill="#4e2f18"/><rect x="0" y="690" width="1600" height="210" fill="#4e2f18"/><rect x="0" y="731" width="7" height="149" fill="#e9e4d8"/><rect x="8" y="753" width="9" height="127" fill="#b8b2a6"/><rect x="18" y="755" width="6" height="125" fill="#b8b2a6"/><rect x="25" y="754" width="9" height="126" fill="#6b4c9a"/><rect x="35" y="732" width="8" height="148" fill="#8e3b6a"/><rect x="44" y="758" width="9" height="122" fill="#d97a3a"/><rect x="54" y="757" width="5" height="123" fill="#e8b23a"/><rect x="60" y="744" width="5" height="136" fill="#1f1f22"/><rect x="66" y="737" width="6" height="143" fill="#b8b2a6"/><rect x="73" y="752" width="8" height="128" fill="#d97a3a"/><rect x="82" y="745" width="9" height="135" fill="#1f1f22"/><rect x="92" y="755" width="9" height="125" fill="#b8b2a6"/><rect x="102" y="756" width="5" height="124" fill="#e9e4d8"/><rect x="108" y="743" width="8" height="137" fill="#6b4c9a"/><rect x="117" y="741" width="9" height="139" fill="#e8b23a"/><rect x="127" y="754" width="7" height="126" fill="#e9e4d8"/><rect x="135" y="758" width="5" height="122" fill="#1f1f22"/><rect x="141" y="746" width="8" height="134" fill="#e9e4d8"/><rect x="150" y="759" width="5" height="121" fill="#2f4b7c"/><rect x="156" y="749" width="7" height="131" fill="#3a7ca5"/><rect x="164" y="756" width="9" height="124" fill="#e8b23a"/><rect x="174" y="756" width="7" height="124" fill="#8e3b6a"/><rect x="182" y="739" width="7" height="141" fill="#b8b2a6"/><rect x="190" y="742" width="9" height="138" fill="#2f4b7c"/><rect x="200" y="759" width="9" height="121" fill="#c23b2a"/><rect x="210" y="731" width="8" height="149" fill="#5d8a5a"/><rect x="219" y="730" width="7" height="150" fill="#c23b2a"/><rect x="227" y="741" width="5" height="139" fill="#6b4c9a"/><rect x="233" y="745" width="5" height="135" fill="#e8b23a"/><rect x="239" y="750" width="7" height="130" fill="#2f4b7c"/><rect x="247" y="758" width="5" height="122" fill="#8e3b6a"/><rect x="253" y="749" width="9" height="131" fill="#b8b2a6"/><rect x="263" y="732" width="5" height="148" fill="#b8b2a6"/><rect x="269" y="735" width="6" height="145" fill="#5d8a5a"/><rect x="276" y="758" width="7" height="122" fill="#6b4c9a"/><rect x="284" y="732" width="8" height="148" fill="#e8b23a"/><rect x="293" y="730" width="8" height="150" fill="#2b5d4a"/><rect x="302" y="733" width="5" height="147" fill="#8e3b6a"/><rect x="308" y="760" width="9" height="120" fill="#f0d7a1"/><rect x="318" y="748" width="8" height="132" fill="#f0d7a1"/><rect x="327" y="741" width="5" height="139" fill="#e8b23a"/><rect x="333" y="758" width="5" height="122" fill="#6b4c9a"/><rect x="339" y="752" width="5" height="128" fill="#d97a3a"/><rect x="345" y="748" width="7" height="132" fill="#b8b2a6"/><rect x="353" y="746" width="9" height="134" fill="#8e3b6a"/><rect x="363" y="734" width="8" height="146" fill="#3a7ca5"/><rect x="372" y="744" width="5" height="136" fill="#2b5d4a"/><rect x="378" y="760" width="9" height="120" fill="#1f1f22"/><rect x="388" y="758" width="9" height="122" fill="#8e3b6a"/><rect x="398" y="753" width="5" height="127" fill="#b8b2a6"/><rect x="404" y="745" width="5" height="135" fill="#2b5d4a"/><rect x="410" y="739" width="9" height="141" fill="#8e3b6a"/><rect x="420" y="732" width="7" height="148" fill="#c23b2a"/><rect x="428" y="751" width="7" height="129" fill="#2f4b7c"/><rect x="436" y="754" width="9" height="126" fill="#3a7ca5"/><rect x="446" y="736" width="6" height="144" fill="#5d8a5a"/><rect x="453" y="745" width="8" height="135" fill="#e9e4d8"/><rect x="462" y="748" width="7" height="132" fill="#6b4c9a"/><rect x="470" y="754" width="7" height="126" fill="#6b4c9a"/><rect x="478" y="735" width="8" height="145" fill="#2b5d4a"/><rect x="487" y="732" width="6" height="148" fill="#e9e4d8"/><rect x="494" y="753" width="8" height="127" fill="#f0d7a1"/><rect x="503" y="754" width="7" height="126" fill="#2f4b7c"/><rect x="511" y="745" width="6" height="135" fill="#5d8a5a"/><rect x="518" y="738" width="5" height="142" fill="#e8b23a"/><rect x="524" y="734" width="7" height="146" fill="#2f4b7c"/><rect x="532" y="746" width="5" height="134" fill="#8e3b6a"/><rect x="538" y="731" width="7" height="149" fill="#e9e4d8"/><rect x="546" y="748" width="8" height="132" fill="#6b4c9a"/><rect x="555" y="745" width="9" height="135" fill="#6b4c9a"/><rect x="565" y="738" width="7" height="142" fill="#e46f6f"/><rect x="573" y="746" width="9" height="134" fill="#5d8a5a"/><rect x="583" y="734" width="5" height="146" fill="#c23b2a"/><rect x="589" y="733" width="7" height="147" fill="#f0d7a1"/><rect x="597" y="739" width="5" height="141" fill="#b8b2a6"/><rect x="603" y="742" width="7" height="138" fill="#5d8a5a"/><rect x="611" y="740" width="7" height="140" fill="#2b5d4a"/><rect x="619" y="760" width="9" height="120" fill="#6b4c9a"/><rect x="629" y="748" width="6" height="132" fill="#8e3b6a"/><rect x="636" y="760" width="6" height="120" fill="#2b5d4a"/><rect x="643" y="753" width="7" height="127" fill="#2b5d4a"/><rect x="651" y="735" width="6" height="145" fill="#c23b2a"/><rect x="658" y="746" width="5" height="134" fill="#e8b23a"/><rect x="664" y="740" width="9" height="140" fill="#6b4c9a"/><rect x="674" y="730" width="7" height="150" fill="#e8b23a"/><rect x="682" y="754" width="6" height="126" fill="#e46f6f"/><rect x="689" y="752" width="8" height="128" fill="#2f4b7c"/><rect x="698" y="736" width="5" height="144" fill="#8e3b6a"/><rect x="704" y="738" width="9" height="142" fill="#c23b2a"/><rect x="714" y="753" width="6" height="127" fill="#1f1f22"/><rect x="721" y="743" width="7" height="137" fill="#b8b2a6"/><rect x="729" y="744" width="9" height="136" fill="#f0d7a1"/><rect x="739" y="748" width="6" height="132" fill="#e46f6f"/><rect x="746" y="758" width="6" height="122" fill="#d97a3a"/><rect x="753" y="756" width="8" height="124" fill="#8e3b6a"/><rect x="762" y="754" width="8" height="126" fill="#6b4c9a"/><rect x="771" y="748" width="5" height="132" fill="#3a7ca5"/><rect x="777" y="740" width="9" height="140" fill="#3a7ca5"/><rect x="787" y="746" width="7" height="134" fill="#5d8a5a"/><rect x="795" y="757" width="6" height="123" fill="#b8b2a6"/><rect x="802" y="754" width="5" height="126" fill="#e9e4d8"/><rect x="808" y="758" width="8" height="122" fill="#1f1f22"/><rect x="817" y="735" width="9" height="145" fill="#5d8a5a"/><rect x="827" y="731" width="7" height="149" fill="#b8b2a6"/><rect x="835" y="749" width="5" height="131" fill="#3a7ca5"/><rect x="841" y="759" width="5" height="121" fill="#8e3b6a"/><rect x="847" y="743" width="7" height="137" fill="#d97a3a"/><rect x="855" y="745" width="7" height="135" fill="#c23b2a"/><rect x="863" y="735" width="6" height="145" fill="#e46f6f"/><rect x="870" y="747" width="5" height="133" fill="#2b5d4a"/><rect x="876" y="755" width="5" height="125" fill="#3a7ca5"/><rect x="882" y="739" width="7" height="141" fill="#2b5d4a"/><rect x="890" y="745" width="6" height="135" fill="#2f4b7c"/><rect x="897" y="732" width="9" height="148" fill="#b8b2a6"/><rect x="907" y="734" width="9" height="146" fill="#6b4c9a"/><rect x="917" y="730" width="8" height="150" fill="#8e3b6a"/><rect x="926" y="730" width="9" height="150" fill="#b8b2a6"/><rect x="936" y="736" width="5" height="144" fill="#e9e4d8"/><rect x="942" y="744" width="8" height="136" fill="#3a7ca5"/><rect x="951" y="734" width="7" height="146" fill="#b8b2a6"/><rect x="959" y="740" width="9" height="140" fill="#2f4b7c"/><rect x="969" y="744" width="9" height="136" fill="#e46f6f"/><rect x="979" y="752" width="9" height="128" fill="#1f1f22"/><rect x="989" y="730" width="8" height="150" fill="#e46f6f"/><rect x="998" y="754" width="9" height="126" fill="#1f1f22"/><rect x="1008" y="730" width="6" height="150" fill="#3a7ca5"/><rect x="1015" y="752" width="9" height="128" fill="#f0d7a1"/><rect x="1025" y="754" width="8" height="126" fill="#d97a3a"/><rect x="1034" y="757" width="9" height="123" fill="#3a7ca5"/><rect x="1044" y="741" width="5" height="139" fill="#d97a3a"/><rect x="1050" y="743" width="5" height="137" fill="#c23b2a"/><rect x="1056" y="731" width="9" height="149" fill="#d97a3a"/><rect x="1066" y="735" width="9" height="145" fill="#f0d7a1"/><rect x="1076" y="745" width="5" height="135" fill="#e8b23a"/><rect x="1082" y="758" width="6" height="122" fill="#3a7ca5"/><rect x="1089" y="747" width="8" height="133" fill="#2b5d4a"/><rect x="1098" y="752" width="8" height="128" fill="#e9e4d8"/><rect x="1107" y="745" width="8" height="135" fill="#2f4b7c"/><rect x="1116" y="747" width="7" height="133" fill="#e46f6f"/><rect x="1124" y="744" width="8" height="136" fill="#5d8a5a"/><rect x="1133" y="754" width="5" height="126" fill="#d97a3a"/><rect x="1139" y="760" width="9" height="120" fill="#1f1f22"/><rect x="1149" y="738" width="6" height="142" fill="#2b5d4a"/><rect x="1156" y="759" width="5" height="121" fill="#e9e4d8"/><rect x="1162" y="753" width="6" height="127" fill="#c23b2a"/><rect x="1169" y="750" width="7" height="130" fill="#b8b2a6"/><rect x="1177" y="753" width="7" height="127" fill="#f0d7a1"/><rect x="1185" y="757" width="8" height="123" fill="#8e3b6a"/><rect x="1194" y="757" width="9" height="123" fill="#e46f6f"/><rect x="1204" y="741" width="9" height="139" fill="#1f1f22"/><rect x="1214" y="738" width="6" height="142" fill="#3a7ca5"/><rect x="1221" y="760" width="8" height="120" fill="#d97a3a"/><rect x="1230" y="734" width="8" height="146" fill="#3a7ca5"/><rect x="1239" y="755" width="9" height="125" fill="#3a7ca5"/><rect x="1249" y="733" width="6" height="147" fill="#6b4c9a"/><rect x="1256" y="740" width="9" height="140" fill="#e9e4d8"/><rect x="1266" y="754" width="9" height="126" fill="#e46f6f"/><rect x="1276" y="741" width="9" height="139" fill="#f0d7a1"/><rect x="1286" y="753" width="6" height="127" fill="#b8b2a6"/><rect x="1293" y="732" width="7" height="148" fill="#2f4b7c"/><rect x="1301" y="741" width="7" height="139" fill="#5d8a5a"/><rect x="1309" y="754" width="6" height="126" fill="#2b5d4a"/><rect x="1316" y="732" width="6" height="148" fill="#e8b23a"/><rect x="1323" y="732" width="6" height="148" fill="#e9e4d8"/><rect x="1330" y="737" width="6" height="143" fill="#e8b23a"/><rect x="1337" y="748" width="7" height="132" fill="#e8b23a"/><rect x="1345" y="734" width="8" height="146" fill="#d97a3a"/><rect x="1354" y="735" width="9" height="145" fill="#b8b2a6"/><rect x="1364" y="754" width="6" height="126" fill="#d97a3a"/><rect x="1371" y="757" width="5" height="123" fill="#e9e4d8"/><rect x="1377" y="739" width="9" height="141" fill="#5d8a5a"/><rect x="1387" y="757" width="7" height="123" fill="#b8b2a6"/><rect x="1395" y="740" width="9" height="140" fill="#2b5d4a"/><rect x="1405" y="744" width="7" height="136" fill="#6b4c9a"/><rect x="1413" y="735" width="6" height="145" fill="#e8b23a"/><rect x="1420" y="757" width="8" height="123" fill="#c23b2a"/><rect x="1429" y="736" width="5" height="144" fill="#3a7ca5"/><rect x="1435" y="744" width="9" height="136" fill="#f0d7a1"/><rect x="1445" y="756" width="8" height="124" fill="#e9e4d8"/><rect x="1454" y="757" width="6" height="123" fill="#e9e4d8"/><rect x="1461" y="734" width="6" height="146" fill="#2f4b7c"/><rect x="1468" y="731" width="7" height="149" fill="#6b4c9a"/><rect x="1476" y="742" width="5" height="138" fill="#c23b2a"/><rect x="1482" y="730" width="6" height="150" fill="#6b4c9a"/><rect x="1489" y="758" width="8" height="122" fill="#2b5d4a"/><rect x="1498" y="750" width="5" height="130" fill="#d97a3a"/><rect x="1504" y="747" width="8" height="133" fill="#3a7ca5"/><rect x="1513" y="747" width="7" height="133" fill="#e9e4d8"/><rect x="1521" y="749" width="9" height="131" fill="#c23b2a"/><rect x="1531" y="733" width="5" height="147" fill="#e9e4d8"/><rect x="1537" y="747" width="6" height="133" fill="#8e3b6a"/><rect x="1544" y="737" width="7" height="143" fill="#5d8a5a"/><rect x="1552" y="731" width="8" height="149" fill="#e9e4d8"/><rect x="1561" y="755" width="9" height="125" fill="#e8b23a"/><rect x="1571" y="735" width="9" height="145" fill="#c23b2a"/><rect x="1581" y="732" width="7" height="148" fill="#e8b23a"/><rect x="1589" y="742" width="8" height="138" fill="#f0d7a1"/><rect x="1598" y="744" width="6" height="136" fill="#f0d7a1"/><rect x="0" y="860" width="1600" height="40" fill="#b9804b"/></svg></div>
        <div class="panel"></div>
        <div class="art" style="width:40vw">
          <img src="images/room3-sign.jpg" alt="프린스 「Sign o' the Times」 뮤직비디오 화면">
          <div class="yt" data-l="use"></div>
        </div>
        <div class="snd" data-l="sound"></div>`
    },
    {
      name: "제 4 전시실", title: "팩맨", rep: "use",
      sub: "남코 · 이와타니 도루 · 1980",
      keys: ["institution", "place", "purpose", "use"],
      meta: [["작가.", "남코 · 이와타니 도루"], ["연도.", "1980"], ["매체.", "비디오게임"], ["소장.", "2012 뉴욕현대미술관"]],
      world: { img: "images/room4-pacman-arcade.png", w: 380, ratio: 1176 / 896, alt: "팩맨 게임 화면" },
      essay: [
        "1980년 5월 일본의 게임 회사 남코가 오락실용으로 내놓은 미로 게임이다. 이와타니 도루가 디자인했다. 일본에서는 ‘퍽맨(Puck Man)’이라는 이름으로 먼저 나왔고, 같은 해 10월 미국의 미드웨이가 ‘팩맨’으로 이름을 바꿔 출시했다. 플레이어는 팩맨을 움직여 네 마리 유령을 피하며 미로의 점을 모두 먹어야 한다.",
        "게임의 디자인은 화면의 모양보다 규칙과 조작에 있다. 동전 하나로 산 몇 분, 뒤에서 구경하던 사람들, 하이스코어 표에 남긴 세 글자의 이니셜까지가 이 게임이었다."
      ],
      fn: "팩맨, 남코, 1980. 캐릭터와 상표는 권리자의 것이므로 플레이 화면은 직접 재현하지 않는다.",
      notes: {
        institution: "뉴욕현대미술관(MoMA)이 2012년 처음 소장한 비디오게임 14점 가운데 하나다. 1980년 남코가 오락실용으로 내놓았다.",
        use: "조이스틱으로 팩맨을 움직여 유령을 피하며 미로의 점을 모두 먹는 게임이다. 방향키나 버튼으로 움직여 보자.",
        purpose: "아케이드 게임기는 동전을 넣어야 움직이는 기계였다. 한 판에 동전 하나. 오락실 주인과 제작사에게 게임기는 동전을 모으는 상품이었다.",
        place: "1980년, 오락실의 아케이드 게임기. 동전을 넣어야 시작되었고, 당시 오락실에는 「스페이스 인베이더」 같은 슈팅 게임이 많았다."
      },

      stage: () => `
        <div class="bg arcade2" data-l="place"><div class="cab-row">${'<i></i>'.repeat(7)}</div><div class="carpet"></div></div>
        <div class="panel"></div>
        <div class="art r4" style="width:32vw">
          <div class="cabinet2">
            <div class="cb-mq" aria-hidden="true"><i></i></div>
            <div class="cb-panel"><span class="stick" aria-hidden="true"></span><div class="pad"><button class="u" type="button" data-d="0,-1" aria-label="위">↑</button><button class="l" type="button" data-d="-1,0" aria-label="왼쪽">←</button><button class="d" type="button" data-d="0,1" aria-label="아래">↓</button><button class="r" type="button" data-d="1,0" aria-label="오른쪽">→</button></div></div>
            <div class="cb-door" aria-hidden="true"></div>
          </div>
          <span class="slot" data-l="use" aria-hidden="true"></span>
          <div class="coinbox" data-l="purpose" aria-hidden="true"><div class="cb-coins"></div></div>
          <img class="px" data-off="use" src="images/room4-pacman-arcade.png" alt="팩맨 게임 화면">
          <div class="game" data-l="use">
            <canvas id="game" width="242" height="286" aria-label="캐릭터 없는 오마주 미로 게임"></canvas>
            <div class="score">SCORE <b id="sc">0</b></div>
          </div>
        </div>
        <button class="coin-tok" type="button" data-l="use" aria-label="동전 넣기"></button>`
    },
    {
      name: "제 5 전시실", title: "Context Room", rep: "place",
      sub: "정주아 · 2026",
      keys: ["institution", "place", "device", "use"],
      meta: [["작가.", "정주아"], ["연도.", "2026"], ["매체.", "웹사이트"], ["소장.", "[소장처 기입]"]],
      world: { img: "images/room5-door.jpg", w: 460, ratio: 982 / 1512, alt: "이 웹진의 첫 화면, 유리문" },
      essay: [
        "마지막 방에는 이 웹진이 걸려 있다. 지금 보고 있는 이 화면도 그래픽 디자인이고, 마감과 과제와 폐기된 이전 기획들 사이에서 만들어졌다.",
        "화이트 큐브에 대한 책을 읽고 만든 이 웹진도 액자에 걸리는 순간 앞의 네 작품과 같은 처지에 놓인다. 클릭해도 반응하지 않는 스크린샷이 된다."
      ],
      fn: "이 방의 ‘시간’과 ‘목적’은 첫 화면에 적힌 전시 정보를 인용한다.",
      notes: {
        institution: "이 웹진은 스스로를 마지막 방에 걸었다.",
        place: "홍문관(홍익대학교 R동) 강의실. 이 웹진은 시각디자인과 강의실 책상 위 노트북에서 만들어졌다. 다른 작품들이 거리와 극장과 오락실을 떠나왔듯, 이 웹진도 강의실 책상을 떠나 이 방에 걸렸다.",
        device: "맥북 pro 14 화면(1512 × 982)에 맞춰 만들었다. 웹진은 보는 기기에 따라 크기가 달라질 수 있다.",
        purpose: "선정 도서 《누가 화이트 큐브를 두려워하랴》가 던진 질문, 그래픽 디자인을 어떻게 전시할 것인가에 웹진으로 답한 수업 과제다.",
        use: "다시 문을 열고 웹진에 들어가보자. 포스터는 읽히고, 영상은 재생되고, 게임은 플레이되듯 웹진은 눌리고 넘겨질 때 비로소 작동한다."
      },

      stage: () => `
        <div class="bg studio" data-l="place"><svg class="studio-g" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1000" height="700" fill="#f3f3f1"/><rect y="600" width="1000" height="100" fill="#c9c9c7"/><rect x="40" y="250" width="120" height="350" fill="#e6d21c"/><circle cx="140" cy="430" r="5" fill="#8a8a8e"/><rect x="845" y="230" width="115" height="370" fill="#e6d21c"/><circle cx="862" cy="420" r="5" fill="#8a8a8e"/><rect x="690" y="270" width="130" height="190" fill="#fafafa" stroke="#d4d4d8" stroke-width="3"/><rect x="50" y="520" width="150" height="10" fill="#1c1c1e"/><rect x="58" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="188" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="90" y="470" width="58" height="46" rx="4" fill="#c8945a"/><rect x="116" y="516" width="6" height="40" fill="#2b2b30"/><rect x="230" y="520" width="150" height="10" fill="#1c1c1e"/><rect x="238" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="368" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="270" y="470" width="58" height="46" rx="4" fill="#c8945a"/><rect x="296" y="516" width="6" height="40" fill="#2b2b30"/><rect x="410" y="520" width="150" height="10" fill="#1c1c1e"/><rect x="418" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="548" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="450" y="470" width="58" height="46" rx="4" fill="#c8945a"/><rect x="476" y="516" width="6" height="40" fill="#2b2b30"/><rect x="590" y="520" width="150" height="10" fill="#1c1c1e"/><rect x="598" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="728" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="630" y="470" width="58" height="46" rx="4" fill="#c8945a"/><rect x="656" y="516" width="6" height="40" fill="#2b2b30"/><rect x="770" y="520" width="150" height="10" fill="#1c1c1e"/><rect x="778" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="908" y="530" width="6" height="90" fill="#1c1c1e"/><rect x="810" y="470" width="58" height="46" rx="4" fill="#c8945a"/><rect x="836" y="516" width="6" height="40" fill="#2b2b30"/></svg><div class="desk"></div></div>
        <div class="panel"></div>
        <div class="art r5" style="width:46vw">
          <div class="mini1" style="aspect-ratio:1512/982">
            <img src="images/room5-door.jpg" alt="이 웹진의 첫 화면, 유리문" style="display:block;width:100%;height:100%" data-off="use">
            <div class="live" data-l="use"></div>
          </div>
          <div class="devf" data-l="device" aria-hidden="true"><i></i><svg class="deck" viewBox="0 0 1180 200" preserveAspectRatio="none"><polygon points="81.4,0 1098.6,0 1180,186 0,186" fill="#c8c9cd"/><rect x="0" y="186" width="1180" height="14" rx="6" fill="#a9aaae"/><polygon points="150,18 1030,18 1068,118 112,118" fill="#1e1e21"/><polygon points="455,130 725,130 742,176 438,176" fill="#b6b7bb"/><rect x="520" y="0" width="140" height="8" fill="#8f9094"/></svg></div>
        </div>
`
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
  const EXIT = { x: 2970, y: 5600, w: 1710, h: 684 }; // 0.9배 (가운데 맞춤)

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
  // 큰 지도: 제 5 전시실 아래에 '출구' (상자 없이 글자만)
  (() => {
    const t = document.createElement("span");
    t.className = "map-exit";
    t.textContent = "출구";
    t.style.cssText = `left:${pct(765, MW)};top:${pct(1132, MH)}`;
    $("bigmap").appendChild(t);
  })();
  $("bigmap").addEventListener("click", (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    if (b.dataset.key === "hall") enterWorld();
    else enterWorld(+b.dataset.key);
  });

  /* ---------- 캡션 (갤러리 라벨 형식) ---------- */
  function labelHTML(r, i) {
    const [artist, year] = r.meta.map((m) => m[1]);
    return `<span class="lb-artist">${artist}</span><span class="lb-title">${r.title}</span><span>${year}</span><span class="lb-foot"><span class="lb-house">CONTEXT ROOM</span></span>`;
  }

  /* 3. 미술관 안 */
  const scroller = $("scroller"), world = $("world");
  world.style.width = WORLD_W + "px";
  world.style.height = WORLD_H + "px";
  const Z = 0.9; // 전시관 안 전체 배율 (홀·전시실·복도를 0.9배로)
  world.style.zoom = Z;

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
  const CHEV_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5"/></svg>`;
  const CHEVS = [];
  let chevOn = null;
  function insideSpace(x, y) {
    const inRect = (X, Y, W, H) => x > X && x < X + W && y > Y && y < Y + H;
    return MAP_ROOMS.some(({ r }) => inRect(r[0] * S, r[1] * S, r[2] * S, r[3] * S)) || inRect(EXIT.x, EXIT.y, EXIT.w, EXIT.h);
  }
  for (let i = 0; i < WP.length - 1; i++) {
    const a = WP[i], b = WP[i + 1];
    const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
    const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    const rot = dx > 0 ? 0 : dx < 0 ? 180 : dy > 0 ? 90 : -90;
    for (let s = 120; s < len - 60; s += 220) {
      const cx = a.x + dx * s, cy = a.y + dy * s;
      if (insideSpace(cx, cy)) continue; // 화살표는 복도에만
      const c = el("span", "w-chev", `left:${cx}px;top:${cy}px;transform:translate(-50%,-50%) rotate(${rot}deg)`, CHEV_SVG);
      CHEVS.push({ x: cx, y: cy, el: c });
    }
    if (len > 600 && !(a.x > 2605 && a.x < 5050 && a.y > 2120 && a.y < 3380)) {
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
    cap.className = "w-cap label";
    cap.style.left = `${140 + r.world.w + 110}px`;
    cap.innerHTML = labelHTML(r, i);
    room.appendChild(cap);
    const go = document.createElement("div");
    go.className = "w-go";
    go.style.left = `${140 + r.world.w + 110}px`;
    go.textContent = "+ 작품을 눌러서 입장";
    room.appendChild(go);
    // '작품을 눌러서 입장' 아랫선 = 작품 이미지 아랫선
    const alignTo = (h) => {
      const bottom = H - (parseFloat(art.style.top) + h);
      go.style.bottom = bottom + "px";
      cap.style.bottom = bottom + 40 + "px";
    };
    alignTo(ah);
    const im = r.world.mini ? null : art.querySelector("img");
    if (im) {
      const fix = () => { if (im.naturalWidth) alignTo(r.world.w * im.naturalHeight / im.naturalWidth); };
      if (im.complete) fix(); else im.addEventListener("load", fix);
    }
  });

  // 홀
  const HX = 2605, HY = 2120, HW = 2445, HH = 1260;
  el("div", "w-room", `left:${HX}px;top:${HY}px;width:${HW}px;height:${HH}px`, `<div class="lab">홀</div>`);
  // 타이틀 월
  el("div", "hall-title", `left:${HX + 380}px;top:${HY + 70}px`, `
    <div class="ht-1">Context Room:</div>
    <div class="ht-2">A space that restores context</div>`);

  // 전시 기조 (편집자의 글): 제목 아래, 제목과 왼쪽 맞춤
  el("div", "hall-statement", `left:${HX + 380}px;top:${HY + 340}px`, `
    <h2>미술관은 무엇을 지우고, 무엇을 덧씌우는가?</h2>
    <p class="lead">선정 도서 《누가 화이트 큐브를 두려워하랴》는 하나의 질문에서 출발한다. 그래픽 디자인을 어떻게 전시할 것인가.</p>
    <p>흰 벽과 넓은 여백, 작가명과 소장처를 적은 캡션은 그 자체로 하나의 맥락이다. 미술관은 단순한 건물이 아니라 무엇을 작품으로 볼지 정하는 제도이다.</p>
    <p>다섯 작품은 미술관이 지우는 것들을 서로 다른 방식으로 보여준다. 포스터는 멈춰 있는 인쇄물, 타이틀 시퀀스는 움직이는 영상, 뮤직비디오는 소리로 듣는 매체, 게임은 손과 눈으로 참여하는 매체이다. 마지막 방에는 이 웹진 자체를 걸었다.</p>
    <p>방마다 처음에는 ‘미술관’만 켜져 있다. 맥락을 하나씩 켜고 캡션을 끌어 옮기며, 화이트 큐브가 무엇을 지우고 무엇을 보여주는지 직접 느껴보길 바란다.</p>`);

  el("div", "rules", `left:${HX + 1580}px;top:${HY + 530}px`, `
    <h3>관람 안내</h3>
    <div><span>1</span><span>정해진 동선을 따라 주세요</span></div>
    <div><span>2</span><span>조용히 관람해 주세요</span></div>
    <div><span>3</span><span>캡션을 건드려보세요</span></div>`);
  el("div", "sign", `left:${HX + 40}px;top:${HY + 440}px`, "← 제 1 전시실");


  // 출구: 입장권 반쪽(1) · 방명록(6) · 유리문(3)
  const exitEl = el("div", "exit", `left:${EXIT.x}px;top:${EXIT.y}px;width:${EXIT.w}px;height:${EXIT.h}px`, `
    <div class="ex-fall" aria-hidden="true"><div class="ex-flut"><div class="ticket ex-ticket">${$("ticket").querySelector(".t-main").outerHTML}</div></div></div>
    <div class="gwall">
      <div class="gw-head">
        <div class="gw-title"><h3>방명록</h3><p>작품마다 맥락이 있었듯, 당신이 이 전시를 본 오늘에도 맥락이 있어요. 당신은 지금 어떤 마음이신가요?</p></div>
        <div class="gw-pads">${["#f7d7e4", "#f8c4bd", "#dcdcdf"].map((c) => `<button class="gw-pad" type="button" style="--c:${c}" aria-label="이 색 메모 쓰기"></button>`).join("")}</div>
      </div>
      <div class="gw-notes"></div>
    </div>
    <button class="ex-door" type="button" aria-label="출구 유리문"><i class="lf l"></i><i class="lf r"></i></button>
    </div>`);
  // 방명록: Firebase 실시간 데이터베이스에 저장한다 (주소를 비워 두면 이 브라우저에만 저장)
  const FB_URL = "https://cd2-context-room-default-rtdb.asia-southeast1.firebasedatabase.app";
  const GB_KEY = "context-room-guestbook";
  const NOTE_C = ["#f7d7e4", "#f8c4bd", "#dcdcdf"]; // 연한 분홍 · 아주 연한 빨강 · 회색
  const localGB = {
    read() { let a; try { a = JSON.parse(localStorage.getItem(GB_KEY)) || []; } catch (e) { a = []; } return a; },
    write(a) { try { localStorage.setItem(GB_KEY, JSON.stringify(a)); } catch (e) {} }
  };
  const GB = {
    async list() {
      if (FB_URL) {
        const res = await fetch(FB_URL + "/guestbook.json");
        if (!res.ok) throw new Error("방명록 불러오기 실패 " + res.status);
        const o = (await res.json()) || {};
        return Object.entries(o).map(([id, v]) => ({ ...v, id })).sort((a, b) => (a.t || 0) - (b.t || 0));
      }
      return localGB.read().map((g, i) => ({ ...g, id: g.id || "l" + i }));
    },
    async add(g) {
      if (FB_URL) { const r = await fetch(FB_URL + "/guestbook.json", { method: "POST", body: JSON.stringify(g) }); if (!r.ok) throw new Error("방명록 저장 실패 " + r.status); return; }
      const a = localGB.read(); a.push({ ...g, id: "l" + Date.now() }); localGB.write(a);
    },
    async move(id, x, y) {
      if (FB_URL) return fetch(`${FB_URL}/guestbook/${id}.json`, { method: "PATCH", body: JSON.stringify({ x, y }) });
      const a = localGB.read().map((g, i) => ({ ...g, id: g.id || "l" + i })); const g = a.find((v) => v.id === id); if (g) { g.x = x; g.y = y; } localGB.write(a);
    },
    async del(id) {
      if (FB_URL) return fetch(`${FB_URL}/guestbook/${id}.json`, { method: "DELETE" });
      localGB.write(localGB.read().map((g, i) => ({ ...g, id: g.id || "l" + i })).filter((g) => g.id !== id));
    }
  };
  const notesBox = exitEl.querySelector(".gw-notes");
  let gbBusy = false;
  async function gbDraw() {
    let list;
    try { list = await GB.list(); } catch (e) { console.warn(e); return; }
    if (gbBusy) return; // 옮기는 중에는 다시 그리지 않는다
    notesBox.innerHTML = "";
    list.forEach((g, i) => {
      // 예전 형식(퍼센트 자리) 기록은 칸에 맞춰 놓는다
      let x = g.x, y = g.y;
      if (x == null || x <= 100 && g.px !== 1) { x = 8 + (i % 8) * 92; y = 8 + (Math.floor(i / 8) % 4) * 96; }
      const n = document.createElement("div");
      n.className = "gw-note";
      n.style.cssText = `left:${x}px;top:${y}px;background:${g.c || NOTE_C[i % 3]};--r:${g.r || 0}deg`;
      n.innerHTML = "<p></p><small></small>";
      n.querySelector("p").textContent = g.m;
      n.querySelector("small").textContent = g.n || "";
      n.dataset.id = g.id;
      notesBox.appendChild(n);
    });
  }
  // 메모: 끌면 옮겨지고, 그냥 누르거나 우클릭하면 삭제 메뉴가 뜬다
  const gm = document.createElement("div");
  gm.className = "gw-menu"; gm.hidden = true;
  gm.innerHTML = '<button type="button">삭제</button>';
  document.body.appendChild(gm);
  let gmId = null;
  function gwMenu(x, y, id) { gmId = id; gm.style.left = x + "px"; gm.style.top = y + "px"; gm.hidden = false; }
  gm.querySelector("button").addEventListener("click", async () => {
    gm.hidden = true;
    const n = notesBox.querySelector(`[data-id="${gmId}"]`);
    if (n) n.remove();
    try { await GB.del(gmId); } catch (e) {}
    gbDraw();
  });
  document.addEventListener("pointerdown", (e) => { if (!gm.hidden && !gm.contains(e.target)) gm.hidden = true; });
  scroller.addEventListener("scroll", () => { gm.hidden = true; }, { passive: true });
  notesBox.addEventListener("contextmenu", (e) => {
    const n = e.target.closest(".gw-note");
    if (n) { e.preventDefault(); gwMenu(e.clientX, e.clientY, n.dataset.id); }
  });
  notesBox.addEventListener("pointerdown", (e) => {
    const n = e.target.closest(".gw-note");
    if (!n || e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, x0 = parseFloat(n.style.left), y0 = parseFloat(n.style.top);
    const maxX = notesBox.clientWidth - n.offsetWidth, maxY = notesBox.clientHeight - n.offsetHeight;
    let moved = false;
    gbBusy = true;
    n.setPointerCapture(e.pointerId);
    n.classList.add("lift");
    const mv = (ev) => {
      const dx = (ev.clientX - sx) / Z, dy = (ev.clientY - sy) / Z;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      n.style.left = Math.max(0, Math.min(maxX, x0 + dx)) + "px";
      n.style.top = Math.max(0, Math.min(maxY, y0 + dy)) + "px";
    };
    const up = async (ev) => {
      n.removeEventListener("pointermove", mv); n.removeEventListener("pointerup", up); n.removeEventListener("pointercancel", up);
      n.classList.remove("lift");
      gbBusy = false;
      if (moved) { try { await GB.move(n.dataset.id, parseFloat(n.style.left), parseFloat(n.style.top)); } catch (err) {} }
      else gwMenu(ev.clientX, ev.clientY, n.dataset.id);
    };
    n.addEventListener("pointermove", mv); n.addEventListener("pointerup", up); n.addEventListener("pointercancel", up);
  });
  // 메모장을 누르면 그 색 메모를 쓰는 화면이 뜬다. 저장하거나, 그냥 빠져나오면 된다
  const gw = document.createElement("div");
  gw.className = "gw-modal";
  gw.hidden = true;
  gw.innerHTML = `<form class="gw-card" aria-label="방명록 쓰기">
      <textarea class="gw-msg" maxlength="60" rows="4" placeholder="메모" aria-label="메모"></textarea>
      <input class="gw-name" maxlength="12" placeholder="이름" aria-label="이름">
      <div class="gw-act"><button class="gw-out" type="button">나가기</button><button class="gw-save" type="submit">저장</button></div>
    </form>`;
  document.body.appendChild(gw);
  const gwForm = gw.querySelector("form"), gwMsg = gw.querySelector(".gw-msg"), gwName = gw.querySelector(".gw-name");
  let gwColor = NOTE_C[0];
  function gwOpen(c) {
    gwColor = c;
    gwForm.style.background = gwColor;
    gw.hidden = false;
    setTimeout(() => gwMsg.focus(), 50);
  }
  function gwClose() { gw.hidden = true; gwMsg.value = ""; gwName.value = ""; }
  exitEl.querySelectorAll(".gw-pad").forEach((p) => p.addEventListener("click", () => gwOpen(p.style.getPropertyValue("--c").trim())));
  gw.querySelector(".gw-out").addEventListener("click", gwClose);
  gw.addEventListener("pointerdown", (e) => { if (e.target === gw) gwClose(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !gw.hidden) gwClose(); });
  gwForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!gwMsg.value.trim()) { gwMsg.focus(); return; }
    const i = notesBox.children.length, col = i % 8, row = Math.floor(i / 8) % 4;
    const g = {
      m: gwMsg.value.trim(), n: gwName.value.trim(), c: gwColor, px: 1, t: Date.now(),
      x: 8 + col * 92 + Math.round(Math.random() * 8 - 4), y: 8 + row * 96 + Math.round(Math.random() * 10 - 5), r: Math.round(Math.random() * 10 - 5)
    };
    gwClose();
    // 저장을 기다리지 않고 바로 벽에 붙인다
    const tmp = document.createElement("div");
    tmp.className = "gw-note";
    tmp.style.cssText = `left:${g.x}px;top:${g.y}px;background:${g.c};--r:${g.r}deg`;
    tmp.innerHTML = "<p></p><small></small>";
    tmp.querySelector("p").textContent = g.m; tmp.querySelector("small").textContent = g.n;
    notesBox.appendChild(tmp);
    try { await GB.add(g); gbDraw(); } catch (err) { console.warn(err); }
  });
  gbDraw();
  // 다른 기기에서 남긴 메모도 보이도록, 출구에 있을 때 가끔 다시 불러온다
  setInterval(() => {
    if (!FB_URL || $("s3").hidden || !gw.hidden) return;
    const py = (scroller.scrollTop + scroller.clientHeight / 2) / Z;
    if (py > EXIT.y - 300) gbDraw();
  }, 8000);
  // 입장권 반쪽: 출구에 들어서면 팔랑거리며 떨어지고, 마우스를 가져다 대면 사라진다
  const exFall = exitEl.querySelector(".ex-fall");
  let fallState = 0; // 0 아직, 1 떨어짐, 2 사라짐
  function exitFall(atExit) {
    if (atExit && fallState === 0) { fallState = 1; exFall.classList.remove("bye"); exFall.classList.add("drop"); sfxTicketFall(); }
    else if (!atExit && fallState === 2) { fallState = 0; exFall.classList.remove("drop", "bye"); }
  }
  exFall.addEventListener("pointerenter", () => {
    if (fallState !== 1) return;
    fallState = 2; exFall.classList.add("bye");
  });
  // 출구 유리문: 누르면 화면 가득 유리문이 나타나고, 옆으로 당겨 열면 밖으로 나간다
  const xdoor = document.createElement("div");
  xdoor.className = "gdoor xdoor gone";
  xdoor.innerHTML = '<div class="gd-panel gd-l" role="button" tabindex="0" aria-label="왼쪽 유리문"><i class="gd-handle"></i></div><div class="gd-panel gd-r" role="button" tabindex="0" aria-label="오른쪽 유리문"><i class="gd-handle"></i></div>';
  document.body.appendChild(xdoor);
  const XL = xdoor.querySelector(".gd-l"), XR = xdoor.querySelector(".gd-r");
  const xpos = new Map([[XL, 0], [XR, 0]]);
  let xOpened = false;
  const xfull = (p) => p.offsetWidth + 24;
  function xset(p, d) { xpos.set(p, d); p.style.transform = `translateX(${p === XL ? -d : d}px)`; }
  function xShow() {
    if (!xdoor.classList.contains("gone") || $("s3").hidden) return;
    xOpened = false;
    [XL, XR].forEach((p) => { p.classList.remove("glide"); xset(p, 0); });
    showReceipt(true); // 유리문 뒤에는 영수증 화면의 바탕만 (아직 아무것도 없음)
    xdoor.classList.remove("gone", "opening");
    xdoor.classList.add("enter");
    setTimeout(() => xdoor.classList.remove("enter"), 500);
  }
  function xOpen() {
    if (xOpened) return;
    xOpened = true;
    [XL, XR].forEach((p) => { p.classList.remove("dragging"); p.classList.add("glide"); xset(p, xfull(p)); });
    xdoor.classList.add("opening");
    sfxDoor(); // 문 열리는 소리
    // 문 밖: 관람 영수증이 인쇄되어 나온다
    setTimeout(() => { xdoor.classList.add("gone"); showReceipt(false); }, 720); // 문이 완전히 열린 뒤 인쇄 시작
  }
  [XL, XR].forEach((panel) => {
    const dir = panel === XL ? -1 : 1;
    let sx = 0, base = 0, on = false;
    panel.addEventListener("pointerdown", (e) => {
      if (xOpened) return;
      on = true; sx = e.clientX; base = xpos.get(panel);
      try { panel.setPointerCapture(e.pointerId); } catch (_) {}
      panel.classList.add("dragging"); e.preventDefault();
    });
    panel.addEventListener("pointermove", (e) => {
      if (!on) return;
      const d = Math.max(0, Math.min(xfull(panel), base + (e.clientX - sx) * dir));
      xset(panel, d);
      if (d >= panel.offsetWidth * 0.85) { on = false; xOpen(); }
    });
    const end = () => { on = false; panel.classList.remove("dragging"); };
    panel.addEventListener("pointerup", end);
    panel.addEventListener("pointercancel", end);
    panel.addEventListener("keydown", (e) => { if (!xOpened && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); xOpen(); } });
  });
  const exDoor = exitEl.querySelector(".ex-door");
  exDoor.addEventListener("click", xShow);

  function showReceipt(idle) {
    const t = new Date(), z = (n) => String(n).padStart(2, "0");
    const rows = ROOMS.map((r, i) => `<div class="rc-row"><span>${r.name}<small>${r.title}</small></span><b>${LOG.rooms.has(i) ? "맥락 " + LOG.ctx[i].size : "–"}</b></div>`).join("");
    const total = LOG.ctx.reduce((a, c) => a + c.size, 0);
    let rc = $("receipt");
    if (!rc) { rc = document.createElement("div"); rc.id = "receipt"; document.body.appendChild(rc); }
    rc.innerHTML = `<div class="rc-printer"><i></i></div><div class="rc-clip"><div class="rc-paper">
      <div class="rc-top"><h2>Context Room</h2>${$("ticket").querySelector(".tk-plan").outerHTML}</div><p class="rc-c">그래픽 디자인 전시 제 1~5 전시실</p>
      <p class="rc-c">${t.getFullYear()}. ${t.getMonth() + 1}. ${t.getDate()}  ${z(t.getHours())}:${z(t.getMinutes())}</p>
      <hr><p class="rc-h">관람한 방</p>${rows}<hr>
      <div class="rc-row"><span>켠 맥락</span><b>${total}</b></div>
      <div class="rc-row"><span>팩맨 점수</span><b>${LOG.best.toLocaleString("ko-KR")}</b></div>
      <div class="rc-row"><span>넣은 동전</span><b>${LOG.coins}개</b></div>
      </div></div>`;
    rc.hidden = false;
    rc.classList.toggle("idle", !!idle); // 문이 다 열리기 전에는 아무것도 보이지 않는다
    $("s3").hidden = true;
  }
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
    scroller.scrollTo({ left: x * Z - scroller.clientWidth / 2, top: y * Z - scroller.clientHeight / 2, behavior: smooth ? "smooth" : "auto" });
  }

  function enterWorld(roomIndex) {
    show("s3");
    requestAnimationFrame(() => {
      if (roomIndex == null) scroller.scrollTo({ left: (HX - 60) * Z, top: (HY - 60) * Z });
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
    const px = (scroller.scrollLeft + scroller.clientWidth / 2) / Z;
    const py = (scroller.scrollTop + scroller.clientHeight / 2) / Z;
    const c = closestOnRoute(px, py);
    // 지금 위치에서 가장 가까운 화살표 하나만 빨갛게
    let near = null, nd = 420;
    CHEVS.forEach((k) => { const d = Math.hypot(k.x - px, k.y - py); if (d < nd) { nd = d; near = k; } });
    if (near !== chevOn) { if (chevOn) chevOn.el.classList.remove("on"); if (near) near.el.classList.add("on"); chevOn = near; }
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
    exitFall(py > EXIT.y + 120);
    const hint = $("hint");
    if (hint) { $("hintArw").textContent = arw; $("hintTxt").textContent = txt; $("hintSub").textContent = sub; }
    // 미니맵 현재 위치
    const you = miniYou;
    you.style.left = pct(scroller.scrollLeft / Z / S, MW);
    you.style.top = pct(scroller.scrollTop / Z / S, MH);
    you.style.width = pct(scroller.clientWidth / Z / S, MW);
    you.style.height = pct(scroller.clientHeight / Z / S, MH);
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
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button, a, input, textarea, .gw-note")) return;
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
  // 관람 기록 (출구 영수증용)
  const LOG = { rooms: new Set(), ctx: [0, 1, 2, 3, 4].map(() => new Set()), best: 0, coins: 0 };
  let cur = 0, st = {}, peeled = false, tab = "notes";

  function openRoom(i) {
    cur = i;
    LOG.rooms.add(i);
    st = {};
    ORDER.forEach((k) => { st[k] = k === "institution"; });
    peeled = false;
    tab = "notes";
    const r = ROOMS[i];
    stopGame();
    killVideo();
    stopSound();
    stage.innerHTML = r.stage();
    dropped = false; heap.fill(0); stage.classList.remove("playing");
    const tok = stage.querySelector(".coin-tok");
    if (tok) { tok.addEventListener("click", insertCoin); tok.addEventListener("pointerenter", insertCoin); }
    $("s4").classList.toggle("wide", i === 1 || i === 2 || i === 3 || i === 4); // 영상 방은 작품 쪽을 넓게
    const oldMeta = $("s4").querySelector(".meta");
    if (oldMeta) oldMeta.remove();
    $("s4").insertAdjacentHTML("beforeend", metaHTML(r));
    $("wTitle").textContent = r.title;
    $("wSub").textContent = r.sub;
    $("toggles").innerHTML = r.keys.map((k) =>
      `<label class="tg${k === "institution" ? " inst" : ""}"><input type="checkbox" data-k="${k}"${st[k] ? " checked" : ""}><span>${lab(r, k)}</span></label>`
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
    layoutWall();
    stage.querySelectorAll(".art img").forEach((im) => { if (!im.complete) im.addEventListener("load", layoutWall); });
  }

  // 흰 벽에 작품과 캡션을 나란히: [작품] [캡션], 캡션 아랫선 = 작품 아랫선
  function layoutWall() {
    const art = stage.querySelector(".art"), meta = $("s4").querySelector(".meta");
    if (!art || !meta || meta.hidden) return;
    const sw = stage.clientWidth, sh = stage.clientHeight, narrow = sw < 620, gap = narrow ? 26 : 36;
    meta.style.width = (narrow ? 126 : 154) + "px"; // 전시실 안 캡션은 0.7배
    const cw = meta.offsetWidth;
    const side = narrow ? 44 : Math.max(64, sw * 0.09); // 작품 왼쪽 벽 여백
    const top = 48, floorTop = sh * 0.88, availH = floorTop - 48 - top, availW = sw - side * 2 - gap - cw;
    if (!art.dataset.w0) art.dataset.w0 = art.style.width; // 처음 너비 기억 (창 크기 바뀔 때 다시 계산)
    art.style.width = art.dataset.w0;
    let w = art.offsetWidth, h = art.offsetHeight, cy = top + availH / 2;
    if (art.classList.contains("r4")) {
      // 팩맨: 게임기가 생겨도 화면 크기와 자리가 그대로이도록, 처음부터 게임기(위 72px · 아래 256px)가 들어갈 크기로 잡는다
      const R4 = 288 / 224, CT = 72, CB = 256, R4S = 0.8;
      h = Math.min(availH, sh - 24 - CT - CB);
      w = h / R4;
      if (w > availW) { w = availW; h = w * R4; }
      art.style.width = w + "px";
      cy = sh / 2 - (CB - CT) / 2 * R4S; // 0.8배로 줄인 게임기가 가운데 오도록
    } else {
      if (art.classList.contains("r5")) cy += sh * 0.05; // 5번 방: 작품을 조금 내려 앞 책상이 너무 높지 않게
      const k = Math.min(1, availW / w, availH / h); // 벽(바닥 위) 안에 들어오도록 필요하면 줄인다
      if (k < 1) { art.style.width = w * k + "px"; w = art.offsetWidth; h = art.offsetHeight; }
    }
    const vs = art.classList.contains("r4") ? 0.8 : 1; // 팩맨은 화면에 0.8배로 보인다
    const vw = w * vs, vh = h * vs;
    const left = Math.max(side, (sw - (vw + gap + cw)) / 2);
    art.style.left = left + vw / 2 + "px";
    stage.style.setProperty("--ax", left + vw / 2 + "px");
    stage.style.setProperty("--ay", cy + "px");
    stage.style.setProperty("--ph", h + "px");
    stage.style.setProperty("--pw", w + "px");
    art.style.top = cy + "px";
    const cab = stage.querySelector(".cabinet2"), cabOn = cab && getComputedStyle(cab).display !== "none";
    meta.style.left = left + vw + gap + (cabOn ? vw * 0.14 : 0) + "px";
    meta.style.top = cy + vh / 2 - meta.offsetHeight + "px";
    meta.style.bottom = "auto";
    stage.style.setProperty("--mx", parseFloat(meta.style.left) + meta.offsetWidth / 2 + "px");
    stage.style.setProperty("--my", parseFloat(meta.style.top) + "px");
    // 소리 패널이 캡션과 겹치면 캡션을 패널 아래로 내린다
    const snd = stage.querySelector(".snd");
    if (snd && snd.firstChild) {
      const sb = snd.offsetTop + snd.offsetHeight + 14;
      if (parseFloat(meta.style.top) < sb) meta.style.top = sb + "px";
    }
    alignBg();
  }
  // 장소 사진: 포스터가 창문 사이 벽돌 벽 위 정해진 자리에 붙어 있도록, 사진을 포스터와 같은 비율로 키우고 줄인다
  function alignBg() {
    fitLive();
    const bg = stage.querySelector(".street.photo"), art = stage.querySelector(".art");
    if (!bg || !art) return;
    const ax = parseFloat(art.style.left), ay = parseFloat(art.style.top);
    if (isNaN(ax) || isNaN(ay)) return;
    const w = art.offsetWidth, h = art.offsetHeight;
    // 사진 너비를 1로 볼 때 포스터의 자리: 왼쪽 0.3502, 위 0.4971, 너비 0.3132 (사진 비율 1066 : 1599)
    const PW = w / 0.3132, PH = PW * 1599 / 1066;
    bg.style.backgroundSize = `${PW}px ${PH}px`;
    bg.style.backgroundPosition = `${ax - w / 2 - 0.3502 * PW}px ${ay - h / 2 - 0.4971 * PW}px`;
  }
  window.addEventListener("resize", () => { if (!$("s4").hidden) layoutWall(); });

  // 2번 방 '사용': 실제 영상(유튜브). 재생·정지와 시간 막대만 둔다. 끄면 플레이어를 없애 소리도 멈춘다
  let ytPlayer = null, ytTimer = null, ytApi = null;
  // 소리와 사용(영상)이 겹치지 않게: 나중에 누른 쪽만 소리를 낸다. 다른 쪽은 멈추고 음소거한다(광고 중에도 겹치지 않게)
  let vidWant = false, sndWant = false;
  function silenceSound() {
    sndWant = false;
    if (sndAudio) sndAudio.pause();
    if (sndYT) { try { sndYT.pauseVideo(); sndYT.mute(); } catch (_) {} }
  }
  function silenceVideo() {
    vidWant = false;
    const v = stage.querySelector(".yt video"); if (v) v.pause();
    if (ytPlayer) { try { ytPlayer.pauseVideo(); ytPlayer.mute(); } catch (_) {} }
  }
  function videoPressed() { vidWant = true; silenceSound(); if (ytPlayer) { try { ytPlayer.unMute(); } catch (_) {} } }
  // 유튜브 화면(iframe)을 직접 누른 경우: 창의 포커스가 iframe으로 넘어가는 것으로 알아챈다
  window.addEventListener("blur", () => setTimeout(() => {
    const a = document.activeElement;
    if (!a || a.tagName !== "IFRAME") return;
    if (a.id === "ytFrame") {
      let s = -1; try { s = ytPlayer.getPlayerState(); } catch (_) {}
      if (s !== 2) videoPressed(); else vidWant = false;
    }
    window.focus();
  }, 300));
  function loadYT() {
    if (ytApi) return ytApi;
    ytApi = new Promise((res) => {
      if (window.YT && window.YT.Player) return res();
      window.onYouTubeIframeAPIReady = res;
      const sc = document.createElement("script");
      sc.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(sc);
    });
    return ytApi;
  }
  function killVideo() {
    clearInterval(ytTimer); ytTimer = null;
    if (ytPlayer) { try { ytPlayer.destroy(); } catch (_) {} ytPlayer = null; }
  }
  function syncVideo() {
    const box = stage.querySelector(".yt");
    const vid = ROOMS[cur].video;
    const want = !!box && !!vid && st.use;
    if (!want) { killVideo(); if (box) box.innerHTML = ""; return; }
    if (box.firstChild) return;
    videoPressed(); // 사용을 켜면 영상이 자동 재생되므로, 누른 것으로 본다
    // 1) 커디/video/vertigo.mp4 가 있으면 그 파일을 재생한다 (index.html을 바로 열어도 재생됨)
    const v = document.createElement("video");
    v.src = vid.file; v.playsInline = true; v.preload = "auto";
    v.className = "yt-video";
    box.classList.add("pending");
    box.innerHTML = `<button class="yt-hit" type="button" aria-label="재생 또는 정지"></button>
      <div class="yt-bar"><button class="yt-pp" type="button" aria-label="정지">❚❚</button><input class="yt-seek" type="range" min="0" max="1000" value="0" aria-label="재생 위치"></div>`;
    box.prepend(v);
    const lpp = box.querySelector(".yt-pp"), lseek = box.querySelector(".yt-seek");
    let ldrag = false;
    const ltoggle = () => { if (v.paused) { videoPressed(); v.play(); } else v.pause(); };
    lpp.addEventListener("click", ltoggle);
    box.querySelector(".yt-hit").addEventListener("click", ltoggle);
    v.addEventListener("play", () => { if (!vidWant) { v.pause(); return; } lpp.textContent = "❚❚"; lpp.setAttribute("aria-label", "정지"); });
    v.addEventListener("pause", () => { lpp.textContent = "▶"; lpp.setAttribute("aria-label", "재생"); });
    v.addEventListener("timeupdate", () => { if (!ldrag && v.duration) lseek.value = Math.round(v.currentTime / v.duration * 1000); });
    lseek.addEventListener("input", () => { ldrag = true; });
    lseek.addEventListener("change", () => { if (v.duration) v.currentTime = v.duration * lseek.value / 1000; ldrag = false; });
    v.addEventListener("loadeddata", () => { box.classList.remove("pending"); v.play().catch(() => { lpp.textContent = "▶"; }); }, { once: true });
    v.addEventListener("error", () => {
      // 2) 파일이 없으면 유튜브로. 단, 파일로 연 페이지에서는 유튜브가 재생을 막는다
      if (!box.isConnected) return;
      box.innerHTML = "";
      if (location.protocol === "file:" || !vid.yt) return; // 재생할 수 없으면 멈춘 이미지를 그대로 둔다
      startYT(box, vid.yt);
    }, { once: true });
  }
  function startYT(box, ytId) {
    box.classList.remove("pending");
    // 유튜브 화면은 덮지 않는다 (광고 '건너뛰기' 등 유튜브 버튼을 직접 누를 수 있게). 화면 클릭은 유튜브가 재생/정지로 처리한다
    box.innerHTML = `<div id="ytFrame"></div>
      <div class="yt-bar"><button class="yt-pp" type="button" aria-label="정지">❚❚</button><input class="yt-seek" type="range" min="0" max="1000" value="0" aria-label="재생 위치"></div>`;
    const pp = box.querySelector(".yt-pp"), seek = box.querySelector(".yt-seek");
    let dragging = false;
    const toggle = () => { if (!ytPlayer) return; const s = ytPlayer.getPlayerState(); if (s === 1) { vidWant = false; ytPlayer.pauseVideo(); } else { videoPressed(); ytPlayer.playVideo(); } };
    pp.addEventListener("click", toggle);
    seek.addEventListener("input", () => { dragging = true; });
    seek.addEventListener("change", () => { if (ytPlayer) ytPlayer.seekTo(ytPlayer.getDuration() * seek.value / 1000, true); dragging = false; });
    loadYT().then(() => {
      if (!box.isConnected || !st.use) return;
      ytPlayer = new YT.Player("ytFrame", {
        videoId: ytId,
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, modestbranding: 1, origin: location.origin },
        events: {
          onStateChange: (e) => { const on = e.data === 1; if (on && !vidWant) { ytPlayer.pauseVideo(); return; } pp.textContent = on ? "❚❚" : "▶"; pp.setAttribute("aria-label", on ? "정지" : "재생"); }
        }
      });
      ytTimer = setInterval(() => {
        if (!ytPlayer || !ytPlayer.getDuration || dragging) return;
        const d = ytPlayer.getDuration(); if (d) seek.value = Math.round(ytPlayer.getCurrentTime() / d * 1000);
      }, 250);
    });
  }

  // 소리: 턴테이블. 곡을 고르면 소리만 재생한다. 영상과 동시에 나오지 않게 서로 멈춘다
  let sndAudio = null, sndYT = null, sndTimer = null;
  function stopSound() {
    if (sndAudio) { sndAudio.pause(); sndAudio = null; }
    clearInterval(sndTimer); sndTimer = null;
    if (sndYT) { try { sndYT.destroy(); } catch (_) {} sndYT = null; }
    const box = stage.querySelector(".snd"); if (box) box.classList.remove("spin");
  }
  function pauseVideo() {
    const v = stage.querySelector(".yt video"); if (v) v.pause();
    if (ytPlayer && ytPlayer.pauseVideo) try { ytPlayer.pauseVideo(); } catch (_) {}
  }
  function syncSound() {
    const box = stage.querySelector(".snd");
    const tracks = ROOMS[cur].tracks;
    if (!box || !tracks || !st.sound) { stopSound(); if (box && box.firstChild) { box.innerHTML = ""; layoutWall(); } return; }
    if (box.firstChild) return;
    box.innerHTML = `<div class="tt"><i class="rec"></i><i class="arm"></i></div>
      <ol class="tl-list">${tracks.map((t, i) => `<li><button type="button" data-i="${i}">${t.title}</button></li>`).join("")}</ol>
      <div class="yt-bar snd-bar"><button class="yt-pp" type="button" aria-label="재생">▶</button><input class="yt-seek" type="range" min="0" max="1000" value="0" aria-label="재생 위치"></div>
      <p class="snd-note" hidden></p><div class="snd-yt"><div id="sndFrame"></div></div>`;
    layoutWall();
    const pp = box.querySelector(".yt-pp"), seek = box.querySelector(".yt-seek"), note = box.querySelector(".snd-note");
    let drag = false, curT = -1;
    const setPP = (on) => { pp.textContent = on ? "❚❚" : "▶"; box.classList.toggle("spin", on); };
    const ytBox = box.querySelector(".snd-yt");
    let lastT = -1, stuck = 0;
    const tick = () => {
      // 유튜브: 재생을 원하는데 곡이 1.5초 넘게 진행되지 않으면 광고로 보고 건너뛰기 부분을 보여준다
      if (sndYT && sndYT.getPlayerState) {
        let t = 0, s = -1; try { t = sndYT.getCurrentTime() || 0; s = sndYT.getPlayerState(); } catch (_) {}
        const moving = s === 1 && t !== lastT; lastT = t;
        stuck = sndWant && !moving && s !== 2 && s !== 0 ? stuck + 1 : 0;
        ytBox.classList.toggle("ad", stuck >= 6);
      } else ytBox.classList.remove("ad");
      if (drag) return;
      if (sndAudio && sndAudio.duration) seek.value = Math.round(sndAudio.currentTime / sndAudio.duration * 1000);
      else if (sndYT && sndYT.getDuration && sndYT.getDuration()) seek.value = Math.round(sndYT.getCurrentTime() / sndYT.getDuration() * 1000);
    };
    function play(i) {
      stopSound(); silenceVideo(); curT = i; note.hidden = true; sndWant = true; stuck = 0; lastT = -1; ytBox.classList.remove("ad");
      box.querySelectorAll(".tl-list button").forEach((b, j) => b.classList.toggle("on", j === i));
      const t = tracks[i];
      const a = new Audio(t.file);
      sndAudio = a;
      a.addEventListener("play", () => { if (!sndWant) { a.pause(); return; } setPP(true); });
      a.addEventListener("pause", () => setPP(false));
      a.addEventListener("ended", () => setPP(false));
      a.addEventListener("error", () => {
        if (sndAudio !== a) return;
        sndAudio = null;
        if (location.protocol === "file:" || !t.yt) { note.textContent = `${t.file} 파일을 넣으면 재생돼요`; note.hidden = false; setPP(false); return; }
        loadYT().then(() => {
          if (!box.isConnected || curT !== i) return;
          sndYT = new YT.Player("sndFrame", { videoId: t.yt, height: "360", width: "640",
            playerVars: { autoplay: 1, controls: 0, playsinline: 1, origin: location.origin },
            events: { onStateChange: (e) => { if (e.data === 1 && !sndWant) { sndYT.pauseVideo(); return; } setPP(e.data === 1); if (e.data === 0) sndWant = false; } } });
        });
      }, { once: true });
      a.play().catch(() => {});
      sndTimer = setInterval(tick, 250);
    }
    box.querySelectorAll(".tl-list button").forEach((b) => b.addEventListener("click", () => play(+b.dataset.i)));
    pp.addEventListener("click", () => {
      if (curT < 0) return play(0);
      if (sndAudio) { if (sndAudio.paused) { silenceVideo(); sndWant = true; sndAudio.play(); } else { sndWant = false; sndAudio.pause(); } }
      else if (sndYT && sndYT.getPlayerState) { if (sndYT.getPlayerState() === 1) { sndWant = false; sndYT.pauseVideo(); } else { silenceVideo(); sndWant = true; try { sndYT.unMute(); } catch (_) {} sndYT.playVideo(); } }
    });
    seek.addEventListener("input", () => { drag = true; });
    seek.addEventListener("change", () => {
      if (sndAudio && sndAudio.duration) sndAudio.currentTime = sndAudio.duration * seek.value / 1000;
      else if (sndYT && sndYT.getDuration) sndYT.seekTo(sndYT.getDuration() * seek.value / 1000, true);
      drag = false;
    });
  }

  function metaHTML(r) {
    return `<div class="meta label" tabindex="0" role="button" aria-label="캡션. 끌어서 옮기거나 화면 밖으로 던져 없앨 수 있습니다">${labelHTML(r, ROOMS.indexOf(r))}</div>`;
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
      if (!meta.hidden) layoutWall();
    }
    alignBg();
    const closing = $("closing");
    if (closing) closing.hidden = !r.keys.every((k) => k === "institution" || st[k]);
    renderTab();
    if (cur === 3) { syncArcade(); } else { stopGame(); }
    syncVideo();
    syncSound();
    syncLive();
  }
  // 5번 방 사용: 멈춘 스크린샷 대신 이 웹진을 실제로 작게 띄운다
  function syncLive() {
    const box = stage.querySelector(".r5 .live");
    if (!box) return;
    if (!st.use) { box.innerHTML = ""; return; }
    if (!box.firstChild) box.innerHTML = '<iframe src="index.html" title="작동하는 Context Room 웹진" loading="lazy"></iframe>';
    fitLive();
  }
  function fitLive() {
    const box = stage.querySelector(".r5 .live"), f = box && box.firstChild;
    if (f) f.style.transform = `scale(${box.clientWidth / 1512})`;
  }
  window.addEventListener("resize", fitLive);

  function renderTab() {
    const r = ROOMS[cur];
    $("tabAbout").setAttribute("aria-selected", tab === "about");
    $("tabNotes").setAttribute("aria-selected", tab === "notes");
    document.querySelector("#s4 .info").classList.toggle("about", tab === "about");
    if (tab === "about") {
      $("tabBody").innerHTML = `<div class="essay">${r.essay.map((p) => `<p>${p}</p>`).join("")}</div>`;
      return;
    }
    const active = r.keys.filter((k) => st[k]);
    let html = "";
    if (!st.institution && peeled) {
      html += `<div class="note inst"><div class="k">미술관 · 던져 버림</div><p>캡션을 화면 밖으로 던져 버렸다. 미술관이 붙인 이름표가 사라지자 작품은 소장품이 아니라 원래의 인쇄물, 영상, 게임, 웹사이트로 남는다. ‘미술관’을 다시 켜면 캡션이 벽으로 돌아온다.</p></div>`;
    }
    html += active.map((k) => `<div class="note${k === "institution" ? " inst" : ""}"><div class="k">${lab(r, k)}</div><p>${r.notes[k]}</p></div>`).join("");
    $("tabBody").innerHTML = html;
  }
  $("tabAbout").addEventListener("click", () => { tab = "about"; renderTab(); });
  $("tabNotes").addEventListener("click", () => { tab = "notes"; renderTab(); });

  // ── 효과음 (Web Audio로 직접 합성. 따로 음원 파일 없음) ──
  // 포스터 뜯기(1번 방 시간), 동전 떨어짐·동전 넣기·게임 켜짐(4번 방), 입장권 떨어짐(출구)
  let AC = null, SFXOUT = null;
  function ac() {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C(); SFXOUT = AC.createGain(); SFXOUT.gain.value = 0.55; SFXOUT.connect(AC.destination);
    }
    if (AC.state === "suspended") AC.resume().catch(() => {});
    return AC;
  }
  document.addEventListener("pointerdown", () => { ac(); }, { capture: true });
  function noiseBuf(sec, fill) {
    const a = ac(), n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = fill(i / a.sampleRate, i);
    return b;
  }
  function playBuf(buf, when, chain) {
    const a = ac(), s = a.createBufferSource(); s.buffer = buf;
    let node = s; (chain || []).forEach((f) => { node.connect(f); node = f; }); node.connect(SFXOUT);
    s.start(a.currentTime + (when || 0));
  }
  function filt(type, f, q) { const x = ac().createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x; }
  // 종이 찢기: 잘게 끊기는 섬유 소리가 1.6초 동안 이어진다
  function sfxTear() {
    if (!ac()) return;
    let g = 0;
    const buf = noiseBuf(1.6, (t) => {
      if (Math.random() < 0.004) g = 0.5 + Math.random() * 0.5; g *= 0.985;
      const env = Math.min(1, t / 0.05) * (t < 1.35 ? 1 : Math.max(0, 1 - (t - 1.35) / 0.25));
      return (Math.random() * 2 - 1) * env * (0.25 + g) * (0.8 + 0.2 * Math.sin(t * 60));
    });
    playBuf(buf, 0, [filt("highpass", 900), filt("lowpass", 6500), (() => { const v = ac().createGain(); v.gain.value = 0.9; return v; })()]);
  }
  // 동전 하나가 부딪히는 짤랑 소리 (금속의 어긋난 배음)
  function clink(when, vol, base) {
    const a = ac(); if (!a) return;
    const t0 = a.currentTime + when, f = (base || 2600) * (0.92 + Math.random() * 0.16);
    [1, 1.47, 2.09, 2.76].forEach((m, i) => {
      const o = a.createOscillator(), v = a.createGain();
      o.type = "sine"; o.frequency.value = f * m;
      v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(vol / (i + 1.4), t0 + 0.002);
      v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12 + 0.18 / (i + 1));
      o.connect(v); v.connect(SFXOUT); o.start(t0); o.stop(t0 + 0.4);
    });
    playBuf(noiseBuf(0.02, (t) => (Math.random() * 2 - 1) * (1 - t / 0.02) * vol * 0.6), when, [filt("highpass", 3000)]);
  }
  // 동전함에 동전이 떨어진다 (동전마다 떨어지는 시간에 맞춰)
  function sfxCoinDrop(delays) { if (!ac()) return; delays.forEach((d) => { clink(d + 0.44, 0.28, 2200); if (Math.random() < 0.5) clink(d + 0.5, 0.12, 2900); }); }
  // 투입구에 동전 넣기: 스르륵 미끄러진 뒤 딸깍
  function sfxCoinIn() {
    const a = ac(); if (!a) return;
    playBuf(noiseBuf(0.22, (t) => (Math.random() * 2 - 1) * Math.sin(Math.PI * t / 0.22) * 0.35), 0.4, [filt("bandpass", 3200, 2)]);
    const t0 = a.currentTime + 0.63, o = a.createOscillator(), v = a.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(180, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.12);
    v.gain.setValueAtTime(0.5, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    o.connect(v); v.connect(SFXOUT); o.start(t0); o.stop(t0 + 0.2);
    clink(0.63, 0.22, 1800);
  }
  // 게임이 켜지는 소리: 짧은 8비트 상승음 (원작 음악은 쓰지 않음)
  function sfxGameOn() {
    const a = ac(); if (!a) return;
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    const lens = [0.07, 0.07, 0.07, 0.11, 0.07, 0.07, 0.26];
    let t = a.currentTime + 0.02;
    notes.forEach((f, i) => {
      const o = a.createOscillator(), v = a.createGain();
      o.type = "square"; o.frequency.value = f;
      v.gain.setValueAtTime(0.09, t); v.gain.setValueAtTime(0.09, t + lens[i] * 0.8); v.gain.linearRampToValueAtTime(0, t + lens[i]);
      o.connect(v); v.connect(SFXOUT); o.start(t); o.stop(t + lens[i] + 0.01);
      t += lens[i];
    });
  }
  // 입장권 반쪽이 팔랑이며 떨어진다: 흔들릴 때마다 사락, 마지막에 바닥에 톡
  function sfxTicketFall() {
    if (!ac()) return;
    [0.05, 0.38, 0.74, 1.12, 1.5, 1.86, 2.24, 2.62].forEach((w, i) => {
      const len = 0.22, vol = 0.32 * (1 - i * 0.07);
      playBuf(noiseBuf(len, (t) => (Math.random() * 2 - 1) * Math.sin(Math.PI * t / len) ** 2 * vol), w, [filt("bandpass", 1100 + (i % 2) * 400, 0.9)]);
    });
    playBuf(noiseBuf(0.05, (t) => (Math.random() * 2 - 1) * (1 - t / 0.05) ** 2 * 0.5), 2.98, [filt("bandpass", 1800, 1.2)]);
  }

  // 유리문이 열리는 소리: 딸깍 풀리는 소리 뒤에 문짝이 옆으로 미끄러진다
  function sfxDoor() {
    const a = ac(); if (!a) return;
    playBuf(noiseBuf(0.03, (t) => (Math.random() * 2 - 1) * (1 - t / 0.03) ** 2 * 0.5), 0, [filt("bandpass", 2400, 1.5)]);
    const len = 0.75;
    playBuf(noiseBuf(len, (t) => (Math.random() * 2 - 1) * Math.min(1, t / 0.08) * (1 - t / len) ** 1.5 * 0.45), 0.03, [filt("lowpass", 900), filt("highpass", 120)]);
  }
  window.sfxDoor = sfxDoor;

  $("toggles").addEventListener("change", (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    st[k] = e.target.checked;
    if (st[k] && k !== "institution") LOG.ctx[cur].add(k);
    if (k === "institution") peeled = false;
    if (k === "time" && st.time && cur === 0) sfxTear(); // 1번 포스터가 뜯기는 소리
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
  const MAZE = ["###########", "#....#....#", "#.##.#.##.#", "#.........#", "#.##.#.##.#", "#....#....#", "##.#####.##", "#.........#", "#.##.#.##.#", "#....#....#", "#.##.#.##.#", "#.........#", "###########"];
  const CELL = 22;
  let G = null, timer = null, lives = 0, dropped = false;
  function gInit(keep) {
    const score = keep && G ? G.score : 0;
    G = { grid: MAZE.map((r) => r.split("")), p: { x: 1, y: 1 }, dir: { x: 0, y: 0 }, want: { x: 1, y: 0 }, e: { x: 9, y: 11 }, edir: { x: -1, y: 0 }, score, tick: 0 };
    G.grid[1][1] = " ";
  }
  const open = (x, y) => G.grid[y] && G.grid[y][x] && G.grid[y][x] !== "#";
  function step() {
    const p = G.p, p0 = { x: p.x, y: p.y }, e0 = { x: G.e.x, y: G.e.y };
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
    // 같은 칸에 있거나, 서로 마주 보고 칸을 맞바꾸며 지나쳐도 잡힌다
    const swapped = p.x === e0.x && p.y === e0.y && G.e.x === p0.x && G.e.y === p0.y;
    if ((G.e.x === p.x && G.e.y === p.y) || swapped) { lives--; if (lives <= 0) return gameOver(); const sc0 = G.score; gInit(false); G.score = sc0; }
    else if (!G.grid.some((r) => r.includes("."))) { if (G.score > LOG.best) LOG.best = G.score; return clearGame(); } // 점을 모두 먹으면(680점) 엔딩
    if (G.score > LOG.best) LOG.best = G.score;
    const sc = $("sc");
    if (sc) sc.textContent = G.score.toLocaleString("ko-KR");
    draw();
  }
  function draw(dim) {
    const c = $("game");
    if (!c || !G) return;
    const x = c.getContext("2d");
    x.fillStyle = "#0d0d12"; x.fillRect(0, 0, c.width, c.height);
    G.grid.forEach((row, j) => row.forEach((ch, i) => {
      if (ch === "#") { x.fillStyle = "#34343f"; x.fillRect(i * CELL + 1, j * CELL + 1, CELL - 2, CELL - 2); }
      else if (ch === ".") { x.fillStyle = "#e9e9ee"; x.fillRect(i * CELL + CELL / 2 - 2, j * CELL + CELL / 2 - 2, 4, 4); }
    }));
    x.fillStyle = "#e2553f"; x.fillRect(G.p.x * CELL + 4, G.p.y * CELL + 4, CELL - 8, CELL - 8);
    x.strokeStyle = "#ffffff"; x.lineWidth = 2; x.strokeRect(G.e.x * CELL + 5, G.e.y * CELL + 5, CELL - 10, CELL - 10);
    if (dim) { x.fillStyle = "rgba(13,13,18,.72)"; x.fillRect(0, 0, c.width, c.height); }
  }
  function startGame() { if (timer) return; gInit(false); lives = 1; const sc = $("sc"); if (sc) sc.textContent = "0"; stage.classList.add("playing"); draw(); timer = setInterval(step, 170); }
  function clearGame() {
    stopGame(); stage.classList.remove("playing");
    const sc = $("sc"); if (sc) sc.textContent = G.score.toLocaleString("ko-KR");
    draw(true);
    const c = $("game"), x = c.getContext("2d");
    x.textAlign = "center"; x.fillStyle = "#ffd84a";
    x.font = "bold 26px Helvetica, Arial, sans-serif"; x.fillText("CLEAR", c.width / 2, c.height / 2 - 6);
    x.fillStyle = "#e9e9ee"; x.font = "13px Helvetica, Arial, sans-serif"; x.fillText(G.score + " POINTS", c.width / 2, c.height / 2 + 20);
  }
  function gameOver() { stopGame(); stage.classList.remove("playing"); draw(true); }
  function idleGame() { if (!G) gInit(false); draw(true); }
  // 사용: 동전이 나타나고, 누르거나 건드리면 투입구로 들어가며 게임이 시작된다
  function insertCoin() {
    const tok = stage.querySelector(".coin-tok"), slot = stage.querySelector(".slot");
    if (!tok || !slot || timer || tok.classList.contains("going")) return;
    const a = tok.getBoundingClientRect(), b = slot.getBoundingClientRect();
    tok.style.setProperty("--tx", (b.left + b.width / 2 - (a.left + a.width / 2)) + "px");
    tok.style.setProperty("--ty", (b.top + b.height / 2 - (a.top + a.height / 2)) + "px");
    tok.classList.add("going");
    sfxCoinIn();
    setTimeout(() => {
      tok.classList.remove("going");
      if (!st.use || cur !== 3) return;
      addCoins(1);
      LOG.coins++;
      sfxGameOn();
      startGame();
    }, 650);
  }
  // 목적: 동전함. 처음 켜면 동전 20개가 후두둑 떨어지고, 한 판 할 때마다 하나씩 더 쌓인다
  // 동전은 줄 맞춰 놓지 않고, 가운데로 쏟아져 산처럼 쌓인다 (낮은 쪽으로 굴러 내려간다)
  const COLS = 7, heap = new Array(COLS).fill(0);
  function addCoins(n, burst) {
    const box = stage.querySelector(".cb-coins");
    if (!box) return;
    const drops = [];
    for (let k = 0; k < n; k++) {
      let col = Math.round((COLS - 1) / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * 4);
      col = Math.max(0, Math.min(COLS - 1, col));
      for (let g = 0; g < COLS; g++) {
        const l = col > 0 ? heap[col - 1] : 99, r = col < COLS - 1 ? heap[col + 1] : 99;
        if (heap[col] - Math.min(l, r) < 2) break;
        col = l < r || (l === r && Math.random() < .5) ? col - 1 : col + 1;
      }
      const c = document.createElement("i");
      c.style.left = (col * (100 - 22) / (COLS - 1) + (Math.random() * 3 - 1.5)) + "%";
      c.style.bottom = (heap[col] * 9 + Math.random() * 3) + "px";
      heap[col]++;
      c.style.zIndex = heap[col];
      const dl = burst ? Math.random() * 0.9 : 0; drops.push(dl);
      c.style.animationDelay = dl + "s";
      c.style.setProperty("--r", (Math.random() * 70 - 35) + "deg");
      c.style.setProperty("--dx", (Math.random() * 40 - 20) + "px");
      box.appendChild(c);
    }
    sfxCoinDrop(drops); // 동전이 떨어지는 소리
  }
  function syncArcade() {
    if (st.use) { if (!timer) idleGame(); } else { stopGame(); stage.classList.remove("playing"); }
    if (st.purpose && !dropped) { dropped = true; addCoins(20, true); }
  }
  function stopGame() { if (timer) { clearInterval(timer); timer = null; } }
  document.addEventListener("keydown", (e) => {
    if (!timer) return;
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (m) { e.preventDefault(); G.want = { x: m[0], y: m[1] }; }
  });

  show("s1");
})();
