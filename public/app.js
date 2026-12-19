(function(){
"use strict";
var errBox=document.getElementById('err');
function showErr(m){errBox.style.display='block';errBox.textContent=L('문제가 생겼어요: ','Something went wrong: ','問題が発生しました: ')+m+L(' — 새로고침하면 대부분 해결됩니다.',' — a refresh usually fixes it.',' — 再読み込みで大抵直ります。');}
window.addEventListener('error',function(e){showErr(e.message||L('알 수 없는 오류','unknown error','不明なエラー'));});

var stage=document.getElementById('stage');
var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ================= i18n: KR / US / JP =================
   One LANG switch drives the HUD, every dynamic board (price, race,
   hashrate, treasury ranking), the neon signs, toasts and NPC chat.
   Prices follow the language: KRW (Upbit) / USD (Kraken) / JPY (bitbank),
   each the lightest single public endpoint for that currency. */
var LANG='kr';
var FONT='"Apple SD Gothic Neo","Malgun Gothic","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';
function L(kr,us,jp){return LANG==='us'?us:(LANG==='jp'?jp:kr);}
var I18N={
kr:{title:'비트코인 마당',sats:'숨은 사토시',viewFirst:'1인칭',viewThird:'3인칭 정면고정',viewFree:'3인칭 360도',
raceTitle:'코인 경마장',send:'전송',swing:'흔들기',heavy:'크게 휘두르기',dance:'춤추기',jump:'점프',run:'달리기',laser:'레이저',
entrySub:'버튼 하나만 누르면 바로 들어가요',guest:'아이디 없이 바로 들어가기',makeId:'아이디 만들기',
idHint:'아이디를 먼저 적어주세요',idEnter:'이 아이디로 들어가기',back:'뒤로',close:'닫기',
doneTitle:'사토시 <b>12개</b> 완성!',doneSub:'거리의 숨은 사토시를 전부 모았어요.<br>21,000,000개 한도 중 12개는 이제 당신 몫입니다.',
again:'다시 숨기고 또 찾기',keep:'그냥 거리 구경하기',soundOff:'소리 켜기',soundOn:'소리 끄기',stopMusic:'멈춤',worship:'♪ 숭배방',
 DONATE_URL:'https://tonation.me/tonate/hodlplaza',donate:'♥ 후원',donateTitle:'광장 후원',
 donateSub:'비트코인 광장이 계속 굴러가도록 후원해 주세요. TON · USDT · NOT으로 보낼 수 있어요.',
 donateGo:'투네이션으로 후원하기',donateCopy:'링크 복사',donateCopied:'후원 링크를 복사했어요',donateOpen:'투네이션 후원 페이지를 새 탭에서 열어요',
helpSub:'노을 진 네온 거리를 돌아다니며 숨은 사토시 12개를 모아보세요. 북쪽 숭배방, 동쪽 채굴장, 서쪽 ALT 골목, 남쪽 코인 경마장까지 이어져 있고, 전광판마다 실시간 가격이 크게 떠 있고, 알트코인은 이더리움·솔라나·리플·스텔라루멘 네 개만 있어요. 광장 동쪽 전광판에는 국가·기업을 합친 비트코인 보유 순위 TOP 15가 떠 있어요.',
helpNote:'가격 전광판은 실시간 시세입니다 (KR 업비트 원화 · US 달러 · JP 엔화 환산). 코인은 휴일에도 24시간 거래돼요. 보유 순위는 공개 추정치로 하루 한 번 갱신됩니다. 어떤 내용도 투자 권유가 아닙니다.',
h0t:'이동',h0d:'왼쪽 조이스틱 · PC는 WASD / 방향키. 뒤로 가면 돌지 않고 후진해요',
h1t:'둘러보기',h1d:'화면을 끌면 둘러봐요 · PC는 마우스를 끌면 1인칭·3인칭 모두 시점이 돌아갑니다',
h2t:'응원봉 흔들기',h2d:'오른쪽 흔들기 버튼 · PC는 마우스 왼쪽 클릭은 가볍게, 오른쪽 클릭은 크게 휘둘러요',
h3t:'춤추기',h3d:'오른쪽 춤추기 버튼을 누르면 몇 초간 춤춰요 · PC는 B 키',
h4t:'달리기',h4d:'오른쪽 버튼 토글 · PC는 Shift',
h5t:'점프',h5d:'오른쪽 점프 버튼 · PC는 Space',
h6t:'시점 전환',h6d:'위쪽 큰 버튼으로 1인칭 · 3인칭 정면고정 · 3인칭 360도를 고릅니다. 경마장에서는 관중석 계단에 올라가 관중 사이에 섞여 볼 수 있어요',
h7t:'레이저 아이즈',h7d:'오른쪽 레이저 버튼 · PC는 L 키로 켜고 끕니다',
h8t:'채팅·음악',h8d:'아래 입력창에 치고 Enter — 같은 방 사람들의 머리 위에 말풍선으로 떠요. 왼쪽 위 작은 버튼으로 소리를 켜고 곡 4개 중 골라 들을 수 있어요'},
us:{title:'Bitcoin Plaza',sats:'Hidden sats',viewFirst:'1st person',viewThird:'3rd person front',viewFree:'3rd person 360°',
raceTitle:'Coin Racetrack',send:'Send',swing:'Wave',heavy:'Big swing',dance:'Dance',jump:'Jump',run:'Run',laser:'Laser',
entrySub:'One tap and you are in',guest:'Jump right in, no ID',makeId:'Make an ID',
idHint:'Type an ID first',idEnter:'Enter with this ID',back:'Back',close:'Close',
doneTitle:'All <b>12 sats</b> found!',doneSub:'You collected every hidden satoshi on the street.<br>12 of the 21,000,000 cap are now yours.',
again:'Hide them and play again',keep:'Just look around',soundOff:'Sound on',soundOn:'Sound off',stopMusic:'Stop',worship:'♪ Worship',
 DONATE_URL:'https://tonation.me/tonate/hodlplaza',donate:'♥ Donate',donateTitle:'Support the plaza',
 donateSub:'Help keep Bitcoin Plaza running. TON, USDT and NOT are supported.',
 donateGo:'Donate on Tonation',donateCopy:'Copy link',donateCopied:'Donation link copied',donateOpen:'Opens the Tonation page in a new tab',
helpSub:'Wander the neon dusk street and collect 12 hidden satoshis. North is the worship hall, east the mining hall, west ALT alley, south the coin racetrack. Every billboard shows a live price, and the only alts are Ethereum, Solana, XRP and Stellar. The east plaza board ranks the top 15 Bitcoin holders, countries and companies combined.',
helpNote:'Price boards show live quotes (KR Upbit KRW · US USDT USD · JP JPY conversion). Crypto trades 24 hours, holidays included. Holder rankings are public estimates refreshed once a day. Nothing here is investment advice.',
h0t:'Move',h0d:'Left joystick · WASD / arrow keys on PC. Moving backward reverses instead of spinning around',
h1t:'Look around',h1d:'Drag the screen · on PC, dragging the mouse turns the view in 1st and 3rd person',
h2t:'Wave the stick',h2d:'Wave button on the right · on PC, left click waves lightly, right click swings big',
h3t:'Dance',h3d:'Dance button on the right, dances for a few seconds · B key on PC',
h4t:'Run',h4d:'Toggle button on the right · Shift on PC',
h5t:'Jump',h5d:'Jump button on the right · Space on PC',
h6t:'Camera',h6d:'The big buttons up top pick 1st person · 3rd person front · 3rd person 360°. At the racetrack you can climb the grandstand steps and watch among the crowd',
h7t:'Laser eyes',h7d:'Laser button on the right · L key on PC',
h8t:'Chat & music',h8d:'Type below and hit Enter — it floats above your head. The small buttons top-left turn sound on and pick one of 4 tracks'},
jp:{title:'ビットコイン広場',sats:'隠れたサトシ',viewFirst:'一人称',viewThird:'三人称・正面固定',viewFree:'三人称 360°',
raceTitle:'コイン競馬場',send:'送信',swing:'振る',heavy:'大きく振る',dance:'ダンス',jump:'ジャンプ',run:'走る',laser:'レーザー',
entrySub:'ボタン一つですぐ入れます',guest:'IDなしですぐ入る',makeId:'IDを作る',
idHint:'先にIDを入力してください',idEnter:'このIDで入る',back:'戻る',close:'閉じる',
doneTitle:'サトシ<b>12個</b>コンプリート!',doneSub:'通りに隠れたサトシを全部集めました。<br>21,000,000個の上限のうち12個はあなたのものです。',
again:'もう一度隠して探す',keep:'街を眺めるだけ',soundOff:'音を出す',soundOn:'音を消す',stopMusic:'停止',worship:'♪ 崇拝ルーム',
 DONATE_URL:'https://tonation.me/tonate/hodlplaza',donate:'♥ 寄付',donateTitle:'広場への寄付',
 donateSub:'ビットコイン広場を応援してください。TON · USDT · NOTで送れます。',
 donateGo:'Tonationで寄付する',donateCopy:'リンクをコピー',donateCopied:'寄付リンクをコピーしました',donateOpen:'Tonationのページを新しいタブで開きます',
helpSub:'夕暮れのネオン通りを歩いて、隠れたサトシ12個を集めましょう。北は崇拝ルーム、東はマイニング場、西はALT路地、南はコイン競馬場。電光掲示板にはリアルタイム価格が大きく出て、アルトはイーサリアム・ソラナ・リップル・ステラルーメンの4つだけ。広場東側の掲示板には国と企業を合わせたビットコイン保有ランキングTOP15が出ます。',
helpNote:'価格掲示板はリアルタイム相場です（KR Upbitウォン・US ドル・JP 円換算）。暗号資産は休日も24時間取引されます。保有ランキングは公開推計で1日1回更新されます。投資勧誘ではありません。',
h0t:'移動',h0d:'左ジョイスティック · PCはWASD/矢印キー。後ろへ行くときは回らず後退します',
h1t:'見回す',h1d:'画面をドラッグ · PCはマウスドラッグで一人称・三人称とも視点が回ります',
h2t:'応援棒を振る',h2d:'右の振るボタン · PCは左クリックで軽く、右クリックで大きく振ります',
h3t:'ダンス',h3d:'右のダンスボタンで数秒踊ります · PCはBキー',
h4t:'走る',h4d:'右のボタンで切替 · PCはShift',
h5t:'ジャンプ',h5d:'右のジャンプボタン · PCはSpace',
h6t:'視点切替',h6d:'上の大きなボタンで一人称・三人称正面固定・三人称360°を選べます。競馬場では観客席の階段に登って観客に混じって見られます',
h7t:'レーザーアイズ',h7d:'右のレーザーボタン · PCはLキー',
h8t:'チャット・音楽',h8d:'下の入力欄に打ってEnter — 頭上に吹き出しが出ます。左上の小さなボタンで音を出し、4曲から選べます'}
};
var signRegistry=[]; /* neon signs redraw themselves on language switch */
function applyLang(lang){
  LANG=lang;
  document.documentElement.lang=lang==='us'?'en':(lang==='jp'?'ja':'ko');
  document.title=I18N[lang].title;
  document.querySelectorAll('[data-i18n]').forEach(function(el){
    var v=I18N[lang][el.getAttribute('data-i18n')];if(v!=null)el.textContent=v;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(function(el){
    var v=I18N[lang][el.getAttribute('data-i18n-html')];if(v!=null)el.innerHTML=v;
  });
  document.querySelectorAll('.langBtn').forEach(function(b){
    var on=b.getAttribute('data-lang')===lang;
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
  });
  var ci=document.getElementById('chatInput');
  if(ci)ci.placeholder=L('채팅 입력… Enter로 전송','Type a message… Enter to send','メッセージ入力… Enterで送信');
  var ii=document.getElementById('idInput');
  if(ii)ii.placeholder=L('쓸 아이디를 적어주세요','Type the ID you want','使うIDを入力してください');
  var joyEl=document.getElementById('joy');
  if(joyEl)joyEl.setAttribute('data-label',L('이동','Move','移動'));
  signRegistry.forEach(function(r){r();});
  if(typeof syncSoundBtn==='function')syncSoundBtn();
  if(typeof resetPricesForLang==='function')resetPricesForLang();
  if(typeof drawRaceBoard==='function')drawRaceBoard();
  if(typeof drawHashBoard==='function')drawHashBoard();
  if(typeof drawTreasuryBoard==='function')drawTreasuryBoard();
  if(typeof npcs!=='undefined'&&npcs)npcs.forEach(function(n){
    if(n.plate)n.plate.userData.setText(nameI18n(n.name));
  });
  if(typeof playerPlate!=='undefined'&&playerPlate&&
     (playerName==='게스트'||playerName==='Guest'||playerName==='ゲスト')){
    playerName=L('게스트','Guest','ゲスト');
    playerPlate.userData.setText(playerName);
  }
  var rs=document.getElementById('raceStatus');if(rs)rs.textContent='';
}
document.querySelectorAll('.langBtn').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.getAttribute('data-lang')!==LANG)applyLang(b.getAttribute('data-lang'));
  });
});


/* ================= renderer: exact container fit + capped DPR ================= */
var renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.38;
renderer.shadowMap.enabled=true;              /* one shadow light, 512px, refreshed every 2nd frame */
renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
stage.insertBefore(renderer.domElement,stage.firstChild);

var DPR_CAP=(window.innerWidth<640)?1.25:1.0, dprScale=1; /* lag 0% first: PC renders at CSS pixels, no supersampling */
try{
  var dbgExt=renderer.getContext().getExtension('WEBGL_debug_renderer_info');
  var gpuName=dbgExt?String(renderer.getContext().getParameter(dbgExt.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|software/i.test(gpuName)){DPR_CAP=0.85;renderer.shadowMap.enabled=false;}
  else if(/intel|uhd|iris|hd graphics|radeon (5|vega)|mali|adreno 5/i.test(gpuName))DPR_CAP=Math.min(DPR_CAP,0.9); /* weak integrated GPU */
}catch(e){}
var MAX_ANISO=Math.min(4,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():4);
function fitRenderer(){
  var w=stage.clientWidth||window.innerWidth, h=stage.clientHeight||window.innerHeight;
  if(w<2||h<2)return;
  var dpr=Math.min(window.devicePixelRatio||1,DPR_CAP)*dprScale;
  renderer.setPixelRatio(Math.max(0.6,dpr));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=(w<h)?68:55; /* portrait gets a wider view so the street fills the phone */
  camera.updateProjectionMatrix();
}

var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x35243d,58,145);    /* dusk haze swallowing the skyline */
var camera=new THREE.PerspectiveCamera(55,1,0.1,340);


/* ================= dusk sky dome: indigo zenith -> burnt-orange horizon ================= */
(function(){
  var skyMat=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{
      top:{value:new THREE.Color(0x0a0f2e)},
      mid:{value:new THREE.Color(0x3d2350)},
      horizon:{value:new THREE.Color(0xff7a2f)},
      sunDir:{value:new THREE.Vector3(-0.55,0.06,-0.83).normalize()}
    },
    vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);'+
      'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 horizon;uniform vec3 sunDir;'+
      'varying vec3 vDir;void main(){float h=clamp(vDir.y,-0.08,1.0);'+
      'vec3 col=mix(horizon,mid,smoothstep(0.0,0.22,h));'+
      'col=mix(col,top,smoothstep(0.18,0.65,h));'+
      'float sun=pow(max(dot(normalize(vec3(vDir.x,0.0,vDir.z)),normalize(vec3(sunDir.x,0.0,sunDir.z))),0.0),6.0);'+
      'col+=vec3(1.0,0.45,0.15)*sun*0.55*(1.0-smoothstep(0.0,0.35,h));'+
      'gl_FragColor=vec4(col,1.0);}'
  });
  var sky=new THREE.Mesh(new THREE.SphereGeometry(165,24,14),skyMat);
  sky.renderOrder=-10;scene.add(sky);
})();

/* ================= lights: sunset key + sky fill + neon accents ================= */
scene.add(new THREE.HemisphereLight(0x8fa3d9,0x3a2a33,1.3)); /* brighter fill replaces zone point lights */
var sun=new THREE.DirectionalLight(0xffb37a,2.1);
sun.position.set(-26,30,-38);                 /* low warm key from the sunset side */
sun.castShadow=true;
sun.shadow.mapSize.set(512,512);
sun.shadow.camera.left=-32;sun.shadow.camera.right=32;
sun.shadow.camera.top=32;sun.shadow.camera.bottom=-32;
sun.shadow.camera.near=4;sun.shadow.camera.far=110;
sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.03;
scene.add(sun);scene.add(sun.target);
var glow=new THREE.PointLight(0xf7931a,55,32,1.8);
glow.position.set(0,6,-6);scene.add(glow);
/* Only ONE point light (the monument). Zone glow is emissive signs +
   halo sprites: every extra point light taxes every fragment. */

/* ================= procedural textures (canvas, no downloads) ================= */
function canvasTex(w,h,draw,scale){
  scale=scale||1; /* text textures pass 2: drawn at 2x, mapped onto the same quad */
  var c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;
  var g=c.getContext('2d');if(scale!==1)g.scale(scale,scale);
  draw(g,w,h);
  var t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=MAX_ANISO;                 /* max aniso: no mipmap smear at glancing angles */
  t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  return t;
}
var seed=7;
function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
function speckle(g,w,h,n,cols,aMax,sMax){
  for(var i=0;i<n;i++){
    g.fillStyle=cols[Math.floor(rnd()*cols.length)];
    g.globalAlpha=0.05+rnd()*aMax;
    var s=1+rnd()*sMax;
    g.fillRect(rnd()*w,rnd()*h,s,s);
  }
  g.globalAlpha=1;
}
function asphaltTex(){
  var t=canvasTex(512,512,function(g,w,h){
    g.fillStyle='#26272c';g.fillRect(0,0,w,h);
    speckle(g,w,h,9000,['#17181d','#33353d','#3f424c','#1e1f25'],0.5,2.4);
    for(var i=0;i<7;i++){ /* patched tar blobs */
      g.fillStyle='rgba(12,12,16,.35)';
      g.beginPath();g.ellipse(rnd()*w,rnd()*h,30+rnd()*80,18+rnd()*50,rnd()*3,0,7);g.fill();
    }
    g.strokeStyle='rgba(10,10,13,.8)';g.lineWidth=1.6;  /* cracks */
    for(var c=0;c<9;c++){
      var x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);
      for(var s=0;s<7;s++){x+=(rnd()-0.5)*70;y+=(rnd()-0.5)*70;g.lineTo(x,y);}
      g.stroke();
    }
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function concreteTex(){
  var t=canvasTex(256,256,function(g,w,h){
    g.fillStyle='#565a63';g.fillRect(0,0,w,h);
    speckle(g,w,h,4200,['#454954','#686d78','#767c89','#3c4049'],0.45,2);
    g.strokeStyle='rgba(24,26,32,.85)';g.lineWidth=4;   /* slab joints */
    g.strokeRect(2,2,w-4,h-4);
    g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
    for(var i=0;i<5;i++){
      g.fillStyle='rgba(20,20,26,.18)';
      g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*46,12+rnd()*30,rnd()*3,0,7);g.fill();
    }
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function brickTex(){
  var t=canvasTex(256,256,function(g,w,h){
    g.fillStyle='#4a3a36';g.fillRect(0,0,w,h);
    var bh=16,bw=52;
    for(var y=0,row=0;y<h;y+=bh,row++){
      for(var x=-bw;x<w+bw;x+=bw){
        var ox=(row%2)*bw/2,shade=0.82+rnd()*0.4;
        g.fillStyle='rgb('+Math.floor(122*shade)+','+Math.floor(74*shade)+','+Math.floor(60*shade)+')';
        g.fillRect(x+ox+2,y+2,bw-4,bh-4);
      }
    }
    speckle(g,w,h,1600,['#2e2220','#8a5f4e'],0.35,2);
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
/* building facade: color map + matching lit-window emissive map */
function facade(base,cols,rows,litRatio,warm){
  var lit=[];
  var map=canvasTex(256,512,function(g,w,h){
    g.fillStyle=base;g.fillRect(0,0,w,h);
    speckle(g,w,h,2600,['rgba(0,0,0,1)','rgba(255,255,255,1)'],0.1,3);
    var cw=w/cols,ch=h/rows;
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
      var x=c*cw+cw*0.24,y=r*ch+ch*0.2,ww=cw*0.52,hh=ch*0.58;
      var isLit=rnd()<litRatio;
      lit.push(isLit);
      g.fillStyle=isLit?(warm?'#ffca7a':'#bfe3ff'):'#101623';
      g.fillRect(x,y,ww,hh);
      g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y+hh-3,ww,3);
      g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=2;g.strokeRect(x,y,ww,hh);
    }
    var grad=g.createLinearGradient(0,h*0.7,0,h);      /* street grime at the base */
    grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,.55)');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  });
  var idx=0;
  var emissive=canvasTex(256,512,function(g,w,h){
    g.fillStyle='#000';g.fillRect(0,0,w,h);
    var cw=w/cols,ch=h/rows;
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
      if(lit[idx++]){
        g.fillStyle=warm?'#ffb85e':'#9fd4ff';
        g.fillRect(c*cw+cw*0.24,r*ch+ch*0.2,cw*0.52,ch*0.58);
      }
    }
  });
  return {map:map,emissive:emissive};
}
var glowTex=canvasTex(128,128,function(g){
  var r=g.createRadialGradient(64,64,0,64,64,62);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.35,'rgba(255,255,255,.45)');
  r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r;g.fillRect(0,0,128,128);
});
function glowSprite(color,scale,opacity){
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:color,
    transparent:true,opacity:opacity==null?0.55:opacity,
    blending:THREE.AdditiveBlending,depthWrite:false}));
  s.scale.set(scale,scale,1);s.renderOrder=3;return s;
}

/* ================= shared materials / helpers ================= */
function mat(c,r,m,extra){
  var mm=new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.8:r,metalness:m||0});
  mm.envMapIntensity=0.35;
  if(extra)for(var k in extra)mm[k]=extra[k];
  return mm;
}
var concrete=concreteTex(),brick=brickTex();
var M={
  dark:mat(0x1a1c24,0.9), steel:mat(0x3c414d,0.45,0.75), chrome:mat(0xb9c2d4,0.3,0.7),
  trim:mat(0xf7931a,0.4,0.3,{emissive:new THREE.Color(0x7a3d00),emissiveIntensity:0.7}),
  gold:mat(0xf5a623,0.3,0.6,{emissive:new THREE.Color(0x5c2e00),emissiveIntensity:0.55}),
  white:mat(0xe8e6df,0.6), wood:mat(0x6e4a2f,0.85),
  concrete:mat(0xffffff,0.94,0,{map:concrete}),
  brick:mat(0xffffff,0.92,0,{map:brick}),
  orange:mat(0xe86a10,0.72), skin:mat(0xc98a5e,0.62), pants:mat(0x2c3a5e,0.85),
  shoe:mat(0xe8e6df,0.55), black:mat(0x11131a,0.6), hair:mat(0x17110d,0.85),
  glass:mat(0x16233c,0.16,0.45), tire:mat(0x0c0d10,0.95),
  palmTrunk:mat(0x5d4630,0.95), palmLeaf:mat(0x1e4d2a,0.9,0,{side:THREE.DoubleSide})
};
M.glass.envMapIntensity=1.4;M.gold.envMapIntensity=1.1;M.chrome.envMapIntensity=1.2;
var boxGeo=new THREE.BoxGeometry(1,1,1);
function box(w,h,d,material,x,y,z,parent){
  var m=new THREE.Mesh(boxGeo,material);
  m.scale.set(w,h,d);m.position.set(x,y,z);
  (parent||scene).add(m);return m;
}
function post(x,z,h,r,material){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r||0.14,r||0.14,h,10),material||M.steel);
  m.position.set(x,h/2,z);m.castShadow=true;scene.add(m);return m;
}
var obstacles=[]; /* {x,z,hw,hd} axis-aligned footprints for player + camera */
function addObstacle(x,z,hw,hd,opts){
  var o={x:x,z:z,hw:hw,hd:hd};
  if(opts){o.wall=!!opts.wall;o.h=opts.h||9;}
  obstacles.push(o);
}
/* walkable union: plaza + temple (N) + mining hall (E) + ALT alley (W),
   joined by door corridors; outside every rect = blocked */
var WALKABLE=[
  {x0:-28.6,x1:28.6,z0:-28.6,z1:28.6},          /* main plaza */
  {x0:-12.4,x1:12.4,z0:-51.4,z1:-27.8},         /* BTC worship hall */
  {x0:27.8,x1:36.6,z0:-1.4,z1:5.4},             /* mining corridor */
  {x0:35.4,x1:51.4,z0:-13.4,z1:15.4},           /* mining hall */
  {x0:-36.6,x1:-27.8,z0:14.6,z1:19.4},          /* alley corridor */
  {x0:-51.4,x1:-35.4,z0:2.6,z1:25.4},           /* ALT alley */
  {x0:-4.4,x1:4.4,z0:27.8,z1:40},              /* race corridor */
  {x0:-26,x1:26,z0:36,z1:62}                   /* horse racing track */
];
function isWalkable(x,z){
  for(var i=0;i<WALKABLE.length;i++){var r=WALKABLE[i];
    if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return true;}
  return false;
}
function groundHeightAt(x,z){
  /* grandstand tiers: stand among the crowd, not inside the concrete */
  if(Math.abs(x)<=23&&z>55.7){
    if(z>=59.75)return 3;
    if(z>=57.85)return 2;
    return 1;
  }
  return 0;
}
function zoneOf(x,z){
  if(z<-28&&Math.abs(x)<13)return 'temple';
  if(x>35)return 'mining';
  if(x<-35)return 'alley';
  if(z>35)return 'race';
  return 'plaza';
}

/* neon sign board: dark cabinet, glowing face, emissive edge bars, halo */
function signTexture(lines,opts){
  opts=opts||{};
  /* own canvas so the sign can redraw itself when the language changes;
     a line's t may be a plain string or {kr,us,jp} */
  var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  var g=canvas.getContext('2d');
  function draw(){
    g.setTransform(2,0,0,2,0,0);
    var w=512,h=320;
    g.fillStyle=opts.bg||'#0a0c14';g.fillRect(0,0,w,h);
    speckle(g,w,h,500,['#000','#2a2e3d'],0.3,2);
    g.strokeStyle=opts.border||'#f7931a';g.lineWidth=8;
    g.shadowColor=opts.border||'#f7931a';g.shadowBlur=7;
    g.strokeRect(12,12,w-24,h-24);
    g.textAlign='center';g.textBaseline='middle';
    var n=lines.length;
    lines.forEach(function(ln,i){
      var txt=(typeof ln.t==='string')?ln.t:(ln.t[LANG]||ln.t.kr);
      g.fillStyle=ln.c||'#ffffff';
      g.shadowColor=ln.c||'#ffffff';g.shadowBlur=6;
      var fs=ln.s||44;
      g.font=(ln.b?'900 ':'800 ')+fs+'px '+FONT;
      var tw=g.measureText(txt).width;
      if(tw>w-64){fs=Math.floor(fs*(w-64)/tw);
        g.font=(ln.b?'900 ':'800 ')+fs+'px '+FONT;}
      g.fillText(txt,w/2,h*(i+0.5)/n);
    });
    g.shadowBlur=0;
  }
  draw();
  var tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=MAX_ANISO;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  tex.userData.redraw=function(){draw();tex.needsUpdate=true;};
  return tex;
}
function signBoard(w,h,tex,x,y,z,ry,glowColor){
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
  var face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
  face.position.z=0.1;g.add(face);
  var cabinet=box(w+0.22,h+0.22,0.18,M.dark,0,0,0,g);
  cabinet.castShadow=true;
  var edgeMat=new THREE.MeshBasicMaterial({color:glowColor||0xf7931a});
  box(w+0.3,0.07,0.07,edgeMat,0,h/2+0.13,0.1,g);
  box(w+0.3,0.07,0.07,edgeMat,0,-h/2-0.13,0.1,g);
  if(tex.userData&&tex.userData.redraw)signRegistry.push(tex.userData.redraw);
  scene.add(g);return g;
}

/* ================= live coin price boards (Upbit, 24h) =================
   Every billboard shows just three things, huge: coin name, live price,
   and the day change. No chart. The ticker polls every 2s; when a price
   actually moves, the board flashes (red = up, blue = down, the Korean
   market convention) and shows the tick delta, so the movement is
   impossible to miss. One shared 2048px canvas per coin feeds every
   board showing that coin, so the numbers stay razor sharp. */
var COINS=[
  {sym:'BTC',market:'KRW-BTC',kraken:'XXBTZUSD',bitbank:'btc_jpy',color:'#f7931a',price:null,chgRate:null,
   names:{kr:'비트코인',us:'Bitcoin',jp:'ビットコイン'}},
  {sym:'ETH',market:'KRW-ETH',kraken:'XETHZUSD',bitbank:'eth_jpy',color:'#8a9cff',price:null,chgRate:null,
   names:{kr:'이더리움',us:'Ethereum',jp:'イーサリアム'}},
  {sym:'SOL',market:'KRW-SOL',kraken:'SOLUSD',bitbank:'sol_jpy',color:'#b06bff',price:null,chgRate:null,
   names:{kr:'솔라나',us:'Solana',jp:'ソラナ'}},
  {sym:'XRP',market:'KRW-XRP',kraken:'XRPUSD',bitbank:'xrp_jpy',color:'#25a4e9',price:null,chgRate:null,
   names:{kr:'리플',us:'XRP',jp:'リップル'}},
  {sym:'XLM',market:'KRW-XLM',kraken:'XLMUSD',bitbank:'xlm_jpy',color:'#00c2a8',price:null,chgRate:null,
   names:{kr:'스텔라루멘',us:'Stellar',jp:'ステラルーメン'}}
];
function curCode(){return LANG==='us'?'USD':(LANG==='jp'?'JPY':'KRW');}
function curSym(){return LANG==='us'?'$':(LANG==='jp'?'¥':'₩');}
function srcName(){return LANG==='us'?'USD':(LANG==='jp'?'JPY':'업비트');}
var coinBySym={};
COINS.forEach(function(c){coinBySym[c.sym]=c;});
var priceBoards=[];
var UP_C='#ff5252',DN_C='#5b9dff';
var priceBoardFaces={}; /* sym -> [face materials] for the flash tint */
function rr(g,x,y,w,h,r){
  g.beginPath();
  g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
  g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);
  g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function drawPriceBoard(b){
  var coin=b.coin,g=b.ctx,W=1024,H=576;
  g.setTransform(1,0,0,1,0,0);
  var up=coin.chgRate>0,dn=coin.chgRate<0;
  var dirCol=up?UP_C:(dn?DN_C:'#ffffff');
  var grad=g.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#0a0e1e');grad.addColorStop(1,'#05070f');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  /* soft coin-colour glow behind the price */
  var glow=g.createRadialGradient(W/2,H*0.52,40,W/2,H*0.52,W*0.55);
  glow.addColorStop(0,coin.color+'33');glow.addColorStop(1,coin.color+'00');
  g.fillStyle=glow;g.fillRect(0,0,W,H);
  /* flash panel while a fresh tick is landing */
  var flashAge=coin.flashT0?(Date.now()-coin.flashT0):99999;
  if(flashAge<900&&coin.flashDir){
    g.fillStyle=coin.flashDir>0?'rgba(255,82,82,.16)':'rgba(91,157,255,.16)';
    rr(g,26,138,W-52,292,28);g.fill();
  }
  g.strokeStyle=coin.color;g.lineWidth=10;
  g.shadowColor=coin.color;g.shadowBlur=6;
  g.strokeRect(10,10,W-20,H-20);
  g.shadowBlur=0;
  g.textBaseline='middle';
  /* header: coin disc + symbol + Korean name + LIVE */
  g.fillStyle=coin.color;g.beginPath();g.arc(76,76,46,0,7);g.fill();
  g.fillStyle='#0a0c14';g.font='900 54px Arial,sans-serif';g.textAlign='center';
  g.fillText(coin.sym.charAt(0),76,79);
  g.textAlign='left';g.fillStyle='#ffffff';
  g.font='900 84px Arial,sans-serif';
  g.fillText(coin.sym+'/'+curCode(),142,70);
  var symW=g.measureText(coin.sym+'/'+curCode()).width;
  g.fillStyle='#c3cdef';
  g.font='800 46px '+FONT+'';
  g.fillText(coin.names[LANG],148+symW,76);
  g.textAlign='right';
  g.fillStyle='#3ddc84';g.font='900 40px Arial,sans-serif';
  g.fillText('● LIVE',W-44,70);
  /* the price: as large as the board allows */
  var priceTxt=coin.price==null?L('시세 불러오는 중…','Loading price…','相場を読み込み中…'):curSym()+fmtPrice(coin.price);
  var fs=coin.price==null?84:196;
  g.font='900 '+fs+'px Arial,sans-serif';
  while(g.measureText(priceTxt).width>W-90&&fs>48){fs-=6;g.font='900 '+fs+'px Arial,sans-serif';}
  g.textAlign='center';g.fillStyle=dirCol;
  g.shadowColor=dirCol;g.shadowBlur=10;
  g.fillText(priceTxt,W/2,252);
  g.shadowBlur=0;
  /* tick delta chip: what just moved, while the flash is fresh */
  if(flashAge<2600&&coin.flashDir&&coin.tickDelta){
    var tickTxt=(coin.flashDir>0?'▲ +':'▼ −')+(LANG==='kr'?fmtPrice(Math.abs(coin.tickDelta))+'원':curSym()+fmtPrice(Math.abs(coin.tickDelta)));
    g.font='900 46px '+FONT+'';
    var tw=g.measureText(tickTxt).width+56;
    g.fillStyle=coin.flashDir>0?'rgba(255,82,82,.22)':'rgba(91,157,255,.22)';
    rr(g,W/2-tw/2,348,tw,64,32);g.fill();
    g.fillStyle=coin.flashDir>0?UP_C:DN_C;
    g.fillText(tickTxt,W/2,382);
  }
  /* day change, big pill */
  if(coin.chgRate!=null){
    var chgTxt=fmtChg(coin.chgRate);
    g.font='900 92px Arial,sans-serif';
    var cw=g.measureText(chgTxt).width+130;
    g.fillStyle=up?'rgba(255,82,82,.18)':(dn?'rgba(91,157,255,.18)':'rgba(255,255,255,.12)');
    rr(g,W/2-cw/2,434,cw,88,44);g.fill();
    g.strokeStyle=dirCol;g.lineWidth=4;rr(g,W/2-cw/2,434,cw,88,44);g.stroke();
    g.fillStyle='#a9b8dd';g.textAlign='right';
    g.font='800 36px '+FONT+'';
    g.fillText(L('전일','24h','前日'),W/2-cw/2-18,480);
    g.fillStyle=dirCol;g.textAlign='center';
    g.font='900 92px Arial,sans-serif';
    g.fillText(chgTxt,W/2,482);
  }
  /* footer: proof it is live */
  g.font='800 30px '+FONT+'';
  g.fillStyle='#8fa0c8';g.textAlign='left';
  g.fillText(L('실시간 시세 · 24시간 거래','Live quote · trades 24h','リアルタイム相場 · 24時間取引'),40,H-28);
  g.textAlign='right';g.fillStyle='#aebadd';
  g.fillText(updatedText(),W-40,H-28);
  b.tex.needsUpdate=true;
}
/* flash tint on every board face of a coin whose price just moved:
   material colour only, so it costs no canvas redraws per frame */
function updateBoardFlashes(now){
  var any=false;
  for(var k=0;k<COINS.length;k++)if(COINS[k].flashT0&&now-COINS[k].flashT0<900){any=true;break;}
  if(!any)return;
  COINS.forEach(function(coin){
    var faces=priceBoardFaces[coin.sym];
    if(!faces||!faces.length)return;
    var age=coin.flashT0?(now-coin.flashT0):99999;
    var i=age<900?Math.max(0,1-age/900):0;
    if(i===coin._flashI)return;
    coin._flashI=i;
    var r=1,gg=1,bb=1;
    if(i>0&&coin.flashDir>0){gg=1-0.5*i;bb=1-0.5*i;}       /* red flash: up */
    else if(i>0&&coin.flashDir<0){r=1-0.5*i;gg=1-0.28*i;} /* blue flash: down */
    faces.forEach(function(m){m.color.setRGB(r,gg,bb);});
  });
}
var coinBoardBySym={};
function coinBoard(coin){
  if(coinBoardBySym[coin.sym])return coinBoardBySym[coin.sym];
  var canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=576;
  var tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=MAX_ANISO;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  var board={coin:coin,canvas:canvas,ctx:canvas.getContext('2d'),tex:tex,dirty:false};
  coinBoardBySym[coin.sym]=board;
  priceBoards.push(board);
  drawPriceBoard(board);
  return board;
}
function makePriceBoard(sym,w,h,x,y,z,ry){
  var coin=coinBySym[sym];
  var tex=coinBoard(coin).tex;
  var grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry||0;
  var face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
  face.position.z=0.12;grp.add(face);
  (priceBoardFaces[sym]=priceBoardFaces[sym]||[]).push(face.material);
  var cabinet=box(w+0.26,h+0.26,0.2,M.dark,0,0,0,grp);
  cabinet.castShadow=true;
  var edgeMat=new THREE.MeshBasicMaterial({color:new THREE.Color(coin.color).getHex()});
  box(w+0.34,0.09,0.09,edgeMat,0,h/2+0.16,0.1,grp);
  box(w+0.34,0.09,0.09,edgeMat,0,-h/2-0.16,0.1,grp);
  scene.add(grp);
  return grp;
}
function markBoardsDirty(sym){
  priceBoards.forEach(function(b){if(!sym||b.coin.sym===sym)b.dirty=true;});
}
function processPriceBoards(){
  var n=0;
  for(var i=0;i<priceBoards.length&&n<1;i++){ /* one board redraw per frame, staggered */
    if(priceBoards[i].dirty){drawPriceBoard(priceBoards[i]);priceBoards[i].dirty=false;n++;}
  }
}

/* ================= live price board (Upbit public API) =================
   Started before the world is built, so prices are already arriving
   while the entry screen is up. Polls every 2s; a changed price sets
   the coin's flash state so its boards blink and show the tick delta.
   Failures retry quickly until first data, then the cycle takes over. */
var lastUpdated=null; /* Date of last successful fetch */
function fmtPrice(v){
  if(v==null)return '—';
  var digits=v>=1000?0:(v>=100?1:(v>=1?2:3));
  return v.toLocaleString(LANG==='us'?'en-US':(LANG==='jp'?'ja-JP':'ko-KR'),
    {minimumFractionDigits:0,maximumFractionDigits:digits});
}
function fmtChg(r){
  if(r==null)return '';
  return (r>0?'▲':(r<0?'▼':'–'))+Math.abs(r*100).toFixed(2)+'%';
}
function pad2(n){return (n<10?'0':'')+n;}
function updatedText(){
  if(!lastUpdated)return L('시세 연결 중…','Connecting…','接続中…');
  return srcName()+' '+pad2(lastUpdated.getHours())+':'+pad2(lastUpdated.getMinutes())+':'+pad2(lastUpdated.getSeconds())+
    L(' 갱신',' updated',' 更新');
}
function fetchJson(url,ms){
  var opts={cache:'no-store'};
  var timer=null;
  if(window.AbortController){
    var ctl=new AbortController();
    opts.signal=ctl.signal;
    timer=setTimeout(function(){ctl.abort();},ms||6000);
  }
  return fetch(url,opts).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok)throw new Error('HTTP '+r.status);
    return r.json();
  },function(e){if(timer)clearTimeout(timer);throw e;});
}
var fetchInFlight=false,priceRetries=0,priceGen=0,lastFetchAt=0,lastStale=false;
function applyPrice(c,price,chgRate){
  if(c.price!=null&&price!==c.price){
    c.flashDir=price>c.price?1:-1;
    c.tickDelta=price-c.price;
    c.flashT0=Date.now();
    /* redraw once more after the flash so the tick chip clears */
    setTimeout(function(){markBoardsDirty(c.sym);},2700);
  }
  c.price=price;c.chgRate=chgRate;
}
function resetPricesForLang(){
  priceGen++;fetchInFlight=false;priceRetries=0;lastUpdated=null;lastFetchAt=0;lastStale=false;
  COINS.forEach(function(c){c.price=null;c.chgRate=null;c.flashDir=0;c.tickDelta=0;c.flashT0=0;});
  markBoardsDirty();
  fetchPrices(true);
}
/* All three currencies come from our own Cloudflare Worker (/api/ticker):
   it proxies KRW (Upbit), USD (Upbit USDT markets) and JPY (USD x USD/JPY)
   and keeps a cache/fallback when an upstream API blinks. One small JSON
   every 4 seconds, whichever language is selected. */
function fetchPrices(force){
  if(fetchInFlight||(document.hidden&&!force))return;
  fetchInFlight=true;lastFetchAt=Date.now();
  var gen=priceGen,lang=LANG;
  fetchJson('api/ticker',6000)
    .then(function(j){
      if(!j||!j.ok)throw new Error('ticker');
      var bag=lang==='us'?j.usd:(lang==='jp'?j.jpy:(j.krw||j.items));
      if(!bag)throw new Error('ticker shape');
      COINS.forEach(function(c){
        var d=bag[c.sym]||(lang==='kr'&&j.items?j.items[c.sym]:null);
        if(!d||typeof d.price!=='number')return;
        applyPrice(c,d.price,d.changePct!=null?d.changePct/100:null);
      });
      if(gen!==priceGen)return;
      lastStale=!!j.stale;
      lastUpdated=new Date();priceRetries=0;
      markBoardsDirty(); /* fresh prices (and flash panels) on every board */
      fetchInFlight=false;
    })
    .catch(function(){
      if(gen!==priceGen)return;
      fetchInFlight=false;
      /* no price yet: retry fast instead of waiting for the cycle */
      if(!lastUpdated&&priceRetries<6){priceRetries++;setTimeout(function(){fetchPrices(true);},900);}
    });
}
fetchPrices(true);
setInterval(function(){
  if(Date.now()-lastFetchAt<(LANG==='jp'?4900:3900))return; /* 4s poll (5s JP): boards still feel live, far less redraw */
  fetchPrices(false);
},500);

document.addEventListener('visibilitychange',function(){
  if(!document.hidden)fetchPrices(true);
});


/* ================= NPC outfits: 60% BTC / 20% MSTU / 20% alt =================
   Shirt colour + a big front print, so the crowd reads as a mix of
   Bitcoin holders, MSTU (2x MSTR) fans, and altcoin people at a
   glance. Print textures are cached and shared by every wearer. */
var OUTFITS={
  BTC:{top:0xf7931a,label:'BITCOIN'},
  MSTU:{top:0x141a2e,label:'2X MSTR'},
  ETH:{top:0x627eea,label:'ETHEREUM'},
  SOL:{top:0x7b2ff7,label:'SOLANA'},
  XRP:{top:0x1b6ca8,label:'XRP'},
  XLM:{top:0x0a7a6b,label:'STELLAR'}
};
var outfitTexCache={};
function outfitPrintTex(kind){
  if(outfitTexCache[kind])return outfitTexCache[kind];
  var tex=canvasTex(256,256,function(g){
    g.clearRect(0,0,256,256);
    g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='rgba(0,0,0,.35)';g.shadowOffsetY=3;
    if(kind==='BTC'){
      g.strokeStyle='#ffffff';g.lineWidth=11;
      g.beginPath();g.arc(128,102,74,0,7);g.stroke();
      g.fillStyle='#ffffff';
      g.fillRect(104,20,13,164);g.fillRect(136,20,13,164); /* ₿ strokes */
      g.font='900 128px Arial,sans-serif';
      g.fillText('B',130,108);
    }else if(kind==='MSTU'){
      g.fillStyle='#ffd23c';
      g.font='900 74px Arial,sans-serif';
      g.fillText('MSTU',128,96);
      g.fillStyle='#f7931a';
      g.beginPath();g.moveTo(48,150);g.lineTo(208,150);g.lineTo(208,162);g.lineTo(48,162);
      g.closePath();g.fill();
    }else if(kind==='ETH'){
      g.fillStyle='#ffffff';
      g.beginPath();g.moveTo(128,26);g.lineTo(182,116);g.lineTo(128,146);g.lineTo(74,116);
      g.closePath();g.fill();
      g.globalAlpha=0.75;
      g.beginPath();g.moveTo(128,162);g.lineTo(182,132);g.lineTo(128,196);g.lineTo(74,132);
      g.closePath();g.fill();g.globalAlpha=1;
    }else if(kind==='SOL'){
      var cols=['#00ffa3','#03e1ff','#dc1fff'];
      for(var i=0;i<3;i++){
        g.fillStyle=cols[i];
        var y=52+i*48;
        g.beginPath();
        g.moveTo(76,y);g.lineTo(196,y);g.lineTo(180,y+30);g.lineTo(60,y+30);
        g.closePath();g.fill();
      }
    }else if(kind==='XRP'){
      g.strokeStyle='#ffffff';g.lineWidth=30;g.lineCap='round';
      g.beginPath();g.moveTo(76,44);g.lineTo(180,164);g.stroke();
      g.beginPath();g.moveTo(180,44);g.lineTo(76,164);g.stroke();
    }else{ /* XLM: ring with a slash */
      g.strokeStyle='#ffffff';g.lineWidth=15;
      g.beginPath();g.arc(128,104,68,0,7);g.stroke();
      g.lineWidth=17;
      g.beginPath();g.moveTo(66,146);g.lineTo(190,62);g.stroke();
    }
    g.shadowOffsetY=0;
    g.fillStyle='#ffffff';
    g.font='900 37px Arial,sans-serif';
    g.fillText(OUTFITS[kind].label,128,224);
  },2);
  outfitTexCache[kind]=tex;
  return tex;
}
/* laser eyes without the beam: two glowing red pupils on one quad */
var laserEyeTexCache=null;
function laserEyeTex(){
  if(laserEyeTexCache)return laserEyeTexCache;
  laserEyeTexCache=canvasTex(256,128,function(g){
    g.clearRect(0,0,256,128);
    [70,186].forEach(function(x){
      var r=g.createRadialGradient(x,64,2,x,64,52);
      r.addColorStop(0,'rgba(255,235,235,1)');
      r.addColorStop(0.28,'rgba(255,40,40,1)');
      r.addColorStop(0.62,'rgba(255,0,34,.55)');
      r.addColorStop(1,'rgba(255,0,34,0)');
      g.fillStyle=r;
      g.beginPath();g.arc(x,64,52,0,7);g.fill();
    });
  },2);
  return laserEyeTexCache;
}

/* ================= ground: asphalt streets + concrete plaza ================= */
(function(){
  var asph=asphaltTex();asph.repeat.set(15,15);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(64,64),
    mat(0xffffff,0.96,0,{map:asph}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  var outerTex=asphaltTex();outerTex.repeat.set(40,40);
  var outer=new THREE.Mesh(new THREE.CircleGeometry(150,40),
    mat(0x8a8f9e,1,0,{map:outerTex}));
  outer.rotation.x=-Math.PI/2;outer.position.y=-0.05;scene.add(outer);

  /* concrete plaza slab around the monument */
  var plazaTex=concreteTex();plazaTex.repeat.set(9,9);
  var plaza=new THREE.Mesh(new THREE.CircleGeometry(13.5,44),
    mat(0xbfc3cc,0.92,0,{map:plazaTex}));
  plaza.rotation.x=-Math.PI/2;plaza.position.set(0,0.015,-6);
  plaza.receiveShadow=true;scene.add(plaza);
  var ring=new THREE.Mesh(new THREE.RingGeometry(12.9,13.35,56),
    new THREE.MeshBasicMaterial({color:0xf7931a,transparent:true,opacity:0.8}));
  ring.rotation.x=-Math.PI/2;ring.position.set(0,0.03,-6);scene.add(ring);

  /* painted road markings: worn white/yellow paint */
  var paintW=new THREE.MeshBasicMaterial({color:0xd8d5c8,transparent:true,opacity:0.55,depthWrite:false});
  var paintY=new THREE.MeshBasicMaterial({color:0xd9a83c,transparent:true,opacity:0.65,depthWrite:false});
  function stripe(w,d,x,z,m){
    var s=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m||paintW);
    s.rotation.x=-Math.PI/2;s.position.set(x,0.02,z);s.renderOrder=1;scene.add(s);
  }
  for(var x=-28;x<=28;x+=4){stripe(2.2,0.22,x,24.6,paintY);stripe(2.2,0.22,x,-28.6,paintY);}
  for(var z=-24;z<=24;z+=4){stripe(0.22,2.2,-28.6,z);stripe(0.22,2.2,28.6,z);}
  for(var cx=-4.5;cx<=4.5;cx+=1.5)stripe(0.85,3.6,cx,20.6);   /* crosswalk by spawn */
  stripe(11,0.3,0,18.6);

  /* sidewalks + curbs around the block */
  var walkTex=concreteTex();walkTex.repeat.set(20,1.4);
  var walkMat=mat(0xa9adb8,0.94,0,{map:walkTex});
  [[-19.5,-31.4,27,2.6],[19.5,-31.4,27,2.6],
   [-19.5,31.4,27,2.6],[19.5,31.4,27,2.6],
   [-31.4,-9,2.6,48],[-31.4,26,2.6,14],
   [31.4,-17.5,2.6,31],[31.4,19.5,2.6,27]].forEach(function(s){
    var w=box(s[2],0.22,s[3],walkMat,s[0],0.11,s[1]);w.receiveShadow=true;
  });

  /* puddles: near-mirror discs catching neon + sky */
  var puddleMat=mat(0x1b2c4f,0.12,0.55);
  [[-8,11,3.4,2.1],[9,17,2.6,1.7],[-16,-4,3,1.9],[14,-19,2.4,1.5],[4,3,2,1.3],[-4,-15,2.2,1.4]]
  .forEach(function(p){
    var m=new THREE.Mesh(new THREE.CircleGeometry(1,26),puddleMat);
    m.rotation.x=-Math.PI/2;m.position.set(p[0],0.025,p[1]);
    m.scale.set(p[2],p[3],1);m.renderOrder=1;scene.add(m);
  });
  /* neon light streaks smeared on wet asphalt under the signs */
  function streak(x,z,w,d,color,op){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
      new THREE.MeshBasicMaterial({map:glowTex,color:color,transparent:true,
        opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(x,0.035,z);m.renderOrder=2;scene.add(m);
  }
  streak(-19.5,0,7,20,0xff3d8a,0.13);
  streak(17.5,-13,7,13,0xf7931a,0.16);
  streak(19,16.5,15,6,0x37c8ff,0.13);
  streak(0,-21,16,7,0xf7931a,0.15);
  streak(-21,-20.5,9,6,0x3ddc84,0.12);
})();

/* ================= sky: stars, moon, dusk clouds, distant hills ================= */
(function(){
  var N=150,pos=new Float32Array(N*3);
  for(var i=0;i<N;i++){
    var a=rnd()*Math.PI*2,e=0.35+rnd()*1.15,R=150;
    pos[i*3]=Math.cos(a)*Math.cos(e)*R;pos[i*3+1]=Math.sin(e)*R;pos[i*3+2]=Math.sin(a)*Math.cos(e)*R;
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(geo,new THREE.PointsMaterial({
    size:1.6,map:glowTex,transparent:true,opacity:0.75,depthWrite:false,color:0xdfeaff,fog:false})));
  var moonMesh=new THREE.Mesh(new THREE.CircleGeometry(4.6,32),
    new THREE.MeshBasicMaterial({color:0xf4ecd8,fog:false}));
  moonMesh.position.set(58,72,-118);moonMesh.lookAt(0,4,0);scene.add(moonMesh);
  var moonGlow=glowSprite(0xcfd8ff,12,0.22);
  moonGlow.position.copy(moonMesh.position);scene.add(moonGlow);
  for(var c=0;c<2;c++){ /* thin sunset clouds */
    var cloud=glowSprite(c%2?0xff9a5c:0x6a4a8a,32+rnd()*16,0.09);
    var ca=rnd()*Math.PI*2;
    cloud.position.set(Math.cos(ca)*125,34+rnd()*30,Math.sin(ca)*125);
    cloud.scale.y*=0.22;scene.add(cloud);
  }
  var hillMat=mat(0x241a33,1);
  for(var hI=0;hI<9;hI++){
    var ha=hI/9*Math.PI*2+0.3;
    var hill=new THREE.Mesh(new THREE.ConeGeometry(34+rnd()*22,13+rnd()*11,7),hillMat);
    hill.position.set(Math.cos(ha)*128,0,Math.sin(ha)*128);
    scene.add(hill);
  }
})();

/* ================= city blocks: facades, rooftops, antennas, neon ================= */
var antennaMat=new THREE.MeshBasicMaterial({color:0xff2233});
var flickerSign=null;
(function(){
  var variants=[
    facade('#3d3230',7,13,0.42,true),    /* brick brown */
    facade('#2e3442',8,15,0.38,false),   /* concrete blue-grey */
    facade('#40382c',6,11,0.5,true),     /* sandstone */
    facade('#232a3a',9,17,0.3,false)     /* glass tower */
  ];
  var perVariant=[[],[],[],[]];
  var roofs=[],antennas=[];
  var COUNT=46;
  for(var i=0;i<COUNT;i++){
    var a=i/COUNT*Math.PI*2+(rnd()-0.5)*0.06;
    var R=47+(i%4)*7+rnd()*4;
    var bw=10+rnd()*7,bh=13+rnd()*22,bd=10+rnd()*5;
    var bx=Math.cos(a)*R,bz=Math.sin(a)*R;
    /* keep the expanded zones (temple N / mining E / alley W) clear */
    if(bz<-26&&Math.abs(bx)<24)continue;
    if(bx>27&&bz>-26&&bz<28)continue;
    if(bx<-27&&bz>-8&&bz<38)continue;
    if(bz>26&&Math.abs(bx)<38)continue;
    perVariant[i%4].push({x:bx,y:bh/2-0.3,z:bz,w:bw,h:bh,d:bd,ry:-a+Math.PI/2});
    roofs.push({x:bx,y:bh-0.3,z:bz,w:bw*0.32,h:1.4+rnd(),d:bd*0.32,ry:-a+Math.PI/2});
    if(bh>24)antennas.push({x:bx,y:bh+2.2,z:bz});
  }
  var d=new THREE.Object3D();
  perVariant.forEach(function(list,vi){
    if(!list.length)return;
    var fm=new THREE.MeshStandardMaterial({
      map:variants[vi].map,emissiveMap:variants[vi].emissive,
      emissive:new THREE.Color(0xffffff),emissiveIntensity:0.85,roughness:0.92});
    fm.envMapIntensity=0.15;
    var inst=new THREE.InstancedMesh(boxGeo,fm,list.length);
    list.forEach(function(b,j){
      d.position.set(b.x,b.y,b.z);d.scale.set(b.w,b.h,b.d);
      d.rotation.set(0,b.ry,0);d.updateMatrix();inst.setMatrixAt(j,d.matrix);
    });
    scene.add(inst);
  });
  var roofInst=new THREE.InstancedMesh(boxGeo,mat(0x22242e,0.95),roofs.length);
  roofs.forEach(function(b,j){
    d.position.set(b.x,b.y+b.h/2,b.z);d.scale.set(b.w,b.h,b.d);
    d.rotation.set(0,b.ry,0);d.updateMatrix();roofInst.setMatrixAt(j,d.matrix);
  });
  scene.add(roofInst);
  if(antennas.length){
    var antInst=new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.07,0.12,4.6,5),M.steel,antennas.length);
    var tipInst=new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.32,8,6),antennaMat,antennas.length);
    antennas.forEach(function(b,j){
      d.rotation.set(0,0,0);d.scale.set(1,1,1);
      d.position.set(b.x,b.y,b.z);d.updateMatrix();antInst.setMatrixAt(j,d.matrix);
      d.position.y=b.y+2.4;d.updateMatrix();tipInst.setMatrixAt(j,d.matrix);
    });
    scene.add(antInst);scene.add(tipInst);
  }
  /* neon signs on the skyline, facing the plaza */
  var neons=[
    ['TO THE MOON','#ff3d8a',-0.7,15],['BAR','#37c8ff',0.55,10],['₿ CLUB','#f7931a',2.6,13],
    ['24H','#3ddc84',-2.4,9],['MOTEL','#ff5c39',2.25,12],['RAMEN','#ffd23c',-2.05,10]
  ];
  neons.forEach(function(n,ni){
    var a=n[2],R=43.5;
    var tex=canvasTex(512,160,function(g,w,h){
      g.fillStyle='rgba(6,7,12,.92)';g.fillRect(0,0,w,h);
      g.strokeStyle=n[1];g.lineWidth=6;g.shadowColor=n[1];g.shadowBlur=8;
      g.strokeRect(10,10,w-20,h-20);
      g.fillStyle='#fff';g.shadowColor=n[1];g.shadowBlur=9;
      var nfs=84;g.font='900 '+nfs+'px Arial,sans-serif';
      while(g.measureText(n[0]).width>w-56&&nfs>28){nfs-=6;g.font='900 '+nfs+'px Arial,sans-serif';}
      g.textAlign='center';g.textBaseline='middle';
      g.fillText(n[0],w/2,h/2+4);
    },2);
    var signMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false});
    var sign=new THREE.Mesh(new THREE.PlaneGeometry(9.5,3),signMat);
    sign.position.set(Math.cos(a)*R,n[3],Math.sin(a)*R);
    sign.lookAt(0,n[3],0);scene.add(sign);
    var halo=glowSprite(new THREE.Color(n[1]).getHex(),7,0.1);
    halo.position.copy(sign.position);scene.add(halo);
    if(ni===0)flickerSign=signMat;   /* the TO THE MOON sign buzzes */
  });
})();

/* ================= palm trees (instanced trunks + fronds) ================= */
(function(){
  var spots=[[-26,10],[26,7],[-26,-9],[26,-21],[-13,26.5],[13,26.5],[-26,24],[26,24],[-7,-27.5],[8,12.5]];
  var trunkGeo=new THREE.CylinderGeometry(0.15,0.26,5.6,7);
  trunkGeo.translate(0,2.8,0);
  var trunks=new THREE.InstancedMesh(trunkGeo,M.palmTrunk,spots.length);
  trunks.castShadow=true;
  /* frond: tapered, drooping plane strip */
  var frondGeo=new THREE.PlaneGeometry(0.62,3.4,1,7);
  var fp=frondGeo.attributes.position;
  for(var i=0;i<fp.count;i++){
    var y=fp.getY(i),v=(y+1.7)/3.4;
    fp.setX(i,fp.getX(i)*(1-v*0.82));
    fp.setZ(i,-v*v*1.5);
  }
  frondGeo.translate(0,1.7,0);frondGeo.computeVertexNormals();
  var FRONDS=9;
  var fronds=new THREE.InstancedMesh(frondGeo,M.palmLeaf,spots.length*FRONDS);
  var d=new THREE.Object3D(),top=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();
  spots.forEach(function(p,pi){
    var lean=(rnd()-0.5)*0.22,leanDir=rnd()*Math.PI*2;
    e.set(Math.cos(leanDir)*lean,0,Math.sin(leanDir)*lean);
    q.setFromEuler(e);
    d.position.set(p[0],0,p[1]);d.quaternion.copy(q);d.scale.set(1,1,1);
    d.updateMatrix();trunks.setMatrixAt(pi,d.matrix);
    top.set(0,5.6,0).applyQuaternion(q).add(d.position);
    var nut=new THREE.Mesh(new THREE.SphereGeometry(0.34,8,6),M.palmTrunk);
    nut.position.copy(top);scene.add(nut);
    for(var f=0;f<FRONDS;f++){
      var yaw=f/FRONDS*Math.PI*2+rnd()*0.4;
      var tilt=0.85+rnd()*0.5;
      e.set(tilt,yaw,0,'YXZ');q.setFromEuler(e);
      d.position.copy(top);d.quaternion.copy(q);
      var s=0.9+rnd()*0.35;d.scale.set(s,s,s);
      d.updateMatrix();fronds.setMatrixAt(pi*FRONDS+f,d.matrix);
    }
    addObstacle(p[0],p[1],0.45,0.45);
  });
  scene.add(trunks);scene.add(fronds);
})();

/* ================= street lamps: pole + arm + glowing head + light pool ================= */
(function(){
  var spots=[[-14,14],[14,14],[-14,-20],[14,-2],[-24,18],[24,18],[-24,-18],[6,26]];
  var poleGeo=new THREE.CylinderGeometry(0.09,0.13,4.8,8);poleGeo.translate(0,2.4,0);
  var poles=new THREE.InstancedMesh(poleGeo,M.steel,spots.length);
  poles.castShadow=true;
  var heads=new THREE.InstancedMesh(new THREE.SphereGeometry(0.24,10,8),
    new THREE.MeshBasicMaterial({color:0xffd9a0}),spots.length);
  var d=new THREE.Object3D();
  var poolGeo=new THREE.CircleGeometry(3.1,24);
  var poolMat=new THREE.MeshBasicMaterial({map:glowTex,color:0xffb35c,transparent:true,
    opacity:0.32,blending:THREE.AdditiveBlending,depthWrite:false});
  spots.forEach(function(p,i){
    var toCenter=Math.atan2(-p[0],-p[1]);
    d.position.set(p[0],0,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);
    d.updateMatrix();poles.setMatrixAt(i,d.matrix);
    var hx=p[0]+Math.sin(toCenter)*1.5,hz=p[1]+Math.cos(toCenter)*1.5;
    var arm=box(0.12,0.12,1.6,M.steel,p[0]+Math.sin(toCenter)*0.75,4.78,p[1]+Math.cos(toCenter)*0.75);
    arm.rotation.y=toCenter;
    d.position.set(hx,4.7,hz);d.updateMatrix();heads.setMatrixAt(i,d.matrix);
    var halo=glowSprite(0xffc46b,2.6,0.5);halo.position.set(hx,4.7,hz);scene.add(halo);
    var pool=new THREE.Mesh(poolGeo,poolMat);
    pool.rotation.x=-Math.PI/2;pool.position.set(hx,0.04,hz);pool.renderOrder=2;scene.add(pool);
    addObstacle(p[0],p[1],0.35,0.35);
  });
  scene.add(poles);scene.add(heads);
})();

/* ================= parked cars ================= */
function makeCar(x,z,ry,colorHex){
  var car=new THREE.Group();car.position.set(x,0,z);car.rotation.y=ry;
  var paint=mat(colorHex,0.34,0.35);
  var bodyGeo=(THREE.RoundedBoxGeometry)?
    new THREE.RoundedBoxGeometry(4.5,0.72,1.92,3,0.16):boxGeo;
  var body=new THREE.Mesh(bodyGeo,paint);
  if(!THREE.RoundedBoxGeometry)body.scale.set(4.5,0.72,1.92);
  body.position.y=0.68;body.castShadow=true;car.add(body);
  var cabinGeo=(THREE.RoundedBoxGeometry)?
    new THREE.RoundedBoxGeometry(2.3,0.62,1.74,3,0.2):boxGeo;
  var cabin=new THREE.Mesh(cabinGeo,M.glass);
  if(!THREE.RoundedBoxGeometry)cabin.scale.set(2.3,0.62,1.74);
  cabin.position.set(-0.25,1.32,0);cabin.castShadow=true;car.add(cabin);
  box(2.0,0.1,1.8,paint,-0.25,1.66,0,car);                 /* roof */
  box(0.35,0.34,1.98,M.dark,2.32,0.5,0,car);               /* bumpers */
  box(0.35,0.34,1.98,M.dark,-2.32,0.5,0,car);
  var wheelGeo=new THREE.CylinderGeometry(0.4,0.4,0.3,18);
  var hubGeo=new THREE.CylinderGeometry(0.2,0.2,0.32,12);
  [[1.5,0.92],[1.5,-0.92],[-1.5,0.92],[-1.5,-0.92]].forEach(function(w){
    var wheel=new THREE.Mesh(wheelGeo,M.tire);
    wheel.rotation.x=Math.PI/2;wheel.position.set(w[0],0.4,w[1]);car.add(wheel);
    var hub=new THREE.Mesh(hubGeo,M.chrome);
    hub.rotation.x=Math.PI/2;hub.position.copy(wheel.position);car.add(hub);
  });
  var headMat=new THREE.MeshBasicMaterial({color:0xfff2c4});
  var tailMat=new THREE.MeshBasicMaterial({color:0xff2a2a});
  [0.62,-0.62].forEach(function(zo){
    box(0.1,0.2,0.44,headMat,2.28,0.82,zo,car);
    box(0.1,0.18,0.44,tailMat,-2.28,0.82,zo,car);
  });
  var beam=glowSprite(0xffe9b0,2.6,0.4);beam.position.set(2.6,0.8,0);car.add(beam);
  scene.add(car);
  var alongX=Math.abs(Math.cos(ry))>0.5;
  addObstacle(x,z,alongX?2.55:1.15,alongX?1.15:2.55);
  return car;
}
makeCar(-16.5,25.8,0,0x1f6f78);          /* teal sedan, south curb */
makeCar(16.5,25.8,Math.PI,0x6e1423);     /* maroon coupe facing the other way */
makeCar(25.8,-9,Math.PI/2,0x2b3a67);    /* navy car, east curb */
/* traffic cones near the crosswalk */
[[-6,18.2],[6,18.2],[-6,23],[6,23]].forEach(function(p){
  var cone=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.75,12),mat(0xe85d10,0.7));
  cone.position.set(p[0],0.38,p[1]);cone.castShadow=true;scene.add(cone);
  var band=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.23,0.18,12),M.white);
  band.position.set(p[0],0.42,p[1]);scene.add(band);
});

/* ================= central monument: giant spinning ₿ coin ================= */
var coinGroup=new THREE.Group();coinGroup.position.set(0,0,-6);scene.add(coinGroup);
(function(){
  var base=new THREE.Mesh(new THREE.CylinderGeometry(3.4,4.1,0.9,28),M.concrete);
  base.position.y=0.45;base.castShadow=true;base.receiveShadow=true;coinGroup.add(base);
  var step=new THREE.Mesh(new THREE.CylinderGeometry(2.5,3.1,0.7,28),M.brick);
  step.position.y=1.2;step.castShadow=true;coinGroup.add(step);
  var collar=new THREE.Mesh(new THREE.TorusGeometry(2.62,0.09,8,40),M.trim);
  collar.rotation.x=Math.PI/2;collar.position.y=1.58;coinGroup.add(collar);
  addObstacle(0,-6,3.7,3.7);
})();
var bigCoin=new THREE.Group();bigCoin.position.set(0,5.4,-6);scene.add(bigCoin);
(function(){
  var faceTex=canvasTex(512,512,function(g){
    var grad=g.createRadialGradient(200,190,40,256,256,260);
    grad.addColorStop(0,'#ffc46b');grad.addColorStop(0.6,'#f7931a');grad.addColorStop(1,'#c96a00');
    g.fillStyle=grad;g.beginPath();g.arc(256,256,250,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=13;
    g.beginPath();g.arc(256,256,210,0,7);g.stroke();
    g.fillStyle='#ffffff';g.font='900 330px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='rgba(120,55,0,.8)';g.shadowBlur=10;g.shadowOffsetY=6;
    g.fillText('₿',256,272);
  },2);
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,0.42,44),M.gold);
  disc.rotation.x=Math.PI/2;disc.castShadow=true;bigCoin.add(disc);
  var faceMat=new THREE.MeshBasicMaterial({map:faceTex,transparent:true});
  [0.22,-0.22].forEach(function(z){
    var f=new THREE.Mesh(new THREE.CircleGeometry(2.58,44),faceMat);
    f.position.z=z;if(z<0)f.rotation.y=Math.PI;bigCoin.add(f);
  });
  var halo=glowSprite(0xf7931a,6,0.16);bigCoin.add(halo);
})();

/* ================= genesis arch (north) ================= */
(function(){
  [-7.5,7.5].forEach(function(x){
    var pillar=box(1.15,8.5,1.15,M.brick,x,4.25,-25);pillar.castShadow=true;
    box(1.55,0.7,1.55,M.concrete,x,8.8,-25);
    var lampHalo=glowSprite(0xffc46b,2.6,0.55);lampHalo.position.set(x,8.1,-24.2);scene.add(lampHalo);
    addObstacle(x,-25,0.85,0.85);
  });
  signBoard(15,4.4,signTexture([
    {t:'BITCOIN',s:104,b:1,c:'#f7931a'},
    {t:'GENESIS · 2009.01.03',s:52,b:1}
  ]),0,9.6,-25,0,0xf7931a);
  signBoard(11,2.2,signTexture([
    {t:{kr:'21,000,000개 한도 · 2009.01.03 첫 블록',us:'21,000,000 cap · first block 2009.01.03',jp:'21,000,000個上限 · 2009.01.03 最初のブロック'},s:40,b:1}
  ],{bg:'#10131f',border:'#37c8ff'}),0,6.4,-24.6,0,0x37c8ff);
})();

/* ================= west row: big live coin chart boards =================
   (replaces the old stock/ETF signs — coins trade 24h on the exchange,
   so these never freeze on a market holiday) */
['ETH','SOL','XRP','XLM'].forEach(function(sym,i){
  var z=-16+i*8.4,x=-21;
  post(x,z-3.1,5.6,0.17);post(x,z+3.1,5.6,0.17);
  makePriceBoard(sym,7.9,4.5,x,5.4,z,Math.PI/2);
  addObstacle(x,z,0.8,3.8);
});
signBoard(9,1.7,signTexture([{t:{kr:'알트 4종 · 실시간 가격',us:'4 alts · live prices',jp:'アルト4種 · リアルタイム価格'},s:52,b:1,c:'#ff3d8a'}],
  {bg:'#10131f',border:'#ff3d8a'}),-21,8.9,-3.4,Math.PI/2,0xff3d8a);

/* ================= podium (east): 1 BTC · 2 ETH · 3 SOL + big BTC chart ================= */
(function(){
  var px=18,pz=-13;
  var tiers=[[1,'BTC',3.4,0],[2,'ETH',2.3,3.4],[3,'SOL',1.5,-3.4]];
  tiers.forEach(function(t){
    var block=box(3.2,t[2],3.2,t[0]===1?M.brick:M.concrete,px,t[2]/2,pz+t[3]);
    block.castShadow=true;block.receiveShadow=true;
    box(3.4,0.22,3.4,t[0]===1?M.trim:M.steel,px,t[2]+0.1,pz+t[3]);
    signBoard(2.9,1.7,signTexture([
      {t:{kr:t[0]+'위',us:'#'+t[0],jp:t[0]+'位'},s:74,b:1,c:t[0]===1?'#f7931a':'#ffffff'},{t:t[1],s:66,b:1}
    ]),px,t[2]+1.35,pz+t[3],-Math.PI/2,0xf7931a);
    post(px,pz+t[3],t[2]+0.6,0.11);
    addObstacle(px,pz+t[3],1.85,1.85);
  });
  post(px,pz-3.8,6.4,0.17);post(px,pz+3.8,6.4,0.17);
  makePriceBoard('BTC',9.6,5.4,px,8.7,pz,-Math.PI/2);
})();

/* ================= ALT zone (south-east): live chart boards ================= */
(function(){
  ['ETH','SOL','XRP','XLM'].forEach(function(sym,i){
    var x=11.5+i*5,z=19;
    var c=new THREE.Color(coinBySym[sym].color);
    var pillarMat=mat(0x23262f,0.5,0.4);
    var pillar=box(1.5,3.6,1.5,pillarMat,x,1.8,z);pillar.castShadow=true;
    box(0.16,3.6,0.16,new THREE.MeshBasicMaterial({color:c.getHex()}),x-0.72,1.8,z-0.72);
    box(1.8,0.35,1.8,M.concrete,x,3.78,z);
    makePriceBoard(sym,4.7,2.7,x,5.5,z,Math.PI);
    addObstacle(x,z,1.6,1.0);
  });
  signBoard(11,1.7,signTexture([{t:'ETH · SOL · XRP · XLM',s:54,b:1,c:'#37c8ff'}],
    {bg:'#10131f',border:'#37c8ff'}),19,8.5,19,Math.PI,0x37c8ff);
})();

/* ================= north mega boards: BTC (NW) + ETH (NE) ================= */
(function(){
  post(-25.6,-24,5.8,0.2);post(-16.4,-24,5.8,0.2);
  makePriceBoard('BTC',11.8,6.3,-21,7.2,-24,0);
  addObstacle(-21,-24,5.7,0.9);
  post(16.4,-24,5.8,0.2);post(25.6,-24,5.8,0.2);
  makePriceBoard('ETH',11.8,6.3,21,7.2,-24,0);
  addObstacle(21,-24,5.7,0.9);
})();


/* ================= BTC holders TOP 15 board (east plaza) =================
   Countries + companies combined, ranked by BTC held. Figures are
   baked in (no live fetch: lag 0%), from bitcointreasuries.net and
   public government-holding estimates (~ = estimate). No fake
   sponsor names — real holders only. */
var TREASURY=[
  {name:{kr:'Strategy',us:'Strategy',jp:'Strategy'},tag:'MSTR',btc:853500,gov:false},
  {name:{kr:'미국 정부',us:'U.S. Government',jp:'アメリカ政府'},tag:'',btc:328372,gov:true,approx:true},
  {name:{kr:'중국 정부',us:'China',jp:'中国政府'},tag:'',btc:190000,gov:true,approx:true},
  {name:{kr:'영국 정부',us:'United Kingdom',jp:'イギリス政府'},tag:'',btc:61245,gov:true},
  {name:{kr:'우크라이나 정부',us:'Ukraine',jp:'ウクライナ政府'},tag:'',btc:46351,gov:true},
  {name:{kr:'Strive',us:'Strive',jp:'Strive'},tag:'ASST',btc:44310,gov:false},
  {name:{kr:'Twenty One Capital',us:'Twenty One Capital',jp:'Twenty One Capital'},tag:'XXI',btc:44035,gov:false},
  {name:{kr:'Metaplanet',us:'Metaplanet',jp:'メタプラネット'},tag:'MPJPY',btc:44000,gov:false},
  {name:{kr:'Bullish',us:'Bullish',jp:'Bullish'},tag:'BLSH',btc:22000,gov:false},
  {name:{kr:'MARA Holdings',us:'MARA Holdings',jp:'MARA Holdings'},tag:'MARA',btc:20415,gov:false},
  {name:{kr:'SpaceX',us:'SpaceX',jp:'SpaceX'},tag:'SPCX',btc:18712,gov:false},
  {name:{kr:'Coinbase',us:'Coinbase',jp:'Coinbase'},tag:'COIN',btc:18000,gov:false},
  {name:{kr:'Trump Media',us:'Trump Media',jp:'Trump Media'},tag:'DJT',btc:15649,gov:false},
  {name:{kr:'Tesla',us:'Tesla',jp:'Tesla'},tag:'TSLA',btc:11509,gov:false},
  {name:{kr:'Block',us:'Block',jp:'Block'},tag:'XYZ',btc:9237,gov:false}
];
var treasuryCtx=null,treasuryTex=null;
function drawTreasuryBoard(){
  if(!treasuryCtx)return;
  var g=treasuryCtx,W=1024,H=640;
  g.setTransform(1,0,0,1,0,0);
  var grad=g.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#0d1020');grad.addColorStop(1,'#05070f');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  g.strokeStyle='#ffd23c';g.lineWidth=8;g.shadowColor='#ffd23c';g.shadowBlur=6;
  g.strokeRect(8,8,W-16,H-16);g.shadowBlur=0;
  g.textBaseline='middle';
  g.textAlign='left';g.fillStyle='#ffd23c';
  g.font='900 52px '+FONT;
  g.fillText(L('₿ 보유 순위 TOP 15','₿ Top 15 BTC Holders','₿ BTC保有ランキング TOP15'),36,50);
  g.textAlign='right';g.fillStyle='#a9b8dd';g.font='800 27px '+FONT;
  g.fillText(L('국가+기업 합산','Countries + companies','国+企業合算'),W-36,50);
  var maxLog=Math.log10(TREASURY[0].btc);
  TREASURY.forEach(function(r,i){
    var y=104+i*33;
    /* log-scale bar so #1 does not erase everyone else */
    var bw=Math.max(26,(Math.log10(r.btc)/maxLog)*(W-72));
    g.fillStyle=r.gov?'rgba(55,200,255,.13)':'rgba(247,147,26,.14)';
    rr(g,36,y-14,bw,28,8);g.fill();
    g.textAlign='left';g.fillStyle=i<3?'#ffd23c':'#8fa0c8';
    g.font='900 27px Arial,sans-serif';
    g.fillText(String(i+1),44,y+1);
    g.fillStyle='#ffffff';g.font='800 27px '+FONT;
    var nm=r.name[LANG]+(r.tag?' ('+r.tag+')':'');
    g.fillText(nm,96,y+1);
    var nmW=g.measureText(nm).width;
    /* country / company tag pill */
    var tagTxt=r.gov?L('정부','GOV','政府'):L('기업','CORP','企業');
    g.font='900 19px '+FONT;
    var tw=g.measureText(tagTxt).width+22;
    g.fillStyle=r.gov?'rgba(55,200,255,.25)':'rgba(247,147,26,.28)';
    rr(g,108+nmW,y-12,tw,24,12);g.fill();
    g.fillStyle=r.gov?'#7ee2ff':'#ffb04d';g.textAlign='center';
    g.fillText(tagTxt,108+nmW+tw/2,y+1);
    g.textAlign='right';g.fillStyle='#ffe9a8';g.font='900 28px Arial,sans-serif';
    g.fillText((r.approx?'~':'')+r.btc.toLocaleString('en-US')+' BTC',W-36,y+1);
  });
  g.textAlign='left';g.fillStyle='#8fa0c8';g.font='800 23px '+FONT;
  g.fillText(L('출처 bitcointreasuries.net 등 추정치 · 하루 1회 갱신',
               'Source: bitcointreasuries.net etc. estimates · updated once a day',
               '出典 bitcointreasuries.net等の推計 · 1日1回更新'),36,H-28);
  treasuryTex.needsUpdate=true;
}
(function(){
  var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  treasuryCtx=canvas.getContext('2d');
  treasuryTex=new THREE.CanvasTexture(canvas);
  treasuryTex.colorSpace=THREE.SRGBColorSpace;treasuryTex.anisotropy=MAX_ANISO;
  treasuryTex.minFilter=THREE.LinearMipmapLinearFilter;treasuryTex.magFilter=THREE.LinearFilter;
  post(25,6.6,4.4,0.18);post(25,15.4,4.4,0.18);
  var grp=new THREE.Group();grp.position.set(25,6.1,11);grp.rotation.y=-Math.PI/2;scene.add(grp);
  var face=new THREE.Mesh(new THREE.PlaneGeometry(10.6,6.6),
    new THREE.MeshBasicMaterial({map:treasuryTex,toneMapped:false}));
  face.position.z=0.12;grp.add(face);
  box(10.85,6.85,0.2,M.dark,0,0,0,grp).castShadow=true;
  box(10.95,0.1,0.1,new THREE.MeshBasicMaterial({color:0xffd23c}),0,3.48,0.1,grp);
  box(10.95,0.1,0.1,new THREE.MeshBasicMaterial({color:0xffd23c}),0,-3.48,0.1,grp);
  addObstacle(25,11,0.8,5.5);
  drawTreasuryBoard();
})();

/* 하루 한 번 갱신되는 서버 캐시(/api/top15)로 보드 숫자를 맞춥니다. 실패하면 위 기본값 유지. */
function applyTreasury(j){
  if(!j||!j.ok||!j.items||!j.items.length)return;
  var map={};
  TREASURY.forEach(function(r){map[r.name.us]=r;});
  var ordered=[];
  j.items.forEach(function(it){
    var r=map[it.name||it.nameUs];if(!r)return;
    if(typeof it.btc==='number')r.btc=it.btc;
    if(it.approx!=null)r.approx=!!it.approx;
    ordered.push(r);
  });
  if(ordered.length===TREASURY.length){TREASURY.length=0;ordered.forEach(function(r){TREASURY.push(r);});}
  drawTreasuryBoard();
}
function refreshTreasury(){
  fetchJson('api/top15',6000).then(applyTreasury).catch(function(){});
}
refreshTreasury();
setInterval(function(){if(!document.hidden)refreshTreasury();},3600000);

/* benches: wood slats on steel legs */
[[-11,6],[11,6],[-11,-18],[11,14],[-14,16]].forEach(function(p){
  for(var s=0;s<3;s++)box(2.6,0.09,0.24,M.wood,p[0],0.62,p[1]-0.3+s*0.3);
  for(var b=0;b<2;b++)box(2.6,0.2,0.08,M.wood,p[0],0.95+b*0.34,p[1]-0.46);
  box(0.14,0.6,0.8,M.steel,p[0]-1.1,0.3,p[1]);box(0.14,0.6,0.8,M.steel,p[0]+1.1,0.3,p[1]);
  addObstacle(p[0],p[1],1.5,0.7);
});
/* perimeter bollards with reflective caps */
(function(){
  var spots=[];
  for(var s=-28;s<=28;s+=7){spots.push([s,-29.6]);spots.push([s,29.6]);spots.push([-29.6,s]);spots.push([29.6,s]);}
  var inst=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13,0.16,0.85,9),M.steel,spots.length);
  var caps=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14,0.14,0.14,9),
    new THREE.MeshBasicMaterial({color:0xffc46b}),spots.length);
  var d=new THREE.Object3D();
  spots=spots.filter(function(p){
    if(Math.abs(p[1]+29.6)<0.1&&Math.abs(p[0])<5)return false;   /* temple door */
    if(Math.abs(p[0]-29.6)<0.1&&p[1]>-3&&p[1]<7)return false;    /* mining door */
    if(Math.abs(p[0]+29.6)<0.1&&p[1]>13&&p[1]<21)return false;   /* alley door */
    if(Math.abs(p[1]-29.6)<0.1&&Math.abs(p[0])<5)return false;   /* race door */
    return true;
  });
  /* rebuild instanced meshes at the filtered count */
  inst.count=spots.length;caps.count=spots.length;
  spots.forEach(function(p,i){
    d.rotation.set(0,0,0);d.scale.set(1,1,1);
    d.position.set(p[0],0.43,p[1]);d.updateMatrix();inst.setMatrixAt(i,d.matrix);
    d.position.y=0.8;d.updateMatrix();caps.setMatrixAt(i,d.matrix);
  });
  scene.add(inst);scene.add(caps);
})();

/* ================= expanded zones: temple / mining / alley / racetrack =================
   Open-air halls (high walls, no full roof) so the third-person camera
   never ends up staring at a rooftop. Walls are ray-clamped for camera. */
var templeCoin=null,templeFlameMat=null,miningFans=[],miningLedMat=null;
function floorPlane(w,d,material,x,z,y){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);
  m.rotation.x=-Math.PI/2;m.position.set(x,y||0.02,z);
  m.receiveShadow=true;scene.add(m);return m;
}
function wallSeg(x,z,w,d,h,material){
  var m=box(w,h,d,material,x,h/2,z);m.receiveShadow=true;
  addObstacle(x,z,w/2,d/2,{wall:true,h:h});return m;
}
var templeWallMat=mat(0x6b5a52,0.95,0,{map:brick});
var miningWallMat=mat(0x7d8595,0.94,0,{map:concrete});
var alleyWallMat=mat(0x8a6a5e,0.95,0,{map:brick});

/* ---------- north: BTC worship hall (숭배방) ---------- */
(function(){
  floorPlane(27,25,mat(0x1c1826,0.9),0,-40,0.02);
  floorPlane(4.4,19,mat(0x5e1220,0.95),0,-38.5,0.035);            /* red carpet */
  var goldRing=new THREE.Mesh(new THREE.RingGeometry(4.6,4.95,44),
    new THREE.MeshBasicMaterial({color:0xd9a83c,transparent:true,opacity:0.75}));
  goldRing.rotation.x=-Math.PI/2;goldRing.position.set(0,0.04,-44);scene.add(goldRing);
  wallSeg(0,-52,27,1,9.5,templeWallMat);
  wallSeg(-13,-40,1,25,9.5,templeWallMat);
  wallSeg(13,-40,1,25,9.5,templeWallMat);
  wallSeg(-8.5,-28.5,9,1,9.5,templeWallMat);                      /* front, door gap */
  wallSeg(8.5,-28.5,9,1,9.5,templeWallMat);
  /* perimeter beams (no roof: camera stays useful) */
  box(27,0.5,1.2,M.wood,0,9.7,-52);box(1.2,0.5,25,M.wood,-13,9.7,-40);
  box(1.2,0.5,25,M.wood,13,9.7,-40);
  /* altar steps + platform */
  box(11,0.5,5,M.concrete,0,0.25,-47.5);
  box(9,0.5,3.6,M.brick,0,0.75,-47.8);
  box(6.4,0.9,2.2,mat(0x2a2138,0.7,0.2),0,1.45,-48);
  box(6.6,0.16,2.4,M.trim,0,1.98,-48);
  addObstacle(0,-47.8,5.2,2.4);
  /* giant floating golden coin over the altar */
  templeCoin=new THREE.Group();templeCoin.position.set(0,5.6,-48);scene.add(templeCoin);
  var faceTex=canvasTex(512,512,function(g){
    var grad=g.createRadialGradient(200,190,40,256,256,260);
    grad.addColorStop(0,'#ffe08a');grad.addColorStop(0.6,'#f5a623');grad.addColorStop(1,'#b96a00');
    g.fillStyle=grad;g.beginPath();g.arc(256,256,250,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=13;
    g.beginPath();g.arc(256,256,208,0,7);g.stroke();
    g.fillStyle='#ffffff';g.font='900 330px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='rgba(120,55,0,.85)';g.shadowBlur=10;g.shadowOffsetY=6;
    g.fillText('₿',256,272);
  },2);
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.1,0.45,48),M.gold);
  disc.rotation.x=Math.PI/2;disc.castShadow=true;templeCoin.add(disc);
  var faceMat=new THREE.MeshBasicMaterial({map:faceTex,transparent:true});
  [0.24,-0.24].forEach(function(z){
    var f=new THREE.Mesh(new THREE.CircleGeometry(3.08,48),faceMat);
    f.position.z=z;if(z<0)f.rotation.y=Math.PI;templeCoin.add(f);
  });
  templeCoin.add(glowSprite(0xffc46b,8,0.22));
  /* pillars of light flanking the altar */
  var beamMat=new THREE.MeshBasicMaterial({color:0xffc46b,transparent:true,opacity:0.15,
    blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  [-4.8,4.8].forEach(function(x){
    var beam=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.85,9.4,14,1,true),beamMat);
    beam.position.set(x,4.7,-48);beam.renderOrder=3;scene.add(beam);
    var plinth=box(1.1,1.1,1.1,M.brick,x,0.55,-48);plinth.castShadow=true;
    addObstacle(x,-48,0.75,0.75);
  });
  var centerBeam=new THREE.Mesh(new THREE.ConeGeometry(2.6,7.5,20,1,true),beamMat);
  centerBeam.position.set(0,6.4,-48);centerBeam.renderOrder=3;scene.add(centerBeam);
  /* HODL proclamation + side banners */
  signBoard(13,3.4,signTexture([
    {t:'HODL',s:120,b:1,c:'#ffd23c'},{t:{kr:'21,000,000 · 영원히',us:'21,000,000 · forever',jp:'21,000,000 · 永遠に'},s:48,b:1}
  ],{bg:'#120e1c',border:'#ffd23c'}),0,8.2,-51.3,0,0xffd23c);
  [-9.5,9.5].forEach(function(x){
    signBoard(2.3,6.4,signTexture([
      {t:'₿',s:96,b:1,c:'#f7931a'},{t:'H',s:72,b:1},{t:'O',s:72,b:1},
      {t:'D',s:72,b:1},{t:'L',s:72,b:1}
    ],{bg:'#1a0f14',border:'#f7931a'}),x,4.6,-51.3,0,0xf7931a);
  });
  /* candle rows (instanced bodies + flames) */
  var candleSpots=[];
  for(var cz=-34;cz>=-44;cz-=2){candleSpots.push([-3.4,cz]);candleSpots.push([3.4,cz]);}
  for(var cx=-4.8;cx<=4.8;cx+=1.6)candleSpots.push([cx,-44.6]);
  var candleInst=new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09,0.11,0.55,8),mat(0xf2e8d5,0.6),candleSpots.length);
  templeFlameMat=new THREE.MeshBasicMaterial({color:0xffb84d});
  var flameInst=new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.09,8,6),templeFlameMat,candleSpots.length);
  var dummy=new THREE.Object3D();
  candleSpots.forEach(function(p,i){
    dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.position.set(p[0],0.28,p[1]);dummy.updateMatrix();
    candleInst.setMatrixAt(i,dummy.matrix);
    dummy.position.y=0.66;dummy.scale.set(0.75,1.5,0.75);dummy.updateMatrix();
    flameInst.setMatrixAt(i,dummy.matrix);
  });
  scene.add(candleInst);scene.add(flameInst);
  [[-3.4,-39],[3.4,-39],[0,-44.6]].forEach(function(p){
    var halo=glowSprite(0xffb84d,3.4,0.4);halo.position.set(p[0],0.9,p[1]);scene.add(halo);
  });
  /* pews facing the altar */
  [-6.5,6.5].forEach(function(x){
    [-36,-39.5,-43].forEach(function(z){
      box(5.4,0.18,0.9,M.wood,x,0.62,z);
      box(5.4,0.7,0.14,M.wood,x,1.0,z+0.48);
      box(0.16,0.6,0.8,M.steel,x-2.4,0.3,z);box(0.16,0.6,0.8,M.steel,x+2.4,0.3,z);
      addObstacle(x,z,2.8,0.65);
    });
  });
  signBoard(8,1.8,signTexture([{t:{kr:'₿ 숭배방',us:'₿ Worship Hall',jp:'₿ 崇拝ルーム'},s:64,b:1,c:'#ffd23c'}],
    {bg:'#120e1c',border:'#ffd23c'}),0,8.6,-27.8,0,0xffd23c);
})();


/* ---------- mining hashrate board: fake numbers, pretty UI ----------
   A random-walking TH/s readout with sparkline + rack bars. Redraws
   4x/sec only while the player is near the mining hall (lag 0%). */
var hashCtx=null,hashTex=null,hashVal=847.32,hashPrev=847.32,hashHist=[],hashTimer=0;
for(var hi=0;hi<42;hi++)hashHist.push(820+Math.random()*60);
function drawHashBoard(){
  if(!hashCtx)return;
  var g=hashCtx,W=1024,H=228;
  g.setTransform(1,0,0,1,0,0);
  var grad=g.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,'#071423');grad.addColorStop(1,'#040a14');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  g.strokeStyle='#37c8ff';g.lineWidth=6;g.shadowColor='#37c8ff';g.shadowBlur=6;
  g.strokeRect(6,6,W-12,H-12);g.shadowBlur=0;
  g.textBaseline='middle';g.textAlign='left';
  g.fillStyle='#37c8ff';g.font='900 40px '+FONT;
  g.fillText(L('채굴장 해시레이트','Mining Hashrate','マイニング ハッシュレート'),34,42);
  g.fillStyle='#3ddc84';g.font='900 26px Arial,sans-serif';
  g.fillText('● '+(L('가동 중','RUNNING','稼働中')),34,86);
  g.fillStyle='#8fa0c8';g.font='800 24px '+FONT;
  g.fillText(L('워커 128대 · 24시간 가동','128 workers · 24h online','ワーカー128台 · 24時間稼働'),34,124);
  /* big fake number, jittering around its random walk */
  var up=hashVal>=hashPrev;
  g.textAlign='right';
  g.fillStyle=up?'#7ee2ff':'#5b9dff';
  g.shadowColor='#37c8ff';g.shadowBlur=12;
  g.font='900 96px Arial,sans-serif';
  g.fillText(hashVal.toFixed(2),W-170,78);
  g.shadowBlur=0;
  g.fillStyle='#c3cdef';g.font='900 40px Arial,sans-serif';
  g.fillText('TH/s',W-34,92);
  g.fillStyle=up?'#3ddc84':'#ff9d9d';g.font='900 30px Arial,sans-serif';
  g.fillText((up?'▲ +':'▼ −')+Math.abs(hashVal-hashPrev).toFixed(2),W-34,140);
  /* sparkline of the walk */
  var sx=34,sy=158,sw=560,sh=46;
  g.strokeStyle='rgba(55,200,255,.25)';g.lineWidth=2;
  g.beginPath();g.moveTo(sx,sy+sh);g.lineTo(sx+sw,sy+sh);g.stroke();
  g.strokeStyle='#37c8ff';g.lineWidth=3.5;g.beginPath();
  var hMin=Math.min.apply(null,hashHist),hMax=Math.max.apply(null,hashHist);
  if(hMax-hMin<12){var mid=(hMax+hMin)/2;hMin=mid-6;hMax=mid+6;}
  hashHist.forEach(function(v,i){
    var x=sx+sw*i/(hashHist.length-1);
    var y=sy+sh-Math.max(0,Math.min(1,(v-hMin)/(hMax-hMin)))*sh;
    if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
  });
  g.stroke();
  /* rack load bars */
  for(var b=0;b<8;b++){
    var load=0.55+0.4*Math.abs(Math.sin(hashVal*0.05+b*1.7));
    var bx=640+b*44;
    g.fillStyle='rgba(255,255,255,.12)';rr(g,bx,158,30,46,6);g.fill();
    g.fillStyle=load>0.85?'#ffd23c':'#3ddc84';
    rr(g,bx,158+46*(1-load),30,46*load,6);g.fill();
  }
  g.textAlign='right';g.fillStyle='#8fa0c8';g.font='800 22px '+FONT;
  var temp=(63+Math.sin(hashVal)*2.5).toFixed(1);
  g.fillText(L('온도 ','Temp ','温度 ')+temp+'°C · '+(3.3+Math.sin(hashVal*0.7)*0.25).toFixed(2)+' MW',W-34,214);
  hashTex.needsUpdate=true;
}
function updateHashBoard(dt){
  hashTimer-=dt;
  if(hashTimer>0)return;
  hashTimer=0.5;
  hashPrev=hashVal;
  hashVal+=0.16+(Math.random()-0.40)*0.55;   /* 꾸준히 우상향하는 가짜 해시레이트 */
  if(hashVal<hashPrev+0.01)hashVal=hashPrev+0.01;
  hashHist.push(hashVal);hashHist.shift();
  if(P.pos.x>24)drawHashBoard(); /* only pay the redraw when it can be seen */
}

/* ---------- east: mining hall (채굴장) ---------- */
(function(){
  floorPlane(10,9,mat(0x2c2e36,0.96),32,2,0.02);                  /* corridor */
  var mineFloor=concreteTex();mineFloor.repeat.set(6,10);
  floorPlane(17,31,mat(0x9aa2b2,0.94,0,{map:mineFloor}),44,1,0.02);
  floorPlane(15,0.35,new THREE.MeshBasicMaterial({color:0xd9a83c,transparent:true,opacity:0.6}),44,2,0.04);
  wallSeg(52,1,1,31,7.5,miningWallMat);
  wallSeg(44,-14,17,1,7.5,miningWallMat);
  wallSeg(44,16,17,1,7.5,miningWallMat);
  wallSeg(36,-8,1,12,7.5,miningWallMat);                          /* west, door gap */
  wallSeg(36,11,1,10,7.5,miningWallMat);
  var rackTex=canvasTex(256,256,function(g,w,h){
    g.fillStyle='#14161d';g.fillRect(0,0,w,h);
    for(var r=0;r<6;r++){
      g.fillStyle='#232733';g.fillRect(14,14+r*40,w-28,32);
      g.fillStyle='#0c0e13';g.fillRect(24,22+r*40,120,16);
      for(var dI=0;dI<5;dI++){
        g.fillStyle=['#3ddc84','#3ddc84','#ffd23c','#ff5252','#37c8ff'][(r+dI)%5];
        g.beginPath();g.arc(168+dI*16,30+r*40,4.5,0,7);g.fill();
      }
    }
  });
  miningLedMat=new THREE.MeshBasicMaterial({color:0x3ddc84});
  function rack(x,z,ry){
    var grp=new THREE.Group();grp.position.set(x,0,z);grp.rotation.y=ry;scene.add(grp);
    box(3.4,2.7,1.0,M.dark,0,1.35,0,grp);
    var front=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.5),
      new THREE.MeshBasicMaterial({map:rackTex}));
    front.position.set(0,1.35,0.52);grp.add(front);
    box(3.4,0.1,0.06,miningLedMat,0,2.78,0.52,grp);
    var alongX=Math.abs(Math.cos(ry))>0.5;
    addObstacle(x,z,alongX?1.85:0.7,alongX?0.7:1.85);
  }
  [40,44.5,49].forEach(function(x){rack(x,-12.7,0);rack(x,14.7,Math.PI);});
  rack(43,-4.5,-Math.PI/2);rack(45.2,-4.5,Math.PI/2);
  rack(43,8.5,-Math.PI/2);rack(45.2,8.5,Math.PI/2);
  /* exhaust fans on the east wall */
  [-8,1,10].forEach(function(z){
    var fan=new THREE.Group();fan.position.set(51.4,4.6,z);scene.add(fan);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,0.12,8,24),M.steel);
    ring.rotation.y=Math.PI/2;fan.add(ring);
    var blades=new THREE.Group();fan.add(blades);
    for(var bI=0;bI<3;bI++){
      var blade=box(0.06,1.05,0.42,M.chrome,0,0.55,0,blades);
      var holder=new THREE.Group();holder.rotation.x=bI*Math.PI*2/3;
      blades.remove(blade);holder.add(blade);blades.add(holder);
    }
    miningFans.push(blades);
  });
  makePriceBoard('BTC',10,5.5,44,6.0,15.3,Math.PI);
  (function(){
    var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=228;
    hashCtx=canvas.getContext('2d');
    hashTex=new THREE.CanvasTexture(canvas);
    hashTex.colorSpace=THREE.SRGBColorSpace;hashTex.anisotropy=MAX_ANISO;
    hashTex.minFilter=THREE.LinearMipmapLinearFilter;hashTex.magFilter=THREE.LinearFilter;
    var grp=new THREE.Group();grp.position.set(44,6.3,-13.3);scene.add(grp);
    var face=new THREE.Mesh(new THREE.PlaneGeometry(9,2),
      new THREE.MeshBasicMaterial({map:hashTex,toneMapped:false}));
    face.position.z=0.12;grp.add(face);
    box(9.25,2.25,0.2,M.dark,0,0,0,grp);
    box(9.35,0.09,0.09,new THREE.MeshBasicMaterial({color:0x37c8ff}),0,1.18,0.1,grp);
    drawHashBoard();
  })();
  /* gate sign on the plaza side */
  post(29.8,-1.8,5.6,0.16);post(29.8,5.8,5.6,0.16);
  signBoard(7.6,2,signTexture([{t:{kr:'채굴장 →',us:'Mining →',jp:'マイニング場 →'},s:68,b:1,c:'#37c8ff'}],
    {bg:'#0a1018',border:'#37c8ff'}),29.8,6.4,2,-Math.PI/2,0x37c8ff);
  [[38,-11],[50,12.5],[38.5,12]].forEach(function(p){
    var crate=box(1.3,1.3,1.3,M.wood,p[0],0.65,p[1]);crate.castShadow=true;
    box(1.0,1.0,1.0,M.wood,p[0]+0.2,1.8,p[1]-0.1);
    addObstacle(p[0],p[1],0.85,0.85);
  });
})();

/* ---------- west: ALT alley (ALT 골목) ---------- */
(function(){
  floorPlane(10,7,mat(0x2c2e36,0.96),-32,17,0.02);
  var alleyTex=asphaltTex();alleyTex.repeat.set(6,9);
  floorPlane(17,25,mat(0xb9bdc9,0.96,0,{map:alleyTex}),-44,14,0.02);
  wallSeg(-52,14,1,25,7,alleyWallMat);
  wallSeg(-44,2,17,1,7,alleyWallMat);
  wallSeg(-44,26,17,1,7,alleyWallMat);
  wallSeg(-36,8,1,12,7,alleyWallMat);                             /* east, door gap */
  wallSeg(-36,23,1,6,7,alleyWallMat);
  ['ETH','SOL','XRP','XLM'].forEach(function(sym,i){
    makePriceBoard(sym,5.2,3.1,-51.2,5.0,5.6+i*5.6,Math.PI/2);
  });
  signBoard(6.4,2.2,signTexture([
    {t:{kr:'ALT 골목',us:'ALT Alley',jp:'ALT路地'},s:76,b:1,c:'#ff3d8a'},{t:'ETH · SOL · XRP · XLM',s:42,b:1,c:'#ffd9e8'}
  ],{bg:'#140a12',border:'#ff3d8a'}),-36.7,5.6,8,-Math.PI/2,0xff3d8a);
  signBoard(6.4,2.2,signTexture([
    {t:{kr:'스텔라루멘 가즈아',us:'Stellar, lets go!',jp:'ステラルーメン行こう!'},s:58,b:1,c:'#00c2a8'},{t:{kr:'투더문은 저쪽 →',us:'To the moon that way →',jp:'月へはあっち →'},s:40,c:'#fff2c4'}
  ],{bg:'#141008',border:'#ffd23c'}),-36.7,5.6,23,-Math.PI/2,0xffd23c);
  post(-29.8,13.6,5.6,0.16);post(-29.8,20.4,5.6,0.16);
  signBoard(6.8,2,signTexture([{t:{kr:'← ALT 골목',us:'← ALT Alley',jp:'← ALT路地'},s:64,b:1,c:'#ff3d8a'}],
    {bg:'#140a12',border:'#ff3d8a'}),-29.8,6.4,17,Math.PI/2,0xff3d8a);
  /* crates, barrels, dumpster */
  [[-49,13],[-39,4.5],[-48.5,24],[-39.5,21]].forEach(function(p,i){
    if(i%2===0){
      var crate=box(1.4,1.4,1.4,M.wood,p[0],0.7,p[1]);crate.castShadow=true;
      box(1.1,1.1,1.1,M.wood,p[0]-0.15,1.95,p[1]+0.1);
    }else{
      [-0.55,0.55].forEach(function(off){
        var barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,1.15,12),
          mat(i===1?0x1f6f78:0x6e1423,0.6,0.3));
        barrel.position.set(p[0]+off,0.58,p[1]);barrel.castShadow=true;scene.add(barrel);
      });
    }
    addObstacle(p[0],p[1],1.0,1.0);
  });
  var dumpster=box(2.6,1.5,1.4,mat(0x1e5631,0.7,0.2),-49.5,0.75,16.5);
  dumpster.castShadow=true;addObstacle(-49.5,16.5,1.5,0.9);
  /* string lights across the alley (instanced bulbs) */
  var bulbSpots=[];
  [7,14,21].forEach(function(z){
    for(var i=0;i<=6;i++){
      var bx=-50+i*2.1;
      bulbSpots.push([bx,6.1-Math.sin(i/6*Math.PI)*0.7,z]);
    }
  });
  var bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.13,8,6),
    new THREE.MeshBasicMaterial({color:0xffd9a0}),bulbSpots.length);
  var dummy2=new THREE.Object3D();
  bulbSpots.forEach(function(p,i){
    dummy2.rotation.set(0,0,0);dummy2.scale.set(1,1,1);
    dummy2.position.set(p[0],p[1],p[2]);dummy2.updateMatrix();
    bulbs.setMatrixAt(i,dummy2.matrix);
  });
  scene.add(bulbs);
  [[-44,7],[-44,21]].forEach(function(p){
    var halo=glowSprite(0xffc46b,3.6,0.2);halo.position.set(p[0],5.6,p[1]);scene.add(halo);
  });
})();

/* ---------- south: coin horse racetrack (코인 경마장) ---------- */
var RACERS_DEF=[
  {sym:'BTC',color:'#f7931a',coat:0x6e4a2f},
  {sym:'ETH',color:'#8a9cff',coat:0x3a3f4d},
  {sym:'SOL',color:'#b06bff',coat:0x2b2135},
  {sym:'XRP',color:'#25a4e9',coat:0xd8d5c8},
  {sym:'XLM',color:'#00c2a8',coat:0x8a5a33}
];
var racers=[],crowd=null,raceGateBar=null,raceBoardCtx=null,raceBoardTex=null;
var race={state:'waiting',timer:5,pick:null,winner:null,places:[],boardTimer:0,cheer:0.15};
var LANE_Z0=43.3,LANE_DZ=2.2,START_X=-20,FINISH_X=20; /* 5 lanes centered on the track */
(function(){
  floorPlane(10,14,mat(0x2c2e36,0.96),0,34,0.02);                 /* corridor */
  floorPlane(56,30,mat(0x1e4630,0.98),0,49,0.015);                /* grass */
  floorPlane(47,15.4,mat(0x7a5a3c,0.98),0,47.7,0.03);             /* dirt track */
  var lineMat=new THREE.MeshBasicMaterial({color:0xf2f0e6,transparent:true,opacity:0.75});
  for(var li=0;li<=5;li++)floorPlane(44,0.14,lineMat,0,LANE_Z0-1.1+li*LANE_DZ,0.045);
  floorPlane(0.5,13.2,lineMat,START_X,47.7,0.05);
  var checker=canvasTex(128,128,function(g,w,h){
    for(var y=0;y<8;y++)for(var x=0;x<8;x++){
      g.fillStyle=(x+y)%2?'#111':'#fff';g.fillRect(x*16,y*16,16,16);
    }
  });
  checker.wrapS=checker.wrapT=THREE.RepeatWrapping;checker.repeat.set(1,6);
  floorPlane(1.6,13.2,new THREE.MeshBasicMaterial({map:checker}),FINISH_X,47.7,0.05);
  /* rails */
  [40.3,55.1].forEach(function(z){
    box(46,0.09,0.09,M.white,0,1.05,z);
    box(46,0.07,0.07,M.white,0,0.6,z);
    for(var x=-22;x<=22;x+=4)post(x,z,1.1,0.06,M.white);
    if(z<50)addObstacle(0,z,23,0.25,{wall:true,h:1.2});
    else{ /* grandstand side: gap at the east end so you can join the crowd */
      addObstacle(-3,z,20,0.25,{wall:true,h:1.2});
      addObstacle(22.6,z,0.6,0.25,{wall:true,h:1.2});
    }
  });
  /* start gate: frame + lifting bar */
  post(START_X-1,40.6,3.8,0.16);post(START_X-1,54.8,3.8,0.16);
  box(0.35,0.5,14.6,M.steel,START_X-1,3.9,47.7);
  raceGateBar=box(0.14,1.5,13.4,mat(0x2b3a67,0.6,0.3),START_X-0.4,1.5,47.7);
  signBoard(9,1.9,signTexture([{t:{kr:'START 출발',us:'START',jp:'START スタート'},s:64,b:1,c:'#3ddc84'}],
    {bg:'#0a1410',border:'#3ddc84'}),START_X-1,5.1,47.7,-Math.PI/2,0x3ddc84);
  /* finish arch */
  post(FINISH_X,40.6,6.4,0.18);post(FINISH_X,54.8,6.4,0.18);
  signBoard(14.6,2.2,signTexture([{t:{kr:'FINISH 결승선',us:'FINISH',jp:'FINISH ゴール'},s:72,b:1,c:'#ffd23c'}],
    {bg:'#141008',border:'#ffd23c'}),FINISH_X,7.2,47.7,-Math.PI/2,0xffd23c);
  /* grandstand tiers + canopy + back sign */
  [[56.8,1],[58.8,2],[60.8,3]].forEach(function(tier){
    var step=box(46,tier[1],2.1,M.concrete,0,tier[1]/2,tier[0]);
    step.receiveShadow=true; /* no obstacle: the player climbs the tiers */
  });
  [-21,0,21].forEach(function(x){post(x,61.6,8.6,0.16);});
  var canopy=box(47,0.22,6.4,mat(0x8a2a3a,0.8),0,8.7,59.4);
  canopy.rotation.x=0.1;canopy.castShadow=true;
  signBoard(12,2,signTexture([
    {t:{kr:'코인 경마장',us:'Coin Racetrack',jp:'コイン競馬場'},s:88,b:1,c:'#ffd23c'},{t:'TO THE MOON GRAND PRIX',s:42,c:'#ffe9a8'}
  ],{bg:'#160f08',border:'#ffd23c'}),0,7.4,62.2,Math.PI,0xffd23c);
  post(-3.6,32.8,5.6,0.16);post(3.6,32.8,5.6,0.16);
  signBoard(7.4,2,signTexture([{t:{kr:'코인 경마장 ↓',us:'Coin Racetrack ↓',jp:'コイン競馬場 ↓'},s:60,b:1,c:'#ffd23c'}],
    {bg:'#160f08',border:'#ffd23c'}),0,6.4,32.8,Math.PI,0xffd23c);

  /* dynamic race board on the infield side, facing the grandstand */
  var rbCanvas=document.createElement('canvas');rbCanvas.width=1024;rbCanvas.height=384;
  raceBoardCtx=rbCanvas.getContext('2d');
  raceBoardTex=new THREE.CanvasTexture(rbCanvas);
  raceBoardTex.colorSpace=THREE.SRGBColorSpace;raceBoardTex.anisotropy=MAX_ANISO;
  raceBoardTex.minFilter=THREE.LinearMipmapLinearFilter;raceBoardTex.magFilter=THREE.LinearFilter;
  post(-3.9,37.8,4.2,0.16);post(3.9,37.8,4.2,0.16);
  var rbGroup=new THREE.Group();rbGroup.position.set(0,5.5,37.8);scene.add(rbGroup);
  var rbFace=new THREE.Mesh(new THREE.PlaneGeometry(8.4,3.15),
    new THREE.MeshBasicMaterial({map:raceBoardTex,toneMapped:false}));
  rbFace.position.z=0.12;rbGroup.add(rbFace);
  box(8.65,3.4,0.2,M.dark,0,0,0,rbGroup);
  box(8.75,0.09,0.09,new THREE.MeshBasicMaterial({color:0xffd23c}),0,1.76,0.1,rbGroup);
  addObstacle(0,37.8,4.4,0.8);

  /* coin horses */
  function nameSprite(text,color){
    var tex=canvasTex(256,72,function(g,w,h){
      g.fillStyle='rgba(8,9,16,.85)';rr(g,6,6,w-12,h-12,30);g.fill();
      g.strokeStyle=color;g.lineWidth=5;rr(g,6,6,w-12,h-12,30);g.stroke();
      g.fillStyle='#fff';g.font='900 44px Arial,sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+2);
    },2);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
    sp.scale.set(2.3,0.65,1);sp.renderOrder=6;return sp;
  }
  RACERS_DEF.forEach(function(def,i){
    var grp=new THREE.Group();
    var laneZ=LANE_Z0+i*LANE_DZ;
    grp.scale.setScalar(0.55); /* small horses, so the speed reads huge */
    grp.position.set(START_X,0,laneZ);scene.add(grp);
    var coat=mat(def.coat,0.75);
    var accent=mat(new THREE.Color(def.color).getHex(),0.55);
    var bodyGeo=new THREE.CapsuleGeometry(0.44,1.15,4,12);
    bodyGeo.rotateZ(Math.PI/2);
    var body=new THREE.Mesh(bodyGeo,coat);
    body.position.y=1.22;body.castShadow=true;grp.add(body);
    var neck=box(0.85,0.42,0.4,coat,0.92,1.62,0,grp);neck.rotation.z=-0.65;neck.castShadow=true;
    var head=box(0.78,0.36,0.34,coat,1.42,1.98,0,grp);head.rotation.z=-0.25;head.castShadow=true;
    box(0.5,0.14,0.44,accent,0.78,1.92,0,grp).rotation.z=-0.65;   /* mane */
    [-0.12,0.12].forEach(function(zo){
      var ear=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.3,6),coat);
      ear.position.set(1.18,2.32,zo);grp.add(ear);
      var eye=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),
        new THREE.MeshBasicMaterial({color:0x111111}));
      eye.position.set(1.55,2.06,zo>0?0.18:-0.18);grp.add(eye);
    });
    var tail=new THREE.Mesh(new THREE.CapsuleGeometry(0.11,0.65,3,8),accent);
    tail.position.set(-1.02,1.28,0);tail.rotation.z=0.65;grp.add(tail);
    box(0.72,0.16,0.72,accent,-0.05,1.66,0,grp);                 /* saddle blanket */
    var coinTex=canvasTex(160,160,function(g){
      g.fillStyle=def.color;g.beginPath();g.arc(80,80,74,0,7);g.fill();
      g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(80,80,60,0,7);g.stroke();
      g.fillStyle='#fff';g.font='900 62px Arial,sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      g.fillText(def.sym.charAt(0),80,84);
    },2);
    [0.47,-0.47].forEach(function(zo){
      var disc=new THREE.Mesh(new THREE.CircleGeometry(0.34,24),
        new THREE.MeshBasicMaterial({map:coinTex,transparent:true}));
      disc.position.set(-0.05,1.24,zo);
      if(zo<0)disc.rotation.y=Math.PI;
      grp.add(disc);
    });
    var legs=[];
    [[0.58,0.24],[0.58,-0.24],[-0.58,0.24],[-0.58,-0.24]].forEach(function(lp){
      var pivot=new THREE.Group();pivot.position.set(lp[0],1.0,lp[1]);grp.add(pivot);
      var legGeo=new THREE.CapsuleGeometry(0.11,0.68,3,8);legGeo.translate(0,-0.45,0);
      var leg=new THREE.Mesh(legGeo,coat);leg.castShadow=true;pivot.add(leg);
      box(0.2,0.1,0.16,M.black,0.03,-0.92,0,pivot);
      legs.push(pivot);
    });
    var label=nameSprite(def.sym,def.color);label.position.y=3.0;grp.add(label);
    racers.push({def:def,group:grp,legs:legs,laneZ:laneZ,x:START_X,
      speed:0,targetSpeed:0,surgeTimer:0,phase:i*1.3,place:0});
  });

  /* grandstand crowd: instanced bodies / heads / arms, cheering in sync.
     Outfits follow the street ratio — about 60% BTC orange, 20% MSTU,
     20% altcoin (ETH/SOL/XRP/XLM in turn) — with the logo printed on
     the chest, and a quarter of them have glowing red laser pupils. */
  var crowdData=[];
  var altKinds=['ETH','SOL','XRP','XLM'],altCount=0,crowdIdx=0;
  [[56.8,1],[58.8,2],[60.8,3]].forEach(function(tier,row){
    for(var x=-20.5;x<=20.5;x+=3.15){
      var slot=(crowdIdx*7)%10; /* scattered, but exactly 6/2/2 per ten */
      var kind=slot<6?'BTC':(slot<8?'MSTU':altKinds[altCount++%4]);
      crowdData.push({x:x+(row%2)*1.4,y:tier[1],z:tier[0],
        phase:rnd()*6.28,kind:kind,color:OUTFITS[kind].top,
        laser:(crowdIdx*3)%4===0});
      crowdIdx++;
    }
  });
  var bodyGeoC=new THREE.CapsuleGeometry(0.27,0.55,3,10);
  var headGeoC=new THREE.SphereGeometry(0.24,10,8);
  var armGeoC=new THREE.CapsuleGeometry(0.09,0.45,3,8);armGeoC.translate(0,-0.32,0);
  var crowdBodies=new THREE.InstancedMesh(bodyGeoC,mat(0xffffff,0.85),crowdData.length);
  var crowdHeads=new THREE.InstancedMesh(headGeoC,mat(0xd9a077,0.65),crowdData.length);
  var crowdArms=new THREE.InstancedMesh(armGeoC,mat(0xffffff,0.85),crowdData.length*2);
  var tmpColor=new THREE.Color();
  crowdData.forEach(function(c,i){
    crowdBodies.setColorAt(i,tmpColor.setHex(c.color));
    crowdArms.setColorAt(i*2,tmpColor.setHex(c.color));
    crowdArms.setColorAt(i*2+1,tmpColor.setHex(c.color));
  });
  scene.add(crowdBodies);scene.add(crowdHeads);scene.add(crowdArms);
  /* chest logos: one instanced quad mesh per outfit kind, worn on the
     front (the crowd faces the track, i.e. -z) and bobbing with them */
  var logoGroups={},crowdLogos=[];
  crowdData.forEach(function(c){(logoGroups[c.kind]=logoGroups[c.kind]||[]).push(c);});
  Object.keys(logoGroups).forEach(function(kind){
    var list=logoGroups[kind];
    var mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.46,0.46),
      new THREE.MeshBasicMaterial({map:outfitPrintTex(kind),transparent:true,toneMapped:false}),
      list.length);
    list.forEach(function(c,j){c.logoMesh=mesh;c.logoIndex=j;});
    scene.add(mesh);crowdLogos.push(mesh);
  });
  /* glowing red pupils for the laser-eyed quarter (no beams) */
  var laserList=crowdData.filter(function(c){return c.laser;});
  var crowdEyes=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.36,0.18),
    new THREE.MeshBasicMaterial({map:laserEyeTex(),transparent:true,
      toneMapped:false,depthWrite:false}),laserList.length);
  crowdEyes.renderOrder=4;
  laserList.forEach(function(c,j){c.eyeIndex=j;});
  scene.add(crowdEyes);
  crowd={data:crowdData,bodies:crowdBodies,heads:crowdHeads,arms:crowdArms,
    logos:crowdLogos,eyes:crowdEyes};
})();
function drawRaceBoard(){
  if(!raceBoardCtx)return;
  var g=raceBoardCtx,W=1024,H=384;
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle='#0a0d18';g.fillRect(0,0,W,H);
  g.strokeStyle='#ffd23c';g.lineWidth=8;g.strokeRect(8,8,W-16,H-16);
  g.textBaseline='middle';
  g.textAlign='left';g.fillStyle='#ffd23c';
  g.font='900 56px '+FONT+'';
  g.fillText(L('코인 경마장','Coin Racetrack','コイン競馬場'),36,52);
  g.textAlign='right';g.fillStyle='#ffffff';g.font='900 44px Arial,sans-serif';
  var status=race.state==='racing'?'RACING!':
    race.state==='countdown'?L('출발 준비…','Get ready…','スタート準備…'):
    race.state==='finished'?(race.winner?race.winner+L(' 우승!',' wins!',' 優勝!'):L('결승!','Finish!','ゴール!')):
    L('다음 경주 ','Next race ','次のレース ')+Math.max(0,Math.ceil(race.timer))+L('초','s','秒');
  g.fillText(status,W-36,52);
  var order=racers.slice().sort(function(a,b){return b.x-a.x;});
  order.forEach(function(r,i){
    var y=126+i*45;
    g.textAlign='left';g.fillStyle='#c3cdef';g.font='900 37px Arial,sans-serif';
    g.fillText(L((i+1)+'위','#'+(i+1),(i+1)+'位'),40,y);
    g.fillStyle=r.def.color;g.beginPath();g.arc(140,y,15,0,7);g.fill();
    g.fillStyle='#ffffff';g.fillText(r.def.sym,172,y);
    var prog=Math.max(0,Math.min(1,(r.x-START_X)/(FINISH_X-START_X)));
    g.fillStyle='rgba(255,255,255,.14)';rr(g,300,y-11,520,22,11);g.fill();
    g.fillStyle=r.def.color;if(prog>0){rr(g,300,y-11,520*prog,22,11);g.fill();}
    g.textAlign='right';g.fillStyle='#cdd6f4';g.font='800 32px Arial,sans-serif';
    g.fillText(r.place?L(r.place+'위 확정','finished #'+r.place,r.place+'位確定'):Math.round(prog*100)+'%',W-36,y);
  });
  g.textAlign='left';g.fillStyle='#8fa0c8';
  g.font='800 30px '+FONT+'';
  var btc=coinBySym.BTC;
  g.fillText(L('응원: ','Cheering: ','応援: ')+(race.pick||L('아직 없음','none yet','まだなし'))+' · BTC '+curSym()+fmtPrice(btc.price)+
    (btc.chgRate==null?'':' '+fmtChg(btc.chgRate)),36,H-34);
  raceBoardTex.needsUpdate=true;
}
var crowdDummy=new THREE.Object3D();
var raceStatusEl=document.getElementById('raceStatus');
function updateCrowd(t){
  if(!crowd)return;
  var cheer=reduceMotion?0.2:race.cheer;
  crowd.data.forEach(function(c,i){
    var bob=Math.abs(Math.sin(t*(3+cheer*5)+c.phase))*(0.04+cheer*0.22);
    crowdDummy.rotation.set(0,Math.PI,0);crowdDummy.scale.set(1,1,1);
    crowdDummy.position.set(c.x,c.y+0.78+bob,c.z);crowdDummy.updateMatrix();
    crowd.bodies.setMatrixAt(i,crowdDummy.matrix);
    crowdDummy.position.y=c.y+1.52+bob;crowdDummy.updateMatrix();
    crowd.heads.setMatrixAt(i,crowdDummy.matrix);
    [-1,1].forEach(function(side,k){
      var wave=Math.sin(t*7+c.phase+side)*0.35*cheer;
      crowdDummy.position.set(c.x+side*0.36,c.y+1.18+bob,c.z);
      crowdDummy.rotation.set(-cheer*2.5+wave,0,side*(0.25+cheer*0.5));
      crowdDummy.updateMatrix();
      crowd.arms.setMatrixAt(i*2+k,crowdDummy.matrix);
    });
    if(c.logoMesh){
      crowdDummy.rotation.set(0,Math.PI,0);
      crowdDummy.position.set(c.x,c.y+0.86+bob,c.z-0.285);
      crowdDummy.updateMatrix();
      c.logoMesh.setMatrixAt(c.logoIndex,crowdDummy.matrix);
    }
    if(c.laser){
      crowdDummy.rotation.set(0,Math.PI,0);
      crowdDummy.position.set(c.x,c.y+1.56+bob,c.z-0.24);
      crowdDummy.updateMatrix();
      crowd.eyes.setMatrixAt(c.eyeIndex,crowdDummy.matrix);
    }
  });
  crowd.bodies.instanceMatrix.needsUpdate=true;
  crowd.heads.instanceMatrix.needsUpdate=true;
  crowd.arms.instanceMatrix.needsUpdate=true;
  crowd.logos.forEach(function(m){m.instanceMatrix.needsUpdate=true;});
  crowd.eyes.instanceMatrix.needsUpdate=true;
}
function resetRace(){
  race.places=[];race.winner=null;
  racers.forEach(function(r){
    r.x=START_X;r.speed=0;r.targetSpeed=0;r.place=0;
    r.group.position.set(START_X,0,r.laneZ);
    r.legs.forEach(function(l){l.rotation.z=0;});
  });
}
function updateRace(dt,t){
  race.timer-=dt;
  if(race.state==='waiting'&&race.timer<=0){
    race.state='countdown';race.timer=2;if(P.pos.z>20)drawRaceBoard();
  }else if(race.state==='countdown'&&race.timer<=0){
    race.state='racing';race.timer=0;
    racers.forEach(function(r){r.targetSpeed=4.6+Math.random()*1.2;});
    if(P.pos.z>20)drawRaceBoard();
    if(zoneOf(P.pos.x,P.pos.z)==='race')showToast(L('출발! 코인 말들이 달립니다','They are off!','スタート! コイン馬が走ります'));
  }else if(race.state==='finished'&&race.timer<=0){
    resetRace();race.state='waiting';race.timer=6;if(P.pos.z>20)drawRaceBoard();
  }
  var gateTarget=(race.state==='racing'||race.state==='finished')?3.4:1.5;
  if(raceGateBar)raceGateBar.position.y+=(gateTarget-raceGateBar.position.y)*Math.min(1,dt*5);
  if(race.state==='racing'){
    var allDone=true;
    racers.forEach(function(r){
      if(r.place){
        r.speed=Math.max(0,r.speed-dt*3.4);
      }else{
        allDone=false;
        r.surgeTimer-=dt;
        if(r.surgeTimer<=0){
          r.surgeTimer=0.7+Math.random()*0.9;
          r.targetSpeed=(4.6+Math.random()*1.6)*(0.85+Math.random()*0.4);
        }
        r.speed+=(r.targetSpeed-r.speed)*Math.min(1,dt*1.6);
      }
      r.x+=r.speed*dt;
      if(!r.place&&r.x>=FINISH_X){
        r.place=race.places.length+1;race.places.push(r.def.sym);
        if(r.place===1){
          race.winner=r.def.sym;
          if(zoneOf(P.pos.x,P.pos.z)==='race'){
            showToast(r.def.sym+L(' 우승!',' wins!',' 優勝!')+(race.pick===r.def.sym?
              '<small>'+L('응원 성공! 보는 눈이 있네요','You called it!','応援成功! 見る目がありますね')+'</small>':
              '<small>'+L('응원한 말은 ','You cheered ','応援した馬は ')+(race.pick||L('없음','none','なし'))+'</small>'));
          }
          if(race.pick===r.def.sym)addChat(L('경마장','Racetrack','競馬場'),L('응원 성공! ','You called it! ','応援成功! ')+r.def.sym+L(' 우승을 맞혔어요',' won!',' の優勝を当てました'),'npc');
        }
        if(race.places.length>=racers.length){
          race.state='finished';race.timer=5;
        }
        if(P.pos.z>20)drawRaceBoard();
      }
      r.phase+=dt*(2+r.speed*2.4);
      var gallop=r.speed>0.15?Math.sin(r.phase):0;
      r.group.position.set(r.x,Math.abs(Math.sin(r.phase))*0.09*(r.speed>0.15?1:0),r.laneZ);
      r.group.rotation.z=gallop*0.05;
      r.legs[0].rotation.z=gallop*0.85;r.legs[1].rotation.z=gallop*0.85;
      r.legs[2].rotation.z=-gallop*0.85;r.legs[3].rotation.z=-gallop*0.85;
    });
    race.boardTimer-=dt;
    if(race.boardTimer<=0){race.boardTimer=2;if(P.pos.z>20)drawRaceBoard();}
    var leader=Math.max.apply(null,racers.map(function(r){return r.x;}));
    race.cheer=leader>14?1:0.72;
  }else{
    race.cheer=race.state==='finished'?1:(race.state==='countdown'?0.45:0.16);
    if(race.state==='waiting'){
      race.boardTimer-=dt;
      if(race.boardTimer<=0){race.boardTimer=2;if(P.pos.z>20)drawRaceBoard();}
    }
  }
  var statusEl=raceStatusEl;
  if(statusEl&&P.pos.z>28){ /* panel only shows in the race zone */
    var txt=race.state==='racing'?L('경주 중! 선두 ','Racing! Leader ','レース中! 先頭 ')+
        racers.slice().sort(function(a,b){return b.x-a.x;})[0].def.sym:
      race.state==='countdown'?L('출발 준비… ','Get ready… ','スタート準備… ')+Math.max(0,Math.ceil(race.timer)):
      race.state==='finished'?(race.winner||'')+L(' 우승! 다음 경주 곧 시작',' wins! Next race soon',' 優勝! 次のレースまもなく'):
      L('다음 경주 ','Next race ','次のレース ')+Math.max(0,Math.ceil(race.timer))+
        L('초 · 우승자를 골라 응원하세요','s · pick a winner to cheer','秒 · 勝者を選んで応援しよう');
    if(statusEl.textContent!==txt)statusEl.textContent=txt;
  }
}

/* ================= player: human proportions, orange hoodie, ₿ on the back ================= */
var player=new THREE.Group();scene.add(player);
var P={pos:new THREE.Vector3(0,0,15),vy:0,grounded:true,heading:Math.PI,walkPhase:0};
var limbs={};
(function(){
  function part(geo,material,x,y,z,parent){
    var m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);m.castShadow=true;
    (parent||player).add(m);return m;
  }
  /* torso: tapered hoodie, slightly flattened front-to-back */
  var torso=part(new THREE.CylinderGeometry(0.34,0.42,0.92,14),M.orange,0,1.42,0);
  torso.scale.z=0.68;
  var chest=part(new THREE.SphereGeometry(0.36,14,10),M.orange,0,1.84,0);
  chest.scale.set(1.12,0.62,0.72);
  var hem=part(new THREE.CylinderGeometry(0.43,0.44,0.16,14),mat(0xc2540a,0.8),0,1.0,0);
  hem.scale.z=0.68;
  box(0.5,0.3,0.1,mat(0xd95f0e,0.8),0,1.16,0.27,player);       /* kangaroo pocket */
  var zip=box(0.05,0.8,0.03,M.black,0,1.5,0.29,player);
  var backTex=canvasTex(256,256,function(g){
    g.clearRect(0,0,256,256);
    g.fillStyle='#ffffff';g.font='900 190px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=6;g.shadowOffsetY=4;
    g.fillText('₿',128,140);
  });
  var backLogo=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.62),
    new THREE.MeshBasicMaterial({map:backTex,transparent:true}));
  backLogo.position.set(0,1.52,-0.31);backLogo.rotation.y=Math.PI;player.add(backLogo);
  var hood=part(new THREE.TorusGeometry(0.27,0.13,8,16),M.orange,0,1.94,-0.14);
  hood.rotation.x=1.15;
  /* neck + head */
  part(new THREE.CylinderGeometry(0.11,0.13,0.24,10),M.skin,0,2.02,0);
  var head=part(new THREE.SphereGeometry(0.31,20,16),M.skin,0,2.32,0);
  head.scale.set(0.92,1.05,0.98);
  var hair=part(new THREE.SphereGeometry(0.325,20,14),M.hair,0,2.42,-0.045);
  hair.scale.set(0.95,0.88,1.0);
  var fringe=part(new THREE.SphereGeometry(0.3,16,10),M.hair,0,2.52,0.1);
  fringe.scale.set(0.92,0.45,0.85);
  [-0.29,0.29].forEach(function(x){                              /* ears */
    var ear=part(new THREE.SphereGeometry(0.075,8,6),M.skin,x,2.32,0);
    ear.scale.set(0.5,1,0.7);
  });
  var nose=part(new THREE.ConeGeometry(0.055,0.16,8),M.skin,0,2.27,0.31);
  nose.rotation.x=Math.PI/2.3;
  var eyeMat=new THREE.MeshBasicMaterial({color:0xff0022});
  [-0.115,0.115].forEach(function(x){
    var eye=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),eyeMat);
    eye.position.set(x,2.37,0.275);player.add(eye);
    var brow=box(0.13,0.035,0.03,M.hair,x,2.47,0.285,player);
    brow.rotation.z=x<0?-0.18:0.18;
  });
  window.__eyeMat=eyeMat;
  box(0.16,0.035,0.03,mat(0x7a4632,0.7),0,2.13,0.29,player);    /* mouth */
  /* arms: upper arm pivoting at the shoulder + forearm pivoting at the
     elbow, so running can pump with bent elbows (walk = nearly straight) */
  function arm(side){
    var pivot=new THREE.Group();pivot.position.set(0.44*side,1.84,0);player.add(pivot);
    var sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(0.125,0.3,4,10),M.orange);
    sleeve.position.y=-0.22;sleeve.castShadow=true;pivot.add(sleeve);
    var elbow=new THREE.Group();elbow.position.y=-0.44;pivot.add(elbow);
    var fore=new THREE.Mesh(new THREE.CapsuleGeometry(0.105,0.26,4,10),M.orange);
    fore.position.y=-0.2;fore.castShadow=true;elbow.add(fore);
    var cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,0.12,10),mat(0xc2540a,0.8));
    cuff.position.y=-0.38;elbow.add(cuff);
    var hand=new THREE.Mesh(new THREE.SphereGeometry(0.105,10,8),M.skin);
    hand.position.y=-0.48;hand.scale.set(0.85,1.15,0.9);hand.castShadow=true;elbow.add(hand);
    pivot.rotation.z=0.1*side;
    pivot.userData.elbow=elbow;
    return pivot;
  }
  /* legs: thigh pivoting at the hip + shin pivoting at the knee, so
     running kicks the heels up instead of swinging stiff legs */
  function leg(side){
    var pivot=new THREE.Group();pivot.position.set(0.19*side,0.98,0);player.add(pivot);
    var thigh=new THREE.Mesh(new THREE.CapsuleGeometry(0.16,0.26,4,10),M.pants);
    thigh.position.y=-0.24;thigh.castShadow=true;pivot.add(thigh);
    var knee=new THREE.Group();knee.position.y=-0.48;pivot.add(knee);
    var shin=new THREE.Mesh(new THREE.CapsuleGeometry(0.125,0.26,4,10),M.pants);
    shin.position.y=-0.2;shin.castShadow=true;knee.add(shin);
    var shoeGeo=(THREE.RoundedBoxGeometry)?
      new THREE.RoundedBoxGeometry(0.24,0.15,0.46,2,0.06):boxGeo;
    var shoe=new THREE.Mesh(shoeGeo,M.shoe);
    if(!THREE.RoundedBoxGeometry)shoe.scale.set(0.24,0.15,0.46);
    shoe.position.set(0,-0.44,0.09);shoe.castShadow=true;knee.add(shoe);
    box(0.25,0.06,0.48,M.trim,0,-0.5,0.09,knee);                /* orange sole stripe */
    pivot.userData.knee=knee;
    return pivot;
  }
  limbs.armL=arm(-1);limbs.armR=arm(1);
  limbs.legL=leg(-1);limbs.legR=leg(1);
  limbs.elbowL=limbs.armL.userData.elbow;limbs.elbowR=limbs.armR.userData.elbow;
  limbs.kneeL=limbs.legL.userData.knee;limbs.kneeR=limbs.legR.userData.knee;
  var blob=new THREE.Mesh(new THREE.CircleGeometry(0.8,24),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.32,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=0.03;blob.renderOrder=1;
  blob.name='blob';player.add(blob);
})();
player.position.copy(P.pos);player.rotation.y=P.heading;

/* ================= laser eyes: 2 beams (core+glow) + hit sparks ================= */
var laserOn=true,laserBeams=[],laserHits=[];
(function(){
  var coreGeo=new THREE.CylinderGeometry(0.032,0.032,1,8,1,true);
  var glowGeo=new THREE.CylinderGeometry(0.095,0.095,1,10,1,true);
  var coreMat=new THREE.MeshBasicMaterial({color:0xffd6dd,transparent:true,opacity:0.95,
    blending:THREE.AdditiveBlending,depthWrite:false});
  var glowMat=new THREE.MeshBasicMaterial({color:0xff0022,transparent:true,opacity:0.4,
    blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  var hitMat=new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:0.9,
    blending:THREE.AdditiveBlending,depthWrite:false});
  [-0.115,0.115].forEach(function(ex){
    var core=new THREE.Mesh(coreGeo,coreMat);
    core.rotation.x=Math.PI/2;core.renderOrder=5;player.add(core);
    var glowM=new THREE.Mesh(glowGeo,glowMat);
    glowM.rotation.x=Math.PI/2;glowM.renderOrder=4;player.add(glowM);
    var hit=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,10),hitMat);
    hit.renderOrder=6;player.add(hit);
    var hitGlow=glowSprite(0xff3355,1.5,0.7);player.add(hitGlow);
    laserBeams.push({x:ex,core:core,glow:glowM});
    laserHits.push({ball:hit,halo:hitGlow});
  });
})();
function laserLength(){
  /* ray vs obstacle AABBs (2D, eye height) + plaza walls; nearest hit wins */
  var dx=Math.sin(P.heading),dz=Math.cos(P.heading);
  var ox=P.pos.x,oz=P.pos.z,best=18;
  for(var i=0;i<obstacles.length;i++){
    var o=obstacles[i];
    var tmin=0.6,tmax=best,ok=true;
    var axes=[[ox,dx,o.x-o.hw,o.x+o.hw],[oz,dz,o.z-o.hd,o.z+o.hd]];
    for(var a=0;a<2;a++){
      var org=axes[a][0],dir=axes[a][1],lo=axes[a][2],hi=axes[a][3];
      if(Math.abs(dir)<1e-6){if(org<lo||org>hi){ok=false;break;}}
      else{
        var t1=(lo-org)/dir,t2=(hi-org)/dir;
        if(t1>t2){var tmp=t1;t1=t2;t2=tmp;}
        if(t1>tmin)tmin=t1;
        if(t2<tmax)tmax=t2;
        if(tmin>tmax){ok=false;break;}
      }
    }
    if(ok&&tmin<best)best=tmin;
  }
  if(dx>1e-6)best=Math.min(best,(52-ox)/dx);
  if(dx<-1e-6)best=Math.min(best,(-52-ox)/dx);
  if(dz>1e-6)best=Math.min(best,(63-oz)/dz);
  if(dz<-1e-6)best=Math.min(best,(-52-oz)/dz);
  return Math.max(1.2,Math.min(18,best));
}
function updateLaser(t){
  var len=laserOn?laserLength():0;
  laserBeams.forEach(function(b,i){
    b.core.visible=b.glow.visible=laserOn;
    laserHits[i].ball.visible=laserHits[i].halo.visible=laserOn;
    if(!laserOn)return;
    var pulse=reduceMotion?1:(1+Math.sin(t*22+i)*0.18);
    [b.core,b.glow].forEach(function(m){
      m.scale.set(pulse,len,pulse);
      m.position.set(b.x,2.37,0.32+len/2);
    });
    var hit=laserHits[i];
    hit.ball.position.set(b.x,2.37,0.32+len);
    hit.halo.position.copy(hit.ball.position);
    var hs=reduceMotion?1:(1+Math.sin(t*18+i*2)*0.35);
    hit.ball.scale.set(hs,hs,hs);
  });
  if(window.__eyeMat)window.__eyeMat.color.setHex(laserOn?0xff0022:0x1a120c);
}

/* ================= ₿ light stick (응원봉): one design, both views =================
   The coin head is a flat disc with the ₿ drawn big on BOTH faces, in
   front of the glow — never buried inside a bulb, so the logo stays
   razor sharp in 1st person and on the character in 3rd person. */
var stickGlows=[];
function bitcoinCoinTexture(){
  return canvasTex(256,256,function(g){
    var grad=g.createRadialGradient(96,88,24,128,128,128);
    grad.addColorStop(0,'#ffb84d');grad.addColorStop(0.62,'#f7931a');grad.addColorStop(1,'#d97c0d');
    g.fillStyle=grad;g.beginPath();g.arc(128,128,126,0,7);g.fill();
    g.strokeStyle='#ffffff';g.lineWidth=13;
    g.beginPath();g.arc(128,128,104,0,7);g.stroke();
    /* ₿ drawn by hand (B + two strokes) so it is crisp in any font */
    g.fillStyle='#ffffff';
    g.shadowColor='rgba(122,61,0,.55)';g.shadowBlur=0;g.shadowOffsetY=5;
    g.fillRect(103,34,17,188);           /* left stroke, pokes above/below */
    g.fillRect(141,34,17,188);           /* right stroke */
    g.font='900 172px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillText('B',132,136);
    g.shadowOffsetY=0;
  },2);
}
var coinFaceTex=bitcoinCoinTexture();
function makeLightStick(scale){
  var stick=new THREE.Group();
  var handle=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.04,0.36,12),
    mat(0x23262f,0.45,0.4));
  handle.position.y=0.04;handle.castShadow=true;stick.add(handle);
  var gripRing=new THREE.Mesh(new THREE.TorusGeometry(0.042,0.013,8,18),M.trim);
  gripRing.rotation.x=Math.PI/2;gripRing.position.y=0.2;stick.add(gripRing);
  var neck=new THREE.Mesh(new THREE.CylinderGeometry(0.026,0.034,0.1,10),M.gold);
  neck.position.y=0.27;stick.add(neck);
  /* coin head: gold rim + ₿ face on each side */
  var rim=new THREE.Mesh(new THREE.CylinderGeometry(0.115,0.115,0.038,36),M.gold);
  rim.rotation.x=Math.PI/2;rim.position.y=0.44;rim.castShadow=true;stick.add(rim);
  [0.021,-0.021].forEach(function(z){
    var face=new THREE.Mesh(new THREE.CircleGeometry(0.112,36),
      new THREE.MeshBasicMaterial({map:coinFaceTex,transparent:true,toneMapped:false}));
    face.position.set(0,0.44,z);
    if(z<0)face.rotation.y=Math.PI;
    stick.add(face);
  });
  /* halo sits BEHIND the coin so it never washes the logo out */
  var halo=glowSprite(0xf7931a,0.52,0.32);
  halo.position.set(0,0.44,-0.07);stick.add(halo);
  stickGlows.push(halo);
  stick.scale.setScalar(scale||1);
  return stick;
}
/* 3rd person: the character always holds the stick in the right hand */
var playerStick=makeLightStick(1.65);
/* parented to the forearm, so the stick pumps along with the hand
   when the elbow bends for running instead of floating off it */
playerStick.position.set(0,-0.48,0.07);
playerStick.rotation.set(0.14,0,-0.32);
limbs.elbowR.add(playerStick);

/* 1st person: hands + the same stick, held up where you can read the ₿ */
scene.add(camera);
var viewmodel=new THREE.Group();
viewmodel.visible=false;
camera.add(viewmodel);
var vmRightHand=null,vmStick=null;
(function(){
  function hand(x,y,z,side){
    var grp=new THREE.Group();grp.position.set(x,y,z);viewmodel.add(grp);
    var sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(0.085,0.3,4,10),M.orange);
    sleeve.position.set(side*0.09,-0.17,0.16);
    sleeve.rotation.set(1.05,0,side*0.5);grp.add(sleeve);
    var palm=new THREE.Mesh(new THREE.SphereGeometry(0.085,14,10),M.skin);
    palm.scale.set(0.9,1.1,1.05);grp.add(palm);
    var thumb=new THREE.Mesh(new THREE.SphereGeometry(0.04,10,8),M.skin);
    thumb.position.set(-side*0.065,0.045,-0.045);thumb.scale.set(0.8,1.5,0.8);
    thumb.rotation.z=side*0.5;grp.add(thumb);
    for(var f=0;f<3;f++){ /* curled fingers over the grip */
      var finger=new THREE.Mesh(new THREE.SphereGeometry(0.036,10,8),M.skin);
      finger.position.set(-0.045+f*0.045,0.075,-0.055);
      finger.scale.set(0.85,1.25,0.85);grp.add(finger);
    }
    return grp;
  }
  hand(-0.22,-0.46,-0.9,-1);                 /* left hand, lower corner */
  vmRightHand=hand(0.07,-0.4,-0.95,1);        /* right hand holds the stick */
  vmStick=makeLightStick(0.92);
  vmStick.position.set(0,0.03,-0.02);
  vmStick.rotation.set(-0.1,0,-0.12);
  vmRightHand.add(vmStick);
})();

/* ================= stick actions: light swing / heavy swing / dance =================
   Same animation drives the 3rd-person arm and the 1st-person hands,
   so PC clicks and mobile buttons feel identical. */
var act={kind:null,t:0,dur:0};              /* kind: 'light' | 'heavy' | 'dance' */
function triggerSwing(kind){
  act.kind=kind;act.t=0;act.dur=(kind==='heavy')?0.85:0.45;
  syncDanceBtn();
}
function toggleDance(){
  if(act.kind==='dance'){act.kind=null;act.t=0;}
  else{act.kind='dance';act.t=0;act.dur=5;}
  syncDanceBtn();
}
function syncDanceBtn(){
  var b=document.getElementById('danceBtn');
  if(!b)return;
  var on=act.kind==='dance';
  b.classList.toggle('on',on);
  b.setAttribute('aria-pressed',on?'true':'false');
}
function smooth01(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function lerp(a,b,k){return a+(b-a)*k;}

/* ================= 12 hidden satoshis ================= */
var satSpots=[
  [-19.2,-16],[-19.2,9.2],[15.2,-16.4],[20.8,-9.6],[13,16.2],[-27,27],
  [-9,-49],[9,-38],                 /* worship hall */
  [49,-11],[39,13],                 /* mining hall */
  [-49,5],                          /* ALT alley */
  [23,58]                           /* racetrack grandstand */
];
var sats=[];
(function(){
  var face=canvasTex(256,256,function(g){
    var grad=g.createRadialGradient(100,95,20,128,128,130);
    grad.addColorStop(0,'#ffe08a');grad.addColorStop(0.65,'#ffc93c');grad.addColorStop(1,'#d98e00');
    g.fillStyle=grad;g.beginPath();g.arc(128,128,122,0,7);g.fill();
    g.strokeStyle='#fff2c4';g.lineWidth=10;g.beginPath();g.arc(128,128,100,0,7);g.stroke();
    g.fillStyle='#8a5200';g.font='900 150px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText('S',128,138);
  },2);
  var geo=new THREE.CylinderGeometry(0.52,0.52,0.14,24);
  var faceMat=new THREE.MeshBasicMaterial({map:face,transparent:true});
  satSpots.forEach(function(s,i){
    var m=new THREE.Group();
    var disc=new THREE.Mesh(geo,M.gold);disc.rotation.x=Math.PI/2;m.add(disc);
    [0.08,-0.08].forEach(function(z){
      var f=new THREE.Mesh(new THREE.CircleGeometry(0.5,24),faceMat);
      f.position.z=z;if(z<0)f.rotation.y=Math.PI;m.add(f);
    });
    var holder=new THREE.Group();holder.position.set(s[0],1.0,s[1]);holder.add(m);
    var halo=glowSprite(0xffc93c,2.1,0.5);holder.add(halo);
    var ringHalo=new THREE.Mesh(new THREE.RingGeometry(0.62,0.78,28),
      new THREE.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
    ringHalo.rotation.x=-Math.PI/2;ringHalo.position.y=-0.92;holder.add(ringHalo);
    scene.add(holder);
    sats.push({holder:holder,coin:m,found:false,phase:i*0.9});
  });
})();

/* ================= NPCs, celebrity figures, worshippers, chat ================= */
function makeNameplate(text,color){
  var canvas=document.createElement('canvas');canvas.width=840;canvas.height=208;
  var tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=MAX_ANISO;
  function draw(t){
    var g=canvas.getContext('2d'),w=420,h=104;
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h);
    g.fillStyle='rgba(8,9,16,.82)';rr(g,8,10,w-16,h-20,42);g.fill();
    g.strokeStyle=color||'rgba(255,255,255,.55)';g.lineWidth=5;rr(g,8,10,w-16,h-20,42);g.stroke();
    g.fillStyle='#ffffff';
    var fs=50;g.font='900 '+fs+'px '+FONT+'';
    while(g.measureText(t).width>w-56&&fs>24){fs-=4;
      g.font='900 '+fs+'px '+FONT+'';}
    g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+3);
    tex.needsUpdate=true;
  }
  draw(text);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sp.scale.set(2.6,0.65,1);sp.renderOrder=6;
  sp.userData.setText=draw;
  return sp;
}
function makeBubble(){
  var canvas=document.createElement('canvas');canvas.width=1280;canvas.height=420;
  var tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=MAX_ANISO;
  var sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sprite.scale.set(4.3,1.41,1);sprite.renderOrder=8;sprite.visible=false;
  var timer=0;
  return {sprite:sprite,show:function(text){
    var g=canvas.getContext('2d');
    g.setTransform(2,0,0,2,0,0);
    g.clearRect(0,0,640,210);
    g.font='800 46px '+FONT+'';
    var words=String(text).split(' '),lines=[],line='';
    words.forEach(function(w){
      var test=line?line+' '+w:w;
      if(g.measureText(test).width>540&&line){lines.push(line);line=w;}
      else line=test;
    });
    if(line)lines.push(line);
    lines=lines.slice(0,3);
    var bh=54+lines.length*50;
    g.fillStyle='rgba(255,255,255,.96)';
    rr(g,26,14,588,bh,34);g.fill();
    g.beginPath();g.moveTo(292,14+bh-2);g.lineTo(348,14+bh-2);g.lineTo(320,14+bh+34);
    g.closePath();g.fill();
    g.fillStyle='#0c0e1c';g.textAlign='center';g.textBaseline='middle';
    lines.forEach(function(l,i){g.fillText(l,320,14+bh/2+(i-(lines.length-1)/2)*50);});
    tex.needsUpdate=true;
    sprite.visible=true;
    clearTimeout(timer);
    timer=setTimeout(function(){sprite.visible=false;},4200);
  }};
}
function makeFigure(o){
  o=o||{};
  var group=new THREE.Group(),inner=new THREE.Group();group.add(inner);
  var width=o.slim?0.8:(o.broad?1.16:1);
  var outfit=o.outfit?OUTFITS[o.outfit]:null;
  /* outfit sets the shirt colour, except a suit keeps its own */
  var topMat=mat((outfit&&!o.suit)?outfit.top:(o.top||0x2b6cb0),0.78),
      pantsMat=mat(o.pants||0x2c3a5e,0.85);
  var skinMat=mat(o.skin||0xc98a5e,0.62),hairMat=mat(o.hair||0x17110d,0.85);
  function part(geo,material,x,y,z,parent){
    var m=new THREE.Mesh(geo,material);m.position.set(x,y,z);
    m.castShadow=true;(parent||inner).add(m);return m;
  }
  var torso=part(new THREE.CylinderGeometry(0.34,0.42,0.92,14),topMat,0,1.42,0);
  torso.scale.set(width,1,0.68);
  var chest=part(new THREE.SphereGeometry(0.36,14,10),topMat,0,1.84,0);
  chest.scale.set(1.12*width,0.62,0.72);
  if(o.suit){
    var shirt=box(0.34,0.78,0.04,M.white,0,1.52,0.27,inner);
    box(0.11,0.62,0.05,mat(0xb01e2e,0.6),0,1.5,0.3,inner);       /* tie */
    box(0.16,0.7,0.04,topMat,-0.24,1.54,0.27,inner).rotation.z=0.18;
    box(0.16,0.7,0.04,topMat,0.24,1.54,0.27,inner).rotation.z=-0.18;
  }else if(o.tee&&!outfit){
    box(0.4,0.3,0.03,mat(0x8a9cff,0.7),0,1.55,0.28,inner);       /* tee print */
  }else if(!o.tee){
    box(0.5,0.3,0.1,topMat,0,1.16,0.27,inner);                    /* hoodie pocket */
    var hood=part(new THREE.TorusGeometry(0.27,0.12,8,16),topMat,0,1.94,-0.14);
    hood.rotation.x=1.15;
  }
  if(outfit){
    /* big front print: logo + name across the chest (a suit wears it
       as a smaller emblem on the chest instead) */
    var printSize=o.suit?0.34:0.52;
    var printMesh=new THREE.Mesh(new THREE.PlaneGeometry(printSize,printSize),
      new THREE.MeshBasicMaterial({map:outfitPrintTex(o.outfit),
        transparent:true,toneMapped:false}));
    if(o.suit)printMesh.position.set(-0.25,1.66,0.31);
    else{printMesh.position.set(0,1.58,0.30);printMesh.rotation.x=-0.05;}
    inner.add(printMesh);
  }
  part(new THREE.CylinderGeometry(0.11,0.13,0.24,10),skinMat,0,2.02,0);
  var head=part(new THREE.SphereGeometry(0.31,20,16),skinMat,0,2.32,0);
  head.scale.set(0.92*(o.slim?0.86:1),o.longFace?1.2:1.05,0.98);
  var hair=part(new THREE.SphereGeometry(0.325,20,14),hairMat,0,o.longFace?2.46:2.42,-0.045);
  hair.scale.set(0.95,0.88,1.0);
  if(o.hairStyle==='long'){
    var back=box(0.52,0.72,0.16,hairMat,0,2.14,-0.24,inner);
    back.rotation.x=0.08;
  }else if(o.hairStyle==='cap'){
    var capTop=part(new THREE.SphereGeometry(0.34,16,10),mat(o.cap||0x1e5631,0.8),0,2.5,0);
    capTop.scale.set(1,0.55,1);
    box(0.44,0.05,0.34,mat(o.cap||0x1e5631,0.8),0,2.48,0.38,inner);
  }else{
    var fringe=part(new THREE.SphereGeometry(0.3,16,10),hairMat,0,2.52,0.1);
    fringe.scale.set(0.92,0.45,0.85);
  }
  var eyeGlows=[];
  [-0.115,0.115].forEach(function(x){
    var ex=x*(o.slim?0.86:1);
    var eye=new THREE.Mesh(new THREE.SphereGeometry(o.laserEyes?0.052:0.042,10,8),
      new THREE.MeshBasicMaterial({color:o.laserEyes?0xff1a1a:0x1a120c}));
    eye.position.set(ex,2.37,0.275);inner.add(eye);
    if(o.laserEyes){
      /* just the pupil glowing — no beam, unlike the player's */
      var halo=glowSprite(0xff2233,0.3,0.65);
      halo.position.set(ex,2.37,0.31);inner.add(halo);
      eyeGlows.push(halo);
    }
  });
  var nose=part(new THREE.ConeGeometry(0.05,0.15,8),skinMat,0,2.27,0.31);
  nose.rotation.x=Math.PI/2.3;
  box(0.15,0.032,0.03,mat(0x7a4632,0.7),0,o.longFace?2.08:2.13,0.29,inner);
  function arm(side){
    var pivot=new THREE.Group();pivot.position.set(0.44*width*side,1.84,0);inner.add(pivot);
    var sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(o.slim?0.1:0.125,0.52,4,10),topMat);
    sleeve.position.y=-0.36;sleeve.castShadow=true;pivot.add(sleeve);
    var hand=new THREE.Mesh(new THREE.SphereGeometry(0.105,10,8),skinMat);
    hand.position.y=-0.84;hand.scale.set(0.85,1.15,0.9);pivot.add(hand);
    pivot.rotation.z=0.1*side;
    return pivot;
  }
  function leg(side){
    var pivot=new THREE.Group();pivot.position.set(0.19*side,0.98,0);inner.add(pivot);
    var thigh=new THREE.Mesh(new THREE.CapsuleGeometry(0.16,0.5,4,10),pantsMat);
    thigh.position.y=-0.42;thigh.castShadow=true;pivot.add(thigh);
    var shoeGeo=(THREE.RoundedBoxGeometry)?
      new THREE.RoundedBoxGeometry(0.24,0.15,0.46,2,0.06):boxGeo;
    var shoe=new THREE.Mesh(shoeGeo,o.suit?M.black:M.shoe);
    if(!THREE.RoundedBoxGeometry)shoe.scale.set(0.24,0.15,0.46);
    shoe.position.set(0,-0.9,0.09);shoe.castShadow=true;pivot.add(shoe);
    return pivot;
  }
  return {group:group,inner:inner,armL:arm(-1),armR:arm(1),legL:leg(-1),legR:leg(1),head:head,eyeGlows:eyeGlows};
}

/* NPC names + lines follow the language switch (internal keys stay Korean) */
var NAME_I18N={
'홀더민수':{us:'Holder Minsu',jp:'ホルダーミンス'},'차트요정 지아':{us:'Chart Fairy Jia',jp:'チャート妖精ジア'},
'김사토시':{us:'Kim Satoshi',jp:'キム・サトシ'},'문레이서':{us:'Moon Racer',jp:'ムーンレーサー'},
'마이클 세일러':{us:'Michael Saylor',jp:'マイケル・セイラー'},'비탈릭 부테린':{us:'Vitalik Buterin',jp:'ヴィタリック・ブテリン'},
'홀더갑':{us:'Holder A',jp:'ホルダー甲'},'홀더을':{us:'Holder B',jp:'ホルダー乙'},'홀더병':{us:'Holder C',jp:'ホルダー丙'},
'관중석':{us:'Grandstand',jp:'観客席'},'경마장':{us:'Racetrack',jp:'競馬場'}};
function nameI18n(n){var m=NAME_I18N[n];return (m&&m[LANG])||n;}
var LINE_I18N={
'전광판 가격 봤어요? 크게 떠서 보기 좋네요':{us:'Seen the billboard prices? Nice and big',jp:'掲示板の価格見ました? 大きくて見やすいですね'},
'휴일에도 코인은 24시간 돌아가죠':{us:'Crypto trades 24h, holidays too',jp:'休日も暗号資産は24時間動きますね'},
'사토시 몇 개 모으셨어요?':{us:'How many sats have you found?',jp:'サトシ何個集めましたか?'},
'레이저 아이즈 멋진데요':{us:'Nice laser eyes',jp:'レーザーアイズかっこいいですね'},
'가격이 번쩍이면 움직였다는 뜻이에요':{us:'A flash means the price just moved',jp:'価格が光ったら動いた合図です'},
'등락률이 크면 전광판 색부터 달라져요':{us:'Big moves change the board color first',jp:'変動が大きいと掲示板の色が変わります'},
'ALT 골목 전광판도 실시간이에요':{us:'The ALT alley boards are live too',jp:'ALT路地の掲示板もリアルタイムです'},
'경마장에서 우승자 맞춰보세요':{us:'Try calling the winner at the racetrack',jp:'競馬場で勝者を当ててみてください'},
'21,000,000개. 그 이상은 없어요':{us:'21,000,000. There will never be more',jp:'21,000,000個。それ以上はありません'},
'북쪽 숭배방 가보셨어요? 촛불이 켜져 있어요':{us:'Been to the worship hall up north? Candles are lit',jp:'北の崇拝ルーム行きましたか? ろうそくが灯ってます'},
'채굴장 팬 소리가 여기까지 들리네요':{us:'You can hear the mining fans from here',jp:'マイニング場のファンの音がここまで聞こえます'},
'TO THE MOON 간판 봤어요?':{us:'Seen the TO THE MOON sign?',jp:'TO THE MOONの看板見ましたか?'},
'경마장 BTC 말이 제일 빠르던데요':{us:'The BTC horse looks fastest at the track',jp:'競馬場のBTC馬が一番速そうでした'},
'투더문 가즈아':{us:'To the moon, lets go!',jp:'月へ行こう!'},
'전광판 가격이 4초마다 바뀌네요':{us:'Board prices update every 4 seconds',jp:'掲示板の価格は4秒ごとに変わりますね'},
'비트코인은 디지털 에너지입니다':{us:'Bitcoin is digital energy',jp:'ビットコインはデジタルエネルギーです'},
'HODL. 그게 전부입니다':{us:'HODL. That is all',jp:'HODL。それが全てです'},
'숭배방의 황금 동전, 보셨습니까':{us:'Have you seen the golden coin in the hall?',jp:'崇拝ルームの金のコイン、見ましたか'},
'변동성은 대가입니다. 흔들리지 마세요':{us:'Volatility is the price. Do not flinch',jp:'ボラティリティは対価です。ぶれないでください'},
'확장성, 보안, 탈중앙화. 셋 다 잡아야죠':{us:'Scalability, security, decentralization. Need all three',jp:'拡張性、セキュリティ、分散化。全部必要です'},
'ALT 골목에 볼 게 많더군요':{us:'Plenty to see in ALT alley',jp:'ALT路地は見どころが多いですね'},
'수학이 거짓말을 하진 않죠':{us:'Math does not lie',jp:'数学は嘘をつきません'},
'가격보다 프로토콜을 보세요':{us:'Watch the protocol, not the price',jp:'価格よりプロトコルを見てください'},
'투더문…':{us:'To the moon…',jp:'月へ…'},
'안녕하세요! 전광판 가격 보면서 사토시 모아보세요':{us:'Hi! Watch the board prices and collect sats',jp:'こんにちは! 掲示板の価格を見ながらサトシを集めてください'},
'오, 좋은데요?':{us:'Oh, nice!',jp:'お、いいですね!'},
'ㅋㅋ 인정합니다':{us:'lol, fair enough',jp:'笑、認めます'},
'전광판 가격 한번 보세요':{us:'Check the board price',jp:'掲示板の価格を見てください'},
'경마장도 가보세요, 재밌어요':{us:'Try the racetrack too, it is fun',jp:'競馬場も行ってみてください、楽しいです'},
'가즈아!':{us:'Lets go!',jp:'行こう!'},'선두 바뀌었다!':{us:'Lead change!',jp:'先頭が変わった!'},
'BTC 말 달려라!':{us:'Run, BTC horse!',jp:'BTC馬、走れ!'},'결승선 보인다!':{us:'I can see the finish!',jp:'ゴールが見える!'},
'우와아아!':{us:'Woooo!',jp:'うわああ!'}};
function lineI18n(t){var m=LINE_I18N[t];return (m&&m[LANG])||t;}
var npcs=[];
function addNPC(cfg){
  var fig=makeFigure(cfg.look);
  fig.group.position.set(cfg.x,0,cfg.z);
  fig.group.rotation.y=cfg.heading||0;
  scene.add(fig.group);
  var plate=makeNameplate(cfg.name,cfg.plateColor);
  plate.position.y=cfg.kneel?2.45:3.05;fig.group.add(plate);
  var bubble=makeBubble();
  bubble.sprite.position.y=cfg.kneel?3.35:3.95;fig.group.add(bubble.sprite);
  var npc={name:cfg.name,fig:fig,group:fig.group,home:new THREE.Vector3(cfg.x,0,cfg.z),
    target:new THREE.Vector3(cfg.x,0,cfg.z),heading:cfg.heading||0,
    wait:2+Math.random()*4,phase:Math.random()*6.28,lines:cfg.lines||[],plate:plate,
    wander:!!cfg.wander,kneel:!!cfg.kneel,celeb:!!cfg.celeb,bubble:bubble,talkTimer:0};
  if(cfg.kneel){
    fig.inner.position.y=-0.44;
    fig.inner.rotation.x=0.2;
    fig.legL.rotation.x=2.35;fig.legR.rotation.x=2.35;
    fig.armL.rotation.x=-2.45;fig.armR.rotation.x=-2.45;
  }
  npcs.push(npc);return npc;
}
addNPC({name:'홀더민수',x:-6,z:9,heading:0.6,wander:true,plateColor:'#37c8ff',
  look:{outfit:'BTC',hairStyle:'cap',cap:0x141a2e},
  lines:['전광판 가격 봤어요? 크게 떠서 보기 좋네요','휴일에도 코인은 24시간 돌아가죠','사토시 몇 개 모으셨어요?','레이저 아이즈 멋진데요']});
addNPC({name:'차트요정 지아',x:8,z:10,heading:-0.8,wander:true,plateColor:'#ff3d8a',
  look:{outfit:'SOL',skin:0xe0aa7e,hair:0x2a1a12,hairStyle:'long'},
  lines:['가격이 번쩍이면 움직였다는 뜻이에요','등락률이 크면 전광판 색부터 달라져요','ALT 골목 전광판도 실시간이에요','경마장에서 우승자 맞춰보세요']});
addNPC({name:'김사토시',x:-13,z:-11,heading:1.2,wander:true,plateColor:'#3ddc84',
  look:{outfit:'BTC',laserEyes:true,hairStyle:'cap',cap:0xf7931a},
  lines:['21,000,000개. 그 이상은 없어요','북쪽 숭배방 가보셨어요? 촛불이 켜져 있어요','채굴장 팬 소리가 여기까지 들리네요','HODL']});
addNPC({name:'문레이서',x:14,z:3,heading:-1.4,wander:true,plateColor:'#b06bff',
  look:{outfit:'MSTU',skin:0xb87a52,hairStyle:'short'},
  lines:['TO THE MOON 간판 봤어요?','경마장 BTC 말이 제일 빠르던데요','투더문 가즈아','전광판 가격이 4초마다 바뀌네요']});
addNPC({name:'마이클 세일러',x:6.5,z:-24.5,heading:0,celeb:true,plateColor:'#ffd23c',
  look:{outfit:'BTC',laserEyes:true,top:0x1c2a4a,pants:0x1c2a4a,skin:0xd9a077,hair:0x9a9a9a,hairStyle:'short',suit:true,broad:true},
  lines:['비트코인은 디지털 에너지입니다','HODL. 그게 전부입니다','숭배방의 황금 동전, 보셨습니까','변동성은 대가입니다. 흔들리지 마세요']});
addNPC({name:'비탈릭 부테린',x:10.5,z:15,heading:-1.1,celeb:true,plateColor:'#8a9cff',
  look:{outfit:'ETH',pants:0x3a4a6b,skin:0xe8c39a,hair:0x4a3421,hairStyle:'long',tee:true,slim:true,longFace:true},
  lines:['확장성, 보안, 탈중앙화. 셋 다 잡아야죠','ALT 골목에 볼 게 많더군요','수학이 거짓말을 하진 않죠','가격보다 프로토콜을 보세요']});
[['홀더갑',-2.2,-41],['홀더을',0,-39.6],['홀더병',2.2,-41]].forEach(function(w,i){
  addNPC({name:w[0],x:w[1],z:w[2],heading:Math.PI,kneel:true,plateColor:'#ffd23c',
    look:{outfit:['BTC','MSTU','BTC'][i],hairStyle:'short'},
    lines:['HODL…','21,000,000…','투더문…','₿…']});
});
var playerName='게스트';
var playerPlate=makeNameplate(playerName,'#f7931a');
playerPlate.position.y=3.08;player.add(playerPlate);
var playerBubble=makeBubble();
playerBubble.sprite.position.y=3.85;player.add(playerBubble.sprite);

function updateNPCs(dt,t){
  npcs.forEach(function(n){
    n.talkTimer=Math.max(0,n.talkTimer-dt);
    var ndx=P.pos.x-n.group.position.x,ndz=P.pos.z-n.group.position.z;
    if(ndx*ndx+ndz*ndz>2304)return; /* >48 away: frozen until you approach */
    if(n.fig.eyeGlows&&n.fig.eyeGlows.length&&ndx*ndx+ndz*ndz<576){
      var pulse=reduceMotion?0.65:(0.5+0.3*Math.sin(t*3.2+n.phase));
      n.fig.eyeGlows.forEach(function(h){
        h.material.opacity=pulse;
        var hs=0.3*(0.85+pulse*0.4);h.scale.set(hs,hs,1);
      });
    }
    if(n.kneel){
      if(!reduceMotion){
        n.fig.inner.rotation.x=0.2+Math.sin(t*1.15+n.phase)*0.08;
        n.fig.armL.rotation.x=-2.45+Math.sin(t*1.15+n.phase)*0.16;
        n.fig.armR.rotation.x=-2.45+Math.sin(t*1.15+n.phase+0.4)*0.16;
      }
      return;
    }
    var moving=false;
    if(n.wander){
      n.wait-=dt;
      var dx=n.target.x-n.group.position.x,dz=n.target.z-n.group.position.z;
      var dist=Math.hypot(dx,dz);
      if(n.wait<=0&&dist>0.4){
        moving=true;
        var sp=1.35*dt;
        n.group.position.x+=dx/dist*Math.min(sp,dist);
        n.group.position.z+=dz/dist*Math.min(sp,dist);
        var targetHeading=Math.atan2(dx,dz);
        var diff=((targetHeading-n.heading+Math.PI*3)%(Math.PI*2))-Math.PI;
        n.heading+=diff*Math.min(1,dt*6);
      }else if(dist<=0.4&&n.wait<=0){
        n.wait=2.5+Math.random()*4;
        for(var tries=0;tries<8;tries++){
          var tx=n.home.x+(Math.random()-0.5)*13,tz=n.home.z+(Math.random()-0.5)*13;
          tx=Math.max(-25,Math.min(25,tx));tz=Math.max(-25,Math.min(25,tz));
          if(Math.hypot(tx,tz+6)<6)continue;
          n.target.set(tx,0,tz);break;
        }
      }
    }else if(n.celeb){
      var pdx=P.pos.x-n.group.position.x,pdz=P.pos.z-n.group.position.z;
      if(Math.hypot(pdx,pdz)<8){
        var ph=Math.atan2(pdx,pdz);
        var pdiff=((ph-n.heading+Math.PI*3)%(Math.PI*2))-Math.PI;
        n.heading+=pdiff*Math.min(1,dt*3);
      }
    }
    n.group.rotation.y=n.heading;
    var swing=moving?Math.sin(t*8+n.phase)*0.6:Math.sin(t*1.6+n.phase)*0.06;
    var raise=n.talkTimer>0?-0.9:0;
    n.fig.armL.rotation.x+=((swing+raise)-n.fig.armL.rotation.x)*Math.min(1,dt*8);
    n.fig.armR.rotation.x+=((-swing+raise)-n.fig.armR.rotation.x)*Math.min(1,dt*8);
    n.fig.legL.rotation.x=moving?-swing*0.85:0;
    n.fig.legR.rotation.x=moving?swing*0.85:0;
    n.fig.inner.position.y=(moving&&!reduceMotion)?Math.abs(Math.sin(t*8+n.phase))*0.05:0;
  });
}

/* ---------- chat log + input ---------- */
var chatLogEl=document.getElementById('chatLog');
var chatFormEl=document.getElementById('chatForm');
var chatInputEl=document.getElementById('chatInput');
function addChat(name,text,cls){
  var row=document.createElement('div');
  row.className='chatMsg'+(cls?' '+cls:'');
  var b=document.createElement('b');b.textContent=name;
  var span=document.createElement('span');span.textContent=text;
  row.appendChild(b);row.appendChild(span);
  chatLogEl.appendChild(row);
  while(chatLogEl.children.length>4)chatLogEl.removeChild(chatLogEl.firstChild);
}
function npcSay(npc,text){
  text=lineI18n(text);
  addChat(nameI18n(npc.name),text,'npc');
  npc.bubble.show(text);
  npc.talkTimer=2.2;
}
function dynamicLine(){
  var btc=coinBySym.BTC;
  if(btc.price!=null&&Math.random()<0.4){
    return L('BTC 지금 ','BTC is now ','BTCは今 ')+curSym()+fmtPrice(btc.price)+
      (btc.chgRate==null?'':' ('+fmtChg(btc.chgRate)+')')+L(' 예요','','です');
  }
  return null;
}
var raceCrowdLines=['가즈아!','선두 바뀌었다!','BTC 말 달려라!','결승선 보인다!','우와아아!'];
var enteredStreet=false;
function npcChatLoop(){
  setTimeout(npcChatLoop,6500+Math.random()*6000);
  if(document.hidden||!enteredStreet)return;
  var zone=zoneOf(P.pos.x,P.pos.z);
  if(zone==='race'&&race.state==='racing'&&Math.random()<0.55){
    addChat(nameI18n('관중석'),lineI18n(raceCrowdLines[Math.floor(Math.random()*raceCrowdLines.length)]),'npc');
    return;
  }
  var pool=npcs.filter(function(n){
    if(zone==='temple')return n.kneel||n.name==='마이클 세일러';
    return !n.kneel;
  });
  var npc=pool[Math.floor(Math.random()*pool.length)];
  var line=(!npc.kneel&&dynamicLine())||
    npc.lines[Math.floor(Math.random()*npc.lines.length)];
  npcSay(npc,line);
}
(function greetWhenEntered(){
  if(!enteredStreet){setTimeout(greetWhenEntered,1200);return;}
  setTimeout(function(){
    npcSay(npcs[0],'안녕하세요! 전광판 가격 보면서 사토시 모아보세요');
    setTimeout(npcChatLoop,5000);
  },900);
})();
var npcReplies=['오, 좋은데요?','ㅋㅋ 인정합니다','전광판 가격 한번 보세요','투더문 가즈아','사토시 몇 개 모으셨어요?','경마장도 가보세요, 재밌어요'];
chatFormEl.addEventListener('submit',function(e){
  e.preventDefault();
  var text=chatInputEl.value.trim();
  if(!text)return;
  chatInputEl.value='';
  addChat(playerName,text,'me');
  playerBubble.show(text);
  if(!mpSend({t:'chat',text:text})){
    if(Math.random()<0.45){
    setTimeout(function(){
      var zone=zoneOf(P.pos.x,P.pos.z);
      var pool=npcs.filter(function(n){return zone==='temple'?n.kneel:!n.kneel;});
      var npc=pool[Math.floor(Math.random()*pool.length)];
      npcSay(npc,npc.kneel?npc.lines[Math.floor(Math.random()*npc.lines.length)]:
        npcReplies[Math.floor(Math.random()*npcReplies.length)]);
    },1300+Math.random()*1100);
    }
  }
});
chatInputEl.addEventListener('focus',function(){keys={};joyReset();});

/* race pick buttons */
(function(){
  var picksEl=document.getElementById('racePicks');
  RACERS_DEF.forEach(function(def){
    var btn=document.createElement('button');
    btn.type='button';btn.className='racePick';btn.textContent=def.sym;
    btn.style.borderColor=def.color;
    btn.addEventListener('click',function(){
      race.pick=def.sym;
      picksEl.querySelectorAll('.racePick').forEach(function(b){
        b.classList.toggle('picked',b.textContent===def.sym);
      });
      showToast(def.sym+L(' 응원 시작!',' it is!',' を応援!')+'<small>'+L('우승하면 알려드릴게요','We will tell you if it wins','優勝したらお知らせします')+'</small>');
      addChat(playerName,def.sym+L(' 가즈아!',' lets go!',' 行こう!'),'me');
      playerBubble.show(def.sym+L(' 가즈아!',' lets go!',' 行こう!'));
      drawRaceBoard();
    });
    picksEl.appendChild(btn);
  });
})();




/* ================= theme music: 4 tracks (all synthesized in-page) =================
   No external media and no YouTube iframe: every track is generated with
   the Web Audio API on tap, so nothing loads until a button is pressed and
   the page never navigates away or requests a third-party player. */
var TRACK_DEFS={
  goingup:{label:'♪ Going Up',bpm:112,style:'up',
    roots:[130.81,146.83,174.61,196],
    chords:[[261.63,329.63,392],[293.66,369.99,440],[349.23,440,523.25],[392,493.88,587.33]]},
  forever:{label:'♪ Forever, Laura',bpm:96,style:'house',
    roots:[110,123.47,130.81,98],
    chords:[[220,261.63,329.63],[246.94,293.66,369.99],[261.63,329.63,392],[196,246.94,293.66]]},
  poor:{label:'♪ We Call Them Poor',bpm:104,style:'house',
    roots:[98,110,123.47,87.31],
    chords:[[196,246.94,293.66],[220,261.63,329.63],[246.94,293.66,369.99],[174.61,220,261.63]]},
  worship:{label:'♪ 숭배방',bpm:72,style:'drone',
    roots:[65.41,55,87.31,98],
    chords:[[261.63,329.63,493.88],[220,261.63,392],[174.61,220,329.63],[196,246.94,293.66]]}
};
var audioCtx=null,masterGain=null,noiseBuf=null,delaySend=null;
var musicOn=false,ytOn=false,currentTrack=null,schedTimer=null,nextStepTime=0,stepIdx=0;
function ensureAudio(){
  if(audioCtx){if(audioCtx.state==='suspended')audioCtx.resume();return;}
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  audioCtx=new AC();
  masterGain=audioCtx.createGain();masterGain.gain.value=0.5;
  masterGain.connect(audioCtx.destination);
  var len=audioCtx.sampleRate*0.5;
  noiseBuf=audioCtx.createBuffer(1,len,audioCtx.sampleRate);
  var d=noiseBuf.getChannelData(0);
  for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
  var delay=audioCtx.createDelay(1);delay.delayTime.value=0.27;
  var fb=audioCtx.createGain();fb.gain.value=0.28;
  var wet=audioCtx.createGain();wet.gain.value=0.16;
  delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(masterGain);
  delaySend=delay;
}
function envGain(t,peak,decay){
  var g=audioCtx.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(peak,t+0.008);
  g.gain.exponentialRampToValueAtTime(0.0001,t+decay);
  g.connect(masterGain);return g;
}
function kick(t,vol){
  var o=audioCtx.createOscillator(),g=envGain(t,vol||0.5,0.26);
  o.type='sine';
  o.frequency.setValueAtTime(150,t);
  o.frequency.exponentialRampToValueAtTime(44,t+0.12);
  o.connect(g);o.start(t);o.stop(t+0.3);
}
function hat(t,open,vol){
  var src=audioCtx.createBufferSource();src.buffer=noiseBuf;
  var f=audioCtx.createBiquadFilter();f.type='highpass';f.frequency.value=7200;
  var g=envGain(t,vol||0.1,open?0.2:0.05);
  src.connect(f);f.connect(g);src.start(t);src.stop(t+0.25);
}
function snare(t,vol){
  var src=audioCtx.createBufferSource();src.buffer=noiseBuf;
  var f=audioCtx.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=0.8;
  var g=envGain(t,vol||0.2,0.16);
  src.connect(f);f.connect(g);src.start(t);src.stop(t+0.2);
}
function bassNote(t,freq,wave,dur,vol){
  var o=audioCtx.createOscillator(),f=audioCtx.createBiquadFilter();
  var g=envGain(t,vol||0.26,dur);
  o.type=wave;o.frequency.value=freq;
  f.type='lowpass';f.frequency.value=720;
  o.connect(f);f.connect(g);o.start(t);o.stop(t+dur+0.05);
}
function pluck(t,freq,wave,vol){
  var o=audioCtx.createOscillator(),g=envGain(t,vol||0.15,0.32);
  o.type=wave||'triangle';o.frequency.value=freq;
  o.connect(g);
  if(delaySend){var send=audioCtx.createGain();send.gain.value=0.5;
    o.connect(send);send.connect(delaySend);}
  o.start(t);o.stop(t+0.4);
}
function pad(t,freqs,dur,vol){
  freqs.forEach(function(fr){
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type='sine';o.frequency.value=fr;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol||0.045,t+dur*0.3);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(masterGain);
    o.start(t);o.stop(t+dur+0.05);
  });
}
function scheduleStep(step,t){
  var tr=TRACK_DEFS[currentTrack];if(!tr)return;
  var bar=Math.floor(step/16)%4,s16=step%16;
  var root=tr.roots[bar],chord=tr.chords[bar];
  var stepDur=60/tr.bpm/4;
  if(tr.style==='drone'){
    /* 숭배방: 느린 저음 드론 + 종소리 */
    if(s16===0||s16===10)kick(t,0.24);
    if(s16===0){pad(t,chord,stepDur*16,0.06);bassNote(t,root,'sine',stepDur*7,0.3);}
    if(s16===8)bassNote(t,root*1.5,'sine',stepDur*6,0.22);
    if(s16===0||s16===3||s16===6||s16===11)
      pluck(t,chord[[0,2,1,2][[0,3,6,11].indexOf(s16)]]*2,'sine',0.13);
    return;
  }
  if(tr.style==='up'){
    /* Going Up: 계단식 상승 아르페지오 */
    if(s16===0||s16===8)kick(t,0.34);
    if(s16===4||s16===12)snare(t,0.14);
    if(s16%2===1)hat(t,false,0.05);
    if(s16%4===0)bassNote(t,root*(s16===12?1.5:1),'triangle',stepDur*3.4,0.24);
    var arp=[0,1,2,1, 0,1,2,3, 2,1,0,1, 2,3,4,5];
    var note=chord[arp[s16]%3]*(arp[s16]>=3?2:1)*(s16>=8&&s16<12?1:1);
    pluck(t,note,'triangle',0.11);
    if(s16===0)pad(t,chord,stepDur*16,0.035);
    return;
  }
  /* house tracks (Forever, Laura / We Call Them Poor) */
  if(s16%4===0)kick(t,0.32);
  if(s16===4||s16===12)snare(t,0.16);
  if(s16%4===2)hat(t,true,0.07); else if(s16%2===1)hat(t,false,0.035);
  if(s16%4===0)bassNote(t,root,'sawtooth',stepDur*2.6,0.2);
  if(s16===6||s16===14)bassNote(t,root*1.5,'sawtooth',stepDur*1.4,0.14);
  if(s16===0)pad(t,chord,stepDur*16,0.045);
  var mel=[0,2,1,2, 0,2,1,2, 0,2,1,3, 2,1,2,1];
  if(s16%2===0)pluck(t,chord[mel[s16]%3]*2,'sine',0.1);
}
function schedulerTick(){
  var tr=TRACK_DEFS[currentTrack];if(!tr)return;
  var stepDur=60/tr.bpm/4;
  while(nextStepTime<audioCtx.currentTime+0.18){
    scheduleStep(stepIdx,nextStepTime);
    nextStepTime+=stepDur;
    stepIdx=(stepIdx+1)%64;
  }
}
function stopSynth(){
  musicOn=false;
  if(schedTimer){clearInterval(schedTimer);schedTimer=null;}
}
function stopYouTube(){
  ytOn=false;
  var wrap=document.getElementById('ytWrap');
  var box=document.getElementById('ytFrameBox');
  if(box)box.innerHTML='';
  if(wrap)wrap.hidden=true;
}
function startTrack(id){
  if(!TRACK_DEFS[id])return;
  stopYouTube();
  ensureAudio();if(!audioCtx)return;
  currentTrack=id;musicOn=true;
  if(schedTimer)clearInterval(schedTimer);
  stepIdx=0;nextStepTime=audioCtx.currentTime+0.06;
  schedulerTick();
  schedTimer=setInterval(schedulerTick,90);
  var titleEl=document.getElementById('ytTitle');
  if(titleEl)titleEl.textContent=TRACK_DEFS[id].label;
  syncSoundBtn();
}
function stopMusic(){
  stopSynth();stopYouTube();
  syncSoundBtn();
}
function syncSoundBtn(){
  var b=document.getElementById('soundBtn');
  if(!b)return;
  var on=musicOn||ytOn;
  b.classList.toggle('on',on);
  b.setAttribute('aria-pressed',on?'true':'false');
  b.innerHTML=(on?'🔊 ':'🔇 ')+'<span>'+I18N[LANG][on?'soundOn':'soundOff']+'</span>';
  document.querySelectorAll('.trackBtn').forEach(function(tb){
    var id=tb.getAttribute('data-track');
    tb.classList.toggle('on',id===currentTrack&&(musicOn||ytOn));
  });
}
document.getElementById('soundBtn').addEventListener('click',function(){
  if(musicOn||ytOn)stopMusic();
  else startTrack(currentTrack||'goingup');
});
document.querySelectorAll('.trackBtn').forEach(function(tb){
  tb.addEventListener('click',function(){
    var id=tb.getAttribute('data-track');
    if(id===currentTrack&&(musicOn||ytOn))stopMusic(); /* tap again to stop */
    else startTrack(id);
  });
});
var ytStopBtnEl=document.getElementById('ytStopBtn');if(ytStopBtnEl)ytStopBtnEl.addEventListener('click',function(){stopMusic();});

/* ================= HUD wiring ================= */
var countNum=document.getElementById('countNum');
var toast=document.getElementById('toast'),toastTimer=0;
var found=0;
function showToast(html){
  toast.innerHTML=html;toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toast.classList.remove('show');},2400);
}
var helpWrap=document.getElementById('helpWrap'),doneWrap=document.getElementById('doneWrap');
var entryWrap=document.getElementById('entryWrap');
var idInputEl=document.getElementById('idInput');
function escHtml(t){
  return String(t).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function enterStreet(name){
  playerName=(name||'').trim()||L('게스트','Guest','ゲスト');
  playerPlate.userData.setText(playerName);
  entryWrap.classList.remove('open');
  enteredStreet=true;
  try{localStorage.setItem('plaza.nick',playerName);}catch(e){}
  /* 같은 자리(0,15)에 겹쳐 서지 않도록 입장할 때 살짝 흩어 놓습니다 */
  P.pos.x=Math.round((Math.random()-0.5)*3.2*10)/10;
  P.pos.z=Math.round((15+(Math.random()-0.5)*2.4)*10)/10;
  mpEnter(playerName);
  showToast(escHtml(playerName)+L('님, 환영해요!',', welcome!','さん、ようこそ!')+
    '<small>'+L('왼쪽 조이스틱으로 움직여요 · 시점은 위쪽 큰 버튼','Move with the left joystick · camera up top','左ジョイスティックで移動 · 視点は上のボタン')+'</small>');
}
document.getElementById('guestBtn').addEventListener('click',function(){enterStreet(L('게스트','Guest','ゲスト'));});
document.getElementById('makeIdBtn').addEventListener('click',function(){
  document.getElementById('entryChoices').style.display='none';
  document.getElementById('idForm').classList.add('open');
  setTimeout(function(){idInputEl.focus();},60);
});
document.getElementById('idBackBtn').addEventListener('click',function(){
  document.getElementById('idForm').classList.remove('open');
  document.getElementById('entryChoices').style.display='';
});
document.getElementById('idForm').addEventListener('submit',function(e){
  e.preventDefault();
  var name=idInputEl.value.trim();
  if(!name){
    document.getElementById('idHint').classList.add('show');
    idInputEl.focus();
    return;
  }
  enterStreet(name);
});
document.getElementById('startBtn').addEventListener('click',function(){helpWrap.classList.remove('open');});
/* ---------- donation: Tonation link (https://tonation.me/tonate/hodlplaza) ---------- */
var DONATE_URL='https://tonation.me/tonate/hodlplaza';
var donateWrap=document.getElementById('donateWrap');
var donateBtnEl=document.getElementById('donateBtn');
var donateGoEl=document.getElementById('donateGo');
if(donateGoEl)donateGoEl.setAttribute('href',DONATE_URL);
if(donateBtnEl&&donateWrap)donateBtnEl.addEventListener('click',function(){
  donateWrap.classList.add('open');
});
document.getElementById('donateClose').addEventListener('click',function(){donateWrap.classList.remove('open');});
donateWrap.addEventListener('click',function(e){if(e.target===donateWrap)donateWrap.classList.remove('open');});
document.getElementById('donateCopy').addEventListener('click',function(){
  var done=function(){showToast(escHtml(L('후원 링크를 복사했어요','Donation link copied','寄付リンクをコピーしました')));};
  var fallback=function(){
    try{
      var ta=document.createElement('textarea');ta.value=DONATE_URL;
      ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
      ta.select();document.execCommand('copy');document.body.removeChild(ta);done();
    }catch(e){showToast(DONATE_URL);}
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(DONATE_URL).then(done,fallback);}
  else fallback();
});
document.getElementById('helpBtn').addEventListener('click',function(){helpWrap.classList.add('open');});
document.getElementById('keepBtn').addEventListener('click',function(){doneWrap.classList.remove('open');});
document.getElementById('againBtn').addEventListener('click',function(){
  doneWrap.classList.remove('open');
  found=0;countNum.textContent='0 / 12';
  sats.forEach(function(s){s.found=false;s.holder.visible=true;});
  showToast(L('사토시를 다시 숨겼어요','Sats hidden again','サトシをもう一度隠しました')+'<small>'+L('12개를 다시 모아보세요','Collect all 12 again','12個をもう一度集めてください')+'</small>');
});

/* ================= multiplayer: Cloudflare Worker /ws (방 배정 · 이동 · 채팅) =================
   같은 방(기본 정원 50명) 사람들의 위치·캐릭터·채팅을 실시간으로 주고받습니다.
   서버 프로토콜은 src/worker.js 의 Room Durable Object 와 같습니다:
   hello → welcome(players) · join · left · pos · chat · roomInfo · ping/pong */
var mp={ws:null,status:'idle',room:'',count:0,cap:50,selfId:null,want:false,tries:0,
  excluded:[],lastSent:0,lastX:0,lastZ:0,lastH:0,opened:false,pingAt:0};
var mpRemotes={};
var MP_OUTFITS=['BTC','MSTU','SOL','ETH','XRP','XLM','BTC','MSTU'];
var MP_HAIRSTYLES=['short','cap','long','short'];
var MP_SKINS=[0xc98a5e,0xe0aa7e,0xb87a52,0xe8c39a];
function round2(n){return Math.round(n*100)/100;}
function mpLookFromName(n){
  var h=2166136261;
  for(var i=0;i<n.length;i++){h^=n.charCodeAt(i);h=(h*16777619)>>>0;}
  return h%8;
}
function mpUrl(room){
  var proto=(location.protocol==='https:'?'wss:':'ws:');
  return proto+'//'+location.host+'/ws?room='+encodeURIComponent(room);
}
function mpChip(){
  var el=document.getElementById('roomChip');if(!el)return;
  if(mp.status==='online'&&mp.room)el.textContent=mp.room+' · '+(mp.count||1)+'/'+mp.cap;
  else if(mp.status==='connecting'||mp.status==='assigning')el.textContent=L('연결 중…','connecting…','接続中…');
  else if(mp.status==='solo')el.textContent=L('혼자 둘러보기','solo','ひとり散策');
  else el.textContent=L('다시 연결 중…','reconnecting…','再接続中…');
  el.classList.toggle('on',mp.status==='online');
}
function mpEnter(name){ if(mp.want)return; mp.want=true; mpAssign(); }
function mpAssign(){
  mp.status='assigning';mpChip();
  var ex=mp.excluded.length?'?exclude='+encodeURIComponent(mp.excluded.join(',')):'';
  fetchJson('api/rooms/assign'+ex,6000).then(function(j){
    if(!j||!j.ok)throw new Error('assign');
    if(j.capacity)mp.cap=j.capacity;
    mpOpen(j.room);
  }).catch(function(){
    mp.status='solo';mpChip();
    setTimeout(function(){if(mp.want&&!mp.ws)mpAssign();},5000);
  });
}
function mpOpen(room){
  if(mp.ws){try{mp.ws.onclose=null;mp.ws.close();}catch(e){} mp.ws=null;}
  var ws;
  try{ws=new WebSocket(mpUrl(room));}catch(e){mp.status='solo';mpChip();return;}
  mp.ws=ws;mp.status='connecting';mp.opened=false;mp.room=room;mpChip();
  ws.onopen=function(){
    mp.opened=true;mp.status='online';mp.tries=0;mp.room=room;
    mpSend({t:'hello',nickname:playerName,look:mpLookFromName(playerName),
      x:round2(P.pos.x),z:round2(P.pos.z),r:round2(P.heading)});
    mp.pingAt=Date.now();mpSend({t:'ping'});
    mpChip();
  };
  ws.onmessage=function(ev){
    var m;try{m=JSON.parse(ev.data);}catch(e){return;}
    mpOn(m);
  };
  ws.onclose=function(ev){
    var wasOpened=mp.opened;
    mp.ws=null;
    if(!mp.want){mp.status='idle';mpChip();return;}
    mpClearRemotes();
    if(!wasOpened&&room){ /* 방이 가득 차 연결이 거절된 경우 다음 방으로 */
      if(mp.excluded.indexOf(room)<0)mp.excluded.push(room);
      setTimeout(function(){if(mp.want&&!mp.ws)mpAssign();},300);
      return;
    }
    mp.status='reconnecting';mpChip();
    if(ev&&ev.code===4001)return;
    setTimeout(function(){if(mp.want&&!mp.ws)mpAssign();},Math.min(6000,800*Math.pow(1.6,Math.min(4,mp.tries++))));
  };
  ws.onerror=function(){};
}
function mpSend(o){
  if(!mp.ws||mp.ws.readyState!==1)return false;
  try{mp.ws.send(JSON.stringify(o));return true;}catch(e){return false;}
}
function mpCount(){
  var n=0;for(var k in mpRemotes)if(Object.prototype.hasOwnProperty.call(mpRemotes,k))n++;
  return n;
}
function mpClearRemotes(){for(var k in mpRemotes){if(Object.prototype.hasOwnProperty.call(mpRemotes,k))mpRemove(Number(k));}}
function mpAdd(pl){
  if(!pl||pl.id==null||mpRemotes[pl.id])return;
  var lookIdx=((pl.look|0)%8+8)%8;
  var fig=makeFigure({outfit:MP_OUTFITS[lookIdx],hairStyle:MP_HAIRSTYLES[lookIdx%4],skin:MP_SKINS[lookIdx%4]});
  fig.group.position.set(pl.x,groundHeightAt(pl.x,pl.z),pl.z);
  fig.group.rotation.y=pl.r||0;
  scene.add(fig.group);
  var plate=makeNameplate(pl.nick||'anon','#f7931a');
  plate.position.y=3.05;fig.group.add(plate);
  var bubble=makeBubble();
  bubble.sprite.position.y=3.95;fig.group.add(bubble.sprite);
  mpRemotes[pl.id]={id:pl.id,nick:pl.nick||'anon',fig:fig,group:fig.group,plate:plate,bubble:bubble,
    x:pl.x,z:pl.z,tx:pl.x,tz:pl.z,facing:pl.r||0,tf:pl.r||0,phase:Math.random()*6.28};
}
function mpRemove(id){
  var rp=mpRemotes[id];if(!rp)return;
  scene.remove(rp.group);
  delete mpRemotes[id];
}
function mpOn(m){
  if(m.t==='welcome'){
    mp.selfId=m.id;mp.room=m.room;mp.count=m.count;mp.cap=m.capacity||mp.cap;
    var keep={};
    (m.players||[]).forEach(function(pl){
      if(pl.id===mp.selfId)return;
      keep[pl.id]=1;
      if(!mpRemotes[pl.id])mpAdd(pl);
    });
    for(var k in mpRemotes){if(Object.prototype.hasOwnProperty.call(mpRemotes,k)&&!keep[k])mpRemove(Number(k));}
    mp.excluded=mp.excluded.filter(function(r){return r!==m.room;});
    mp.lastX=P.pos.x;mp.lastZ=P.pos.z;mp.lastH=P.heading;
    mpChip();
    return;
  }
  if(m.t==='join'&&m.p){
    if(m.p.id!==mp.selfId&&!mpRemotes[m.p.id])mpAdd(m.p);
    mp.count=mpCount()+1;mpChip();
    return;
  }
  if(m.t==='left'){
    mpRemove(m.id);
    mp.count=mpCount()+1;mpChip();
    return;
  }
  if(m.t==='pos'&&m.p){
    for(var i=0;i<m.p.length;i++){
      var row=m.p[i];
      if(row[0]===mp.selfId)continue;
      var rp=mpRemotes[row[0]];if(!rp)continue;
      rp.tx=row[1];rp.tz=row[2];rp.tf=row[3];
    }
    return;
  }
  if(m.t==='chat'){
    if(m.id===mp.selfId)return;
    var rc=mpRemotes[m.id];
    if(rc){rc.bubble.show(m.text);addChat(rc.nick,m.text,'other');}
    else addChat(m.nick||'?',m.text,'other');
    return;
  }
  if(m.t==='chatBlocked'){
    showToast(L('너무 빨라요. 잠깐 뒤에 보내 주세요','Too fast. Wait a moment','速すぎます。少しお待ちください'));
    return;
  }
  if(m.t==='roomInfo'){
    mp.count=m.count;mp.cap=m.capacity||mp.cap;mpChip();
    return;
  }
  if(m.t==='pong'){
    mp.rtt=Date.now()-(mp.pingAt||Date.now());
    return;
  }
}
function mpUpdate(dt,t){
  for(var k in mpRemotes){
    if(!Object.prototype.hasOwnProperty.call(mpRemotes,k))continue;
    var rp=mpRemotes[k];
    var dx=rp.tx-rp.x,dz=rp.tz-rp.z;
    var d=Math.hypot(dx,dz);
    var moving=d>0.06;
    var ease=Math.min(1,dt*7);
    rp.x+=dx*ease;rp.z+=dz*ease;
    rp.facing+=angleDiff(rp.tf,rp.facing)*Math.min(1,dt*9);
    if(moving)rp.phase+=dt*8;
    var bob=moving?Math.abs(Math.sin(rp.phase))*0.05:0;
    rp.group.position.set(rp.x,groundHeightAt(rp.x,rp.z)+bob,rp.z);
    rp.group.rotation.y=rp.facing;
    var sw=moving?Math.sin(rp.phase):0;
    rp.fig.legL.rotation.x=sw*0.45;rp.fig.legR.rotation.x=-sw*0.45;
    rp.fig.armL.rotation.x=-sw*0.4;rp.fig.armR.rotation.x=sw*0.4;
    rp.group.visible=Math.hypot(rp.x-P.pos.x,rp.z-P.pos.z)<90;
  }
}
function mpTick(now){
  if(!mp.ws||mp.ws.readyState!==1)return;
  if(now-mp.lastSent<100)return;
  var df=Math.abs(angleDiff(P.heading,mp.lastH));
  if(Math.abs(P.pos.x-mp.lastX)<0.03&&Math.abs(P.pos.z-mp.lastZ)<0.03&&df<0.05)return;
  mp.lastSent=now;mp.lastX=P.pos.x;mp.lastZ=P.pos.z;mp.lastH=P.heading;
  mpSend({t:'move',x:round2(P.pos.x),z:round2(P.pos.z),r:round2(P.heading)});
}
mpChip();

/* ================= input: joystick + look-drag + keys (multi-touch safe) ================= */
var joyVec={x:0,y:0},joyTarget={x:0,y:0},joyId=null,lookId=null,lastLook={x:0,y:0};
var joy=document.getElementById('joy'),knob=document.getElementById('knob');
function joyMove(e){
  var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  var dx=e.clientX-cx,dy=e.clientY-cy,max=r.width/2-8;
  var len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
  joyTarget.x=dx/max;joyTarget.y=dy/max;
}
function joyReset(){
  joyId=null;joyTarget.x=0;joyTarget.y=0;
  knob.style.transform='translate(-50%,-50%)';
}
joy.addEventListener('pointerdown',function(e){
  joyId=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e);e.preventDefault();
});
joy.addEventListener('pointermove',function(e){if(e.pointerId===joyId)joyMove(e);});
['pointerup','pointercancel'].forEach(function(t){
  joy.addEventListener(t,function(e){if(e.pointerId===joyId)joyReset();});
});

/* camera: follows behind the character by itself; dragging only looks
   around for a moment, then the view eases back to front-facing.
   mode 'third' = behind, front-fixed; 'free' = 360 orbit by drag;
   'first' = through their eyes, holding the light stick. */
var cam={yaw:0,pitch:0.42,dist:15.8,mode:'third',free:0,lookYaw:0,lookPitch:0};
function resetCam(){cam.yaw=P.heading+Math.PI;cam.pitch=0.42;cam.dist=15.8;cam.free=0;cam.lookYaw=0;cam.lookPitch=0;}
function angleDiff(a,b){return ((a-b+Math.PI*3)%(Math.PI*2))-Math.PI;}
var cvs=renderer.domElement;
var lookPointerType=null;
cvs.style.cursor='grab';
/* right-click is the heavy swing, never the browser menu */
stage.addEventListener('contextmenu',function(e){
  if(e.target!==chatInputEl&&e.target!==idInputEl)e.preventDefault();
});
cvs.addEventListener('pointerdown',function(e){
  if(lookId!==null)return;
  lookId=e.pointerId;lookPointerType=e.pointerType;
  lastLook.x=e.clientX;lastLook.y=e.clientY;
  try{cvs.setPointerCapture(e.pointerId);}catch(err){}
  if(e.pointerType==='mouse'){
    cvs.style.cursor='grabbing';
    /* click = swing, and dragging from that same press still turns
       the camera, so looking and swinging never fight each other */
    if(e.button===0)triggerSwing('light');
    else if(e.button===2)triggerSwing('heavy');
    if(e.button!==0)e.preventDefault();
  }
});
cvs.addEventListener('pointermove',function(e){
  if(e.pointerId!==lookId)return;
  var dx=e.clientX-lastLook.x,dy=e.clientY-lastLook.y;
  lastLook.x=e.clientX;lastLook.y=e.clientY;
  var mouse=lookPointerType==='mouse';
  if(cam.mode==='first'){
    if(mouse){
      /* PC FPS feel: dragging turns the character itself, unlimited,
         and the pitch you leave it at stays where you put it */
      P.heading-=dx*0.0028;
      cam.lookYaw=0;
      cam.lookPitch=Math.max(-0.68,Math.min(0.78,cam.lookPitch+dy*0.0023));
      cam.pitchHold=true;
    }else{
      cam.pitchHold=false;
      cam.lookYaw=Math.max(-1.25,Math.min(1.25,cam.lookYaw-dx*0.0021));
      cam.lookPitch=Math.max(-0.55,Math.min(0.65,cam.lookPitch+dy*0.0019));
    }
  }else{
    cam.yaw-=dx*0.0038;   /* 3rd-person sensitivity: unchanged */
    cam.pitch=Math.max(0.08,Math.min(1.15,cam.pitch+dy*0.0032));
  }
});
['pointerup','pointercancel'].forEach(function(t){
  cvs.addEventListener(t,function(e){
    if(e.pointerId===lookId){
      lookId=null;
      cvs.style.cursor='grab';
      /* front-fixed holds your mouse angle a good while before it
         eases back behind the character; touch holds briefly */
      cam.free=(lookPointerType==='mouse')?4:1.1;
      lookPointerType=null;
    }
  });
});
cvs.addEventListener('wheel',function(e){
  e.preventDefault();
  if(cam.mode!=='first')cam.dist=Math.max(8,Math.min(24,cam.dist+e.deltaY*0.014));
},{passive:false});

var keys={},runToggle=false;
window.addEventListener('keydown',function(e){
  if(document.activeElement===chatInputEl||document.activeElement===idInputEl){
    if(e.key==='Escape')chatInputEl.blur();
    return; /* typing in chat never moves the character */
  }
  keys[e.key.toLowerCase()]=true;
  if(e.key===' '){e.preventDefault();jump();}
  if(e.key.toLowerCase()==='l'&&!e.repeat)setLaser(!laserOn);
  if(e.key.toLowerCase()==='f'&&!e.repeat)triggerSwing('light');
  if(e.key.toLowerCase()==='g'&&!e.repeat)triggerSwing('heavy');
  if(e.key.toLowerCase()==='b'&&!e.repeat)toggleDance();
  if(['arrowup','arrowdown','arrowleft','arrowright'].indexOf(e.key.toLowerCase())>=0)e.preventDefault();
});
window.addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=false;});
window.addEventListener('blur',function(){keys={};joyReset();lookId=null;});

function jump(){if(P.grounded){P.vy=7.2;P.grounded=false;}}
var runBtn=document.getElementById('runBtn');
runBtn.addEventListener('click',function(){
  runToggle=!runToggle;
  runBtn.classList.toggle('on',runToggle);
  runBtn.setAttribute('aria-pressed',runToggle?'true':'false');
});
document.getElementById('jumpBtn').addEventListener('pointerdown',function(e){e.preventDefault();jump();});
document.getElementById('swingBtn').addEventListener('pointerdown',function(e){e.preventDefault();triggerSwing('light');});
document.getElementById('heavyBtn').addEventListener('pointerdown',function(e){e.preventDefault();triggerSwing('heavy');});
document.getElementById('danceBtn').addEventListener('pointerdown',function(e){e.preventDefault();toggleDance();});
var laserBtn=document.getElementById('laserBtn');
function setLaser(on){
  laserOn=on;
  laserBtn.classList.toggle('on',on);
  laserBtn.setAttribute('aria-pressed',on?'true':'false');
  showToast(on?L('레이저 아이즈 ON','Laser eyes ON','レーザーアイズ ON'):L('레이저 아이즈 OFF','Laser eyes OFF','レーザーアイズ OFF'));
}
laserBtn.addEventListener('click',function(){setLaser(!laserOn);});
var viewBtns=document.querySelectorAll('.viewBtn');
function setViewMode(mode){
  cam.mode=mode;
  cam.free=0;cam.lookYaw=0;cam.lookPitch=0;
  cam.eyeAngle=null;cam.eyePitch=0;cam.posSmooth=null;cam.targetSmooth=null;cam.pitchHold=false;
  if(mode==='third')resetCam();
  if(mode==='free'&&player.visible===false)resetCam();
  viewBtns.forEach(function(b){
    var on=b.getAttribute('data-view')===mode;
    b.classList.toggle('on',on);
    b.setAttribute('aria-pressed',on?'true':'false');
  });
  showToast(mode==='first'?L('1인칭 시점','1st person','一人称')+'<small>'+L('₿ 응원봉이 보여요 · 클릭하면 흔들어요','Your ₿ stick is visible · click to wave','₿応援棒が見えます · クリックで振る')+'</small>':
            mode==='third'?L('3인칭 정면고정','3rd person front','三人称・正面固定')+'<small>'+L('응원봉 든 모습이 보여요 · 끌어서 둘러보기','See yourself holding the stick · drag to look','応援棒を持つ姿が見えます · ドラッグで見回す')+'</small>':
                           L('3인칭 360도','3rd person 360°','三人称 360°')+'<small>'+L('화면을 끌어서 자유롭게 둘러보세요','Drag to look around freely','ドラッグで自由に見回してください')+'</small>');
}
viewBtns.forEach(function(b){
  b.addEventListener('click',function(){setViewMode(b.getAttribute('data-view'));});
});

/* ================= collision helpers ================= */
function collideCircle(pos,radius){
  for(var i=0;i<obstacles.length;i++){
    var o=obstacles[i];
    var dx=pos.x-o.x,dz=pos.z-o.z;
    var px=o.hw+radius-Math.abs(dx),pz=o.hd+radius-Math.abs(dz);
    if(px>0&&pz>0){
      if(px<pz)pos.x=o.x+(dx>=0?1:-1)*(o.hw+radius);
      else pos.z=o.z+(dz>=0?1:-1)*(o.hd+radius);
    }
  }
}
function keepCameraOut(camPos){
  /* push camera out of sign/pillar footprints so a giant face never fills the screen */
  for(var i=0;i<obstacles.length;i++){
    var o=obstacles[i];if(o.wall)continue;
    var pad=0.9;
    var dx=camPos.x-o.x,dz=camPos.z-o.z;
    var px=o.hw+pad-Math.abs(dx),pz=o.hd+pad-Math.abs(dz);
    if(px>0&&pz>0&&camPos.y<9){
      if(px<pz)camPos.x=o.x+(dx>=0?1:-1)*(o.hw+pad);
      else camPos.z=o.z+(dz>=0?1:-1)*(o.hd+pad);
    }
  }
  camPos.x=Math.max(-58,Math.min(58,camPos.x));
  camPos.z=Math.max(-62,Math.min(72,camPos.z));
  camPos.y=Math.max(1.1,camPos.y);
}

/* shorten camera distance when a zone wall is behind the player,
   so the camera stays inside the room instead of clipping through */
function cameraWallDist(origin,dir,maxDist){
  var best=maxDist;
  for(var i=0;i<obstacles.length;i++){
    var o=obstacles[i];if(!o.wall)continue;
    var tmin=0,tmax=best,ok=true;
    var axes=[[origin.x,dir.x,o.x-o.hw,o.x+o.hw],
              [origin.y,dir.y,0,o.h||9],
              [origin.z,dir.z,o.z-o.hd,o.z+o.hd]];
    for(var a=0;a<3;a++){
      var org=axes[a][0],d=axes[a][1],lo=axes[a][2],hi=axes[a][3];
      if(Math.abs(d)<1e-6){if(org<lo||org>hi){ok=false;break;}}
      else{
        var t1=(lo-org)/d,t2=(hi-org)/d;
        if(t1>t2){var tmp=t1;t1=t2;t2=tmp;}
        if(t1>tmin)tmin=t1;
        if(t2<tmax)tmax=t2;
        if(tmin>tmax){ok=false;break;}
      }
    }
    if(ok&&tmin>0.4&&tmin<best)best=tmin;
  }
  return best;
}
var lastZone='plaza';
function zoneName(z){
  return {plaza:L('비트코인 마당 광장','Bitcoin Plaza','ビットコイン広場'),
    temple:L('₿ 숭배방','₿ Worship Hall','₿ 崇拝ルーム'),
    mining:L('채굴장','Mining Hall','マイニング場'),
    alley:L('ALT 골목','ALT Alley','ALT路地'),
    race:L('코인 경마장','Coin Racetrack','コイン競馬場')}[z];
}

/* ================= main loop: fixed-step sim, adaptive resolution ================= */
var fpsEl=document.getElementById('fps');
var last=performance.now(),acc=0,fpsCount=0,fpsTime=0,slowStreak=0,shadowsDropped=false;
var frameCount=0,npcAcc=0,shadowEvery=2;
var STEP=1/60;

var actPose={vmX:0,vmY:0,vmRotX:0,vmRotZ:0,glow:1};
var cachedBlob=null,_camA=new THREE.Vector3(),_camB=new THREE.Vector3(),_camC=new THREE.Vector3();
function step(dt,t){
  var first=cam.mode==='first';
  /* joystick smoothing: gentle in 1st person, near-instant in 3rd */
  var joyEase=Math.min(1,dt*(first?6:16));
  joyVec.x+=(joyTarget.x-joyVec.x)*joyEase;
  joyVec.y+=(joyTarget.y-joyVec.y)*joyEase;
  var ix=joyVec.x,iz=joyVec.y;
  if(first){
    /* wide deadzone + analog curve: a nudge creeps, full tilt walks */
    var jm=Math.hypot(ix,iz);
    if(jm<0.16){ix=0;iz=0;}
    else{
      var mag=Math.pow(Math.min(1,(jm-0.16)/0.84),1.3);
      ix=ix/jm*mag;iz=iz/jm*mag;
    }
  }
  if(keys['w']||keys['arrowup'])iz-=1;
  if(keys['s']||keys['arrowdown'])iz+=1;
  if(keys['a']||keys['arrowleft'])ix-=1;
  if(keys['d']||keys['arrowright'])ix+=1;
  var len=Math.hypot(ix,iz);
  if(len>1){ix/=len;iz/=len;len=1;}
  var running=runToggle||keys['shift'];
  /* deliberately slow pace; run is a jog, not a sprint */
  var speed=(first?(running?4.6:2.2):(running?5.6:3.2))*Math.min(1,len);
  var moving=len>0.05;
  if(!moving)P.reversing=false;
  var prevX=P.pos.x,prevZ=P.pos.z;
  P.moving=moving;P.running=running;
  if(moving){
    var inputYaw=(cam.mode==='first')?P.heading+Math.PI:cam.yaw;
    var sin=Math.sin(inputYaw),cos=Math.cos(inputYaw);
    var wx=ix*cos+iz*sin, wz=iz*cos-ix*sin;
    var wl=Math.hypot(wx,wz)||1;wx/=wl;wz/=wl;
    var target=Math.atan2(wx,wz);
    var diff=((target-P.heading+Math.PI*3)%(Math.PI*2))-Math.PI;
    /* heading mostly opposite the input = reverse: keep facing forward
       and walk backward, never whip around 180 degrees */
    P.reversing=Math.abs(diff)>2.0;
    var moveSpeed=speed*(P.reversing?0.55:1);
    P.pos.x+=wx*moveSpeed*dt;
    P.pos.z+=wz*moveSpeed*dt;
    if(!P.reversing)P.heading+=diff*Math.min(1,dt*(first?3.0:5.5));
    /* stride cadence: a run cycles roughly twice as fast as a walk;
       reversing plays the stride backward */
    var cadence=first?(running?11:5.5)*(0.55+0.45*len):(running?12.5:6.5);
    P.walkPhase+=dt*cadence*(P.reversing?-0.7:1);
  }
  collideCircle(P.pos,0.55);
  if(!isWalkable(P.pos.x,P.pos.z)){
    if(isWalkable(P.pos.x,prevZ))P.pos.z=prevZ;
    else if(isWalkable(prevX,P.pos.z))P.pos.x=prevX;
    else{P.pos.x=prevX;P.pos.z=prevZ;}
  }
  var zone=zoneOf(P.pos.x,P.pos.z);
  if(zone!==lastZone){
    lastZone=zone;
    showToast(zoneName(zone)+L('에 들어왔어요',' — you are here','に入りました'));
    document.getElementById('racePanel').classList.toggle('show',zone==='race');
    if(zone==='race')drawRaceBoard();
  }

  if(!P.grounded||P.vy>0){
    P.pos.y+=P.vy*dt;P.vy-=19*dt;
    if(P.pos.y<=0){P.pos.y=0;P.vy=0;P.grounded=true;}
  }
  /* ---- locomotion pose: walk vs run must read at a glance ----
     runBlend eases 0 (walk/idle) -> 1 (full run) so toggling the run
     button visibly transforms the gait instead of just speeding it up:
     bigger arm/leg swing, elbows bent and pumping, heels kicking up,
     body leaning forward, twisting, and bouncing on every stride. */
  if(P.runBlend==null)P.runBlend=0;
  var wantRun=(moving&&running&&P.grounded&&!P.reversing)?1:0;
  P.runBlend+=(wantRun-P.runBlend)*Math.min(1,dt*5);
  var rb=P.runBlend*(reduceMotion?0.45:1);
  var ph=P.walkPhase,sinPh=Math.sin(ph),cosPh=Math.cos(ph);
  var bob=(moving&&P.grounded&&!reduceMotion)?
    Math.abs(sinPh)*(first?0.03+rb*0.07:0.05+rb*0.13):0;
  if(P.groundY==null)P.groundY=0;
  P.groundY+=(groundHeightAt(P.pos.x,P.pos.z)-P.groundY)*Math.min(1,dt*7);
  player.position.set(P.pos.x,P.groundY+P.pos.y+bob,P.pos.z);
  /* shoulders twist against the hips while running */
  player.rotation.y=P.heading+(moving?sinPh*0.14*rb:0);
  var lean=moving?(P.reversing?-0.07:0.03+rb*0.27):0; /* back a touch in reverse */
  player.rotation.x+=(lean-player.rotation.x)*Math.min(1,dt*6);
  var armAmp=0.5+rb*0.75;                /* walk 0.5 rad -> run 1.25 rad */
  var legAmp=0.45+rb*0.65;               /* walk 0.45 rad -> run 1.1 rad */
  var swing=moving?sinPh:0;
  var air=P.grounded?0:0.55;
  var limbEase=Math.min(1,dt*16);
  limbs.armL.rotation.x+=(( swing*armAmp-air)-limbs.armL.rotation.x)*limbEase;
  limbs.armR.rotation.x+=((-swing*armAmp-air)-limbs.armR.rotation.x)*limbEase;
  limbs.legL.rotation.x+=((-swing*legAmp)-limbs.legL.rotation.x)*limbEase;
  limbs.legR.rotation.x+=(( swing*legAmp)-limbs.legR.rotation.x)*limbEase;
  /* elbows: nearly straight walking, bent ~75 degrees and pumping
     (extra bend as each arm drives forward) while running. The right
     forearm carries the light stick, so the stick pumps with it. */
  var elbowBase=-(0.12+rb*1.15)+(P.grounded?0:-0.35);
  var elbowPump=moving?rb*0.35:0;
  limbs.elbowL.rotation.x+=((elbowBase-swing*elbowPump)-limbs.elbowL.rotation.x)*limbEase;
  limbs.elbowR.rotation.x+=((elbowBase+swing*elbowPump)-limbs.elbowR.rotation.x)*limbEase;
  /* knees: slight bend walking; running folds the shin up hard while
     that leg swings through from back to front (heel kick) */
  var kneeAmp=0.18+rb*1.35;
  var kneeL=moving?Math.max(0,cosPh)*kneeAmp:0;
  var kneeR=moving?Math.max(0,-cosPh)*kneeAmp:0;
  if(!P.grounded){kneeL=Math.max(kneeL,0.7);kneeR=Math.max(kneeR,0.45);}
  limbs.kneeL.rotation.x+=(kneeL-limbs.kneeL.rotation.x)*limbEase;
  limbs.kneeR.rotation.x+=(kneeR-limbs.kneeR.rotation.x)*limbEase;
  /* stick whips a beat behind the pumping arm */
  if(!act.kind)playerStick.rotation.x=0.14+(moving?-sinPh*0.38*rb:0);

  /* ---- stick actions drive the arm (3rd) and the hands (1st) ---- */
  actPose.vmX=0;actPose.vmY=0;actPose.vmRotX=0;actPose.vmRotZ=0;actPose.glow=1;
  var danceBounce=0;
  if(act.kind){
    act.t+=dt;
    if(act.t>=act.dur){act.kind=null;act.t=0;syncDanceBtn();}
  }
  if(act.kind==='light'||act.kind==='heavy'){
    var p=act.t/act.dur,env;
    if(act.kind==='light'){
      var wave=Math.sin(p*Math.PI*2);
      env=Math.sin(p*Math.PI);
      limbs.armR.rotation.x=limbs.armR.rotation.x*(1-env)+(-1.15+wave*0.5)*env;
      limbs.armR.rotation.z=0.1*(1-env)+(0.1+wave*0.45)*env;
      limbs.armL.rotation.x=limbs.armL.rotation.x*(1-env)+(-0.35-wave*0.2)*env;
      actPose.vmX=wave*0.07*env;
      actPose.vmY=Math.abs(Math.sin(p*Math.PI*2))*0.045*env;
      actPose.vmRotZ=wave*0.4*env;
      actPose.vmRotX=-0.28*env;
      actPose.glow=1+env*0.9;
    }else{
      var wind=smooth01(p/0.35),slash=smooth01((p-0.35)/0.3);
      env=smooth01(p/0.1)*(1-smooth01((p-0.82)/0.18));
      var armX=lerp(lerp(0,-2.7,wind),0.35,slash);
      var armZ=lerp(lerp(0.1,0.75,wind),-0.55,slash);
      limbs.armR.rotation.x=limbs.armR.rotation.x*(1-env)+armX*env;
      limbs.armR.rotation.z=0.1*(1-env)+armZ*env;
      limbs.armL.rotation.x=limbs.armL.rotation.x*(1-env)+lerp(0.3,-0.7,slash)*env;
      player.rotation.y+=lerp(lerp(0,-0.45,wind),0.55,slash)*env;
      player.rotation.x+=slash*env*0.16;
      actPose.vmX=lerp(lerp(0,0.06,wind),-0.1,slash)*env;
      actPose.vmY=lerp(lerp(0,0.11,wind),-0.13,slash)*env;
      actPose.vmRotX=lerp(lerp(0,0.28,wind),-0.55,slash)*env;
      actPose.vmRotZ=lerp(lerp(0,0.45,wind),-0.5,slash)*env;
      actPose.glow=1+env*(0.5+slash*1.1);
    }
  }else if(act.kind==='dance'){
    var phase=act.t*7;
    var denv=smooth01(act.t/0.35)*(1-smooth01((act.t-(act.dur-0.45))/0.45));
    var amp=reduceMotion?0.35:1;
    danceBounce=Math.abs(Math.sin(phase))*0.16*denv*amp;
    player.position.y+=danceBounce;
    player.rotation.y+=Math.sin(phase*0.5)*0.55*denv*amp;
    player.rotation.z=Math.sin(phase)*0.09*denv*amp;
    limbs.armL.rotation.x=limbs.armL.rotation.x*(1-denv)+(-2.5+Math.sin(phase)*0.5*amp)*denv;
    limbs.armR.rotation.x=limbs.armR.rotation.x*(1-denv)+(-2.5+Math.sin(phase+Math.PI)*0.5*amp)*denv;
    limbs.armL.rotation.z=-0.1*(1-denv)+(-0.55+Math.sin(phase)*0.3)*denv;
    limbs.armR.rotation.z=0.1*(1-denv)+(0.55+Math.sin(phase+Math.PI)*0.3)*denv;
    limbs.legL.rotation.x=limbs.legL.rotation.x*(1-denv)+Math.sin(phase)*0.55*amp*denv;
    limbs.legR.rotation.x=limbs.legR.rotation.x*(1-denv)-Math.sin(phase)*0.55*amp*denv;
    actPose.vmX=Math.sin(phase)*0.05*denv*amp;
    actPose.vmY=Math.abs(Math.sin(phase))*0.05*denv*amp;
    actPose.vmRotZ=Math.sin(phase)*0.42*denv*amp;
    actPose.vmRotX=Math.sin(phase*2)*0.08*denv*amp;
    actPose.glow=1+Math.abs(Math.sin(phase))*0.8*denv;
  }else{
    /* side-to-side roll + elbows flaring out while running */
    var roll=(moving&&P.grounded)?sinPh*0.07*rb:0;
    player.rotation.z+=(roll-player.rotation.z)*Math.min(1,dt*10);
    var flare=0.1+rb*0.28;
    limbs.armL.rotation.z+=(-flare-limbs.armL.rotation.z)*Math.min(1,dt*8);
    limbs.armR.rotation.z+=(flare-limbs.armR.rotation.z)*Math.min(1,dt*8);
  }
  if(act.kind){
    /* swinging / dancing reads better with straighter elbows and knees
       than the bent running pose, even if triggered mid-run */
    var straighten=Math.min(1,dt*10);
    limbs.elbowL.rotation.x+=(-0.3-limbs.elbowL.rotation.x)*straighten;
    limbs.elbowR.rotation.x+=(-0.3-limbs.elbowR.rotation.x)*straighten;
    limbs.kneeL.rotation.x+=(0.12-limbs.kneeL.rotation.x)*straighten;
    limbs.kneeR.rotation.x+=(0.12-limbs.kneeR.rotation.x)*straighten;
  }
  stickGlows.forEach(function(g){
    var gs=0.52*actPose.glow;
    g.scale.set(gs,gs,1);
    g.material.opacity=0.32*Math.min(1.6,actPose.glow);
  });
  if(!cachedBlob)cachedBlob=player.getObjectByName('blob');
  if(cachedBlob)cachedBlob.position.y=0.03-P.pos.y-bob-danceBounce;

  if(!reduceMotion){
    bigCoin.rotation.y+=dt*0.45;
    bigCoin.position.y=5.4+Math.sin(t*0.9)*0.22;
    /* rooftop antenna beacons + one buzzing neon sign */
    var beacon=0.35+0.65*Math.max(0,Math.sin(t*2.2));
    antennaMat.color.setRGB(beacon,beacon*0.13,beacon*0.2);
    if(flickerSign){
      var buzz=Math.sin(t*47)+Math.sin(t*31.7);
      flickerSign.opacity=(buzz>1.55)?0.35:1;
    }
    if(templeCoin){
      templeCoin.rotation.y+=dt*0.35;
      templeCoin.position.y=5.6+Math.sin(t*0.8)*0.18;
    }
    if(templeFlameMat){
      var flick=0.82+0.18*Math.sin(t*11)+0.08*Math.sin(t*23.7);
      templeFlameMat.color.setRGB(1*flick,0.72*flick,0.3*flick);
    }
    miningFans.forEach(function(f){f.rotation.x+=dt*9;});
    if(miningLedMat){
      var ledOn=Math.sin(t*4)>-0.2;
      miningLedMat.color.setHex(ledOn?0x3ddc84:0x14532d);
    }
  }
  updateRace(dt,t); /* NPCs tick at 30Hz from frame(), not every sim step */
  updateHashBoard(dt);
  for(var i=0;i<sats.length;i++){
    var s=sats[i];
    if(s.found)continue;
    s.holder.rotation.y+=dt*2.2;
    s.holder.position.y=1.0+(reduceMotion?0:Math.sin(t*2.4+s.phase)*0.16);
    var dx=P.pos.x-s.holder.position.x,dz=P.pos.z-s.holder.position.z;
    if(dx*dx+dz*dz<1.7){
      s.found=true;s.holder.visible=false;found++;
      countNum.textContent=found+' / 12';
      if(found>=12){doneWrap.classList.add('open');}
      else showToast(L('사토시 발견! ','Sat found! ','サトシ発見! ')+found+' / 12<small>'+(12-found)+L('개 남았어요',' to go','個残っています')+'</small>');
    }
  }

  /* camera: auto-follows behind the character; a drag looks around
     briefly, then the view eases back to front-facing on its own */
  if(lookId===null&&cam.mode!=='free'){
    if(cam.free>0)cam.free-=dt;
    else{
      var yawDiff=angleDiff(P.heading+Math.PI,cam.yaw);
      cam.yaw+=yawDiff*Math.min(1,dt*(moving?1.35:0.95));
      cam.pitch+=(0.42-cam.pitch)*Math.min(1,dt*1.0);
      cam.lookYaw+=(0-cam.lookYaw)*Math.min(1,dt*2.2);
      if(!cam.pitchHold)cam.lookPitch+=(0-cam.lookPitch)*Math.min(1,dt*2.2);
    }
  }
  camera.up.set(0,1,0);
  if(cam.mode==='first'){
    /* FPS-style smoothing: the eye eases toward the facing direction
       instead of snapping with it, and head bob is nearly gone */
    var wantAngle=P.heading+cam.lookYaw;
    if(cam.eyeAngle==null){cam.eyeAngle=wantAngle;cam.eyePitch=cam.lookPitch;}
    cam.eyeAngle+=angleDiff(wantAngle,cam.eyeAngle)*Math.min(1,dt*4.5);
    cam.eyePitch+=(cam.lookPitch-cam.eyePitch)*Math.min(1,dt*4.5);
    var eyeY=(P.groundY||0)+P.pos.y+2.37+bob*0.22;
    var fwd=_camA.set(Math.sin(cam.eyeAngle),-cam.eyePitch,Math.cos(cam.eyeAngle));
    camera.position.set(P.pos.x+Math.sin(P.heading)*0.12,eyeY,P.pos.z+Math.cos(P.heading)*0.12);
    camera.lookAt(_camB.copy(camera.position).addScaledVector(fwd,10));
    player.visible=false;
    viewmodel.visible=true;
    var sway=(moving&&P.grounded&&!reduceMotion)?Math.sin(P.walkPhase):0;
    var breathe=reduceMotion?0:Math.sin(t*1.6)*0.006;
    /* hands pump harder in 1st person too, so running feels like running */
    var vmRb=(P.runBlend||0)*(reduceMotion?0.45:1);
    viewmodel.position.set(sway*(0.012+vmRb*0.035)+actPose.vmX,
      -Math.abs(sway)*(0.014+vmRb*0.055)+breathe+actPose.vmY,0);
    viewmodel.rotation.z=sway*(0.03+vmRb*0.09)+actPose.vmRotZ;
    viewmodel.rotation.x=((moving&&!reduceMotion)?Math.sin(P.walkPhase*2)*0.01:0)+actPose.vmRotX;
  }else{
    player.visible=true;
    viewmodel.visible=false;
    var targetPos=_camA.set(P.pos.x,(P.groundY||0)+P.pos.y+2.1,P.pos.z);
    var cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
    var camDir=_camB.set(Math.sin(cam.yaw)*cp,sp,Math.cos(cam.yaw)*cp);
    /* camera eases back a step while running so the whole stride fits */
    var wantDist=cam.dist+(P.runBlend||0)*1.5;
    var effDist=Math.max(4.5,Math.min(wantDist,
      cameraWallDist(targetPos,camDir,wantDist)-0.6));
    var camPos=_camC.copy(targetPos).addScaledVector(camDir,effDist);
    if(!cam.posSmooth||cam.posSmooth.distanceTo(camPos)>9){
      cam.posSmooth=camPos.clone();cam.targetSmooth=targetPos.clone();
    }else{
      var ease=Math.min(1,dt*5.5);
      cam.posSmooth.lerp(camPos,ease);
      cam.targetSmooth.lerp(targetPos,Math.min(1,dt*8));
    }
    keepCameraOut(cam.posSmooth);
    camera.position.copy(cam.posSmooth);
    camera.lookAt(cam.targetSmooth);
  }
  updateLaser(t);
}

var lastFps=0;
function frame(now){
  requestAnimationFrame(frame);
  try{
    var rawDt=(now-last)/1000;
    var dt=Math.min(0.1,rawDt);last=now;
    acc+=dt;
    var t=now/1000,n=0;
    while(acc>=STEP&&n<2){step(STEP,t);acc-=STEP;n++;}
    if(n===2)acc=0; /* drop backlog instead of spiralling on slow frames */
    npcAcc+=dt;
    if(npcAcc>=1/30){updateNPCs(npcAcc,t);npcAcc=0;}
    mpUpdate(dt,t);
    mpTick(now);
    frameCount++;
    if(P.pos.z>24||frameCount%4===0)updateCrowd(t); /* full rate near track, 15Hz from afar */
    if(!shadowsDropped&&frameCount%shadowEvery===0)renderer.shadowMap.needsUpdate=true;
    processPriceBoards();
    updateBoardFlashes(Date.now());
    renderer.render(scene,camera);

    /* FPS meter + adaptive quality: shadows first, then pixel ratio */
    fpsCount++;fpsTime+=Math.min(rawDt,1);
    if(fpsTime>=0.5){
      var fps=Math.round(fpsCount/fpsTime);
      lastFps=fps;
      fpsEl.textContent=fps+' FPS';
      fpsEl.style.color=fps>=50?'#8fe3b0':(fps>=30?'#ffd27a':'#ff9d9d');
      if(fps<45){
        slowStreak++;
        if(slowStreak>=2){
          if(shadowEvery<4)shadowEvery=4;
          else if(!shadowsDropped){sun.castShadow=false;shadowsDropped=true;}
          else if(dprScale>0.66){dprScale=Math.max(0.66,dprScale*0.85);fitRenderer();}
          slowStreak=0;
        }
      }else slowStreak=0;
      fpsCount=0;fpsTime=0;
    }
  }catch(e){showErr(e.message||String(e));}
}

/* ================= resize: container-exact, instant on rotate ================= */
scene.traverse(function(o){
  if(o.isMesh&&o.castShadow&&o.geometry){
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
    var bs=o.geometry.boundingSphere;
    var ms=Math.max(Math.abs(o.scale.x),Math.abs(o.scale.y),Math.abs(o.scale.z));
    if(bs&&bs.radius*ms<0.62)o.castShadow=false; /* tiny parts: shadow invisible, draw call saved */
  }
});
fitRenderer();
if(window.ResizeObserver)new ResizeObserver(fitRenderer).observe(stage);
window.addEventListener('resize',fitRenderer);
window.addEventListener('orientationchange',function(){setTimeout(fitRenderer,60);});
if(window.visualViewport)window.visualViewport.addEventListener('resize',fitRenderer);
window.__plaza={
  state:function(){
    var others=[];
    for(var k in mpRemotes){
      if(!Object.prototype.hasOwnProperty.call(mpRemotes,k))continue;
      var rp=mpRemotes[k];
      others.push({id:rp.id,nick:rp.nick,x:+rp.x.toFixed(1),z:+rp.z.toFixed(1),
        bubble:!!rp.bubble.sprite.visible,dist:+Math.hypot(rp.x-P.pos.x,rp.z-P.pos.z).toFixed(1)});
    }
    var led={};
    COINS.forEach(function(c){led[c.sym]={price:c.price,chgRate:c.chgRate!=null?+c.chgRate.toFixed(4):null};});
    return {ready:true,lang:LANG,entered:enteredStreet,
      net:{status:mp.status,room:mp.room,count:mp.count,cap:mp.cap,selfId:mp.selfId,rtt:mp.rtt||0},
      me:{x:+P.pos.x.toFixed(1),z:+P.pos.z.toFixed(1),heading:+P.heading.toFixed(2),nick:playerName,reversing:!!P.reversing},
      others:others,led:led,ledStale:!!lastStale,ledUpdated:lastUpdated?lastUpdated.toISOString():null,
      race:{state:race.state,timer:+race.timer.toFixed(1),winner:race.winner,horses:racers.length},
      mining:{hash:+hashVal.toFixed(2),prev:+hashPrev.toFixed(2)},
      top15:TREASURY.slice(0,3).map(function(r){return {name:r.name.us,btc:r.btc};}),
      music:{on:musicOn||ytOn,track:currentTrack,ctx:audioCtx?audioCtx.state:null},
      fps:lastFps,view:cam.mode,zone:zoneOf(P.pos.x,P.pos.z),webgl:true,threads:1,donate:DONATE_URL};
  },
  enter:function(){if(enteredStreet)return true;enterStreet(L('게스트','Guest','ゲスト'));return true;},
  enterAs:function(name){if(enteredStreet)return true;enterStreet(name);return true;},
  chat:function(text){var s=String(text);if(!mpSend({t:'chat',text:s}))return false;addChat(playerName,s,'me');playerBubble.show(s);return true;},
  setLang:function(l){applyLang(l);return LANG;},
  teleport:function(x,z){P.pos.x=x;P.pos.z=z;return true;},
  face:function(h){P.heading=h;cam.yaw=h+Math.PI;cam.free=0;return true;},
  music:function(id){startTrack(id);return currentTrack;},
  stopMusic:function(){stopMusic();return true;},
  walk:function(dx,dz,ms){ // 테스트용: 지정 시간 동안 이동 입력 흉내
    var t0=performance.now();
    var iv=setInterval(function(){
      P.pos.x+=dx;P.pos.z+=dz;
      if(performance.now()-t0>=(ms||500))clearInterval(iv);
    },16);
    return true;
  }
};
step(STEP,0);
requestAnimationFrame(frame);
})();
