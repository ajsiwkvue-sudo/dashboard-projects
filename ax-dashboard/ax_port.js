/* =========================================================================
 * ax_port.js — 본체(index.html)에 덧붙이는 공통 모듈
 * -------------------------------------------------------------------------
 * 로그인 확인 + 변경 기록(ax_audit), 산출물 보기 버튼, 성장 선순환 카드,
 * AI 비서 버튼 배치, 확장 모듈 로더를 담당한다.
 * index.html 하단 <script src="ax_port.js"></script> + axPort.init() 호출.
 * ========================================================================= */
(function(){
'use strict';

/* ===================== ADAPTER ===================== */
// 본체의 Supabase 클라이언트(window.supa 또는 전역 supa)를 런타임에 해석
function _sb(){
  if (typeof window !== 'undefined' && window.supa) return window.supa;
  try { if (typeof supa !== 'undefined' && supa) return supa; } catch(e){}
  return null;
}
const sb = {
  get from()    { const c=_sb(); return c.from.bind(c); },
  get channel() { const c=_sb(); return c.channel.bind(c); }
};
function currentUser(){ return window.whoAmI ? window.whoAmI() : '게스트'; }
/* ================================================== */

const toast = (window.toast || function(m){console.log('[toast]',m);});

/* ==================== 로그인 확인 ==================== */
function isAuthed(){
  try{ if(typeof authUser!=='undefined' && authUser) return true; }catch(e){}
  return !!(window.authUser);
}

/* ==================== 변경 기록 ==================== */
async function audit(action,target){ try{ await sb.from('ax_audit').insert({usr:currentUser(),action,target}); }catch(e){console.warn(e);} }

/* ==================== 실시간 구독 ==================== */
function subscribeAll(rerender){
  sb.channel('ax_port_ch')
    .on('postgres_changes',{event:'*',schema:'public',table:'ax_outputs'},rerender)
    .subscribe();
}

/* ==================== 화면 스타일 ==================== */
function injectAxStyles(){
  if(document.getElementById('axPortStyle'))return;
  const st=document.createElement('style'); st.id='axPortStyle';
  st.textContent=`
  /* AI 비서 버튼: 문구 제거 · 말풍선 아이콘만 · 크기 통일 */
  #agentFab .fab-label{display:none!important}
  #agentFab{width:52px!important;min-width:52px!important;height:52px!important;padding:0!important;border-radius:50%!important;font-size:1.5rem!important;display:flex!important;align-items:center;justify-content:center;line-height:1}
  /* 모바일 : AI 비서 버튼을 상단 바 안에 넣어 본문을 가리지 않게 한다 */
  .topbar>#agentFab{position:static;flex:none;margin-left:auto;width:44px!important;min-width:44px!important;height:44px!important;font-size:1.25rem!important;box-shadow:none}
  .topbar>#agentFab:hover{transform:none}
  #axGrowthCard{font-family:'Noto Sans KR',sans-serif}
  #axGrowthCard .eyebrow{font-size:.72rem;font-weight:800;letter-spacing:.08em;color:#0e8c86;text-transform:uppercase;margin-bottom:4px}
  #axGrowthCard h2{font-size:1.12rem;margin:0 0 8px;color:#12263a}
  #axGrowthCard .cyc-grid{display:grid;grid-template-columns:minmax(280px,400px) 1fr;gap:24px;align-items:center;margin-top:4px}
  #axGrowthCard .cyc-ring{display:grid;place-items:center;background:radial-gradient(120% 120% at 50% 0%,#f4f8fb,#e8eef4);border:1px solid #dbe4ec;border-radius:14px;padding:12px}
  #axGrowthCard .cyc-ring svg{max-width:370px}
  #axGrowthCard .lede{font-size:.86rem;color:#3a4a5a;line-height:1.62;margin:0 0 12px}
  #axGrowthCard .handoff{border-left:3px solid #0e8c86;padding:10px 14px;background:#f4faf9;border-radius:8px}
  #axGrowthCard .handoff .label{font-weight:800;color:#0e8c86;font-size:.78rem;margin-bottom:3px}
  #axGrowthCard .handoff p{margin:0;font-size:.82rem;color:#3a4a5a;line-height:1.55}
  @media(max-width:900px){#axGrowthCard .cyc-grid{grid-template-columns:1fr}}
  #axGrowthCard .cyc-arc{stroke-dasharray:7 7;animation:cycDash 1s linear infinite}
  @keyframes cycDash{to{stroke-dashoffset:-14}}
  #axGrowthCard .cyc-node{cursor:pointer;transform-box:fill-box;transform-origin:center;transition:transform .2s ease;animation:cycPop .5s backwards}
  #axGrowthCard .cyc-node:hover{transform:scale(1.15)}
  @keyframes cycPop{from{opacity:0;transform:scale(.35)}to{opacity:1;transform:scale(1)}}
  #axGrowthCard .cyc-center{transform-box:fill-box;transform-origin:center;animation:cycPulse 3.4s ease-in-out infinite}
  @keyframes cycPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
  `;
  document.head.appendChild(st);
}
function _loadScript(src){return new Promise((res,rej)=>{ if([...document.scripts].some(s=>(s.src||'').indexOf(src)>=0))return res(); const s=document.createElement('script'); s.src=src; s.onload=()=>res(); s.onerror=()=>rej(new Error(src+' 로드 실패')); document.head.appendChild(s); });}
function mountGrowthCycle(){
  if(document.getElementById('axGrowthCard'))return;
  if(typeof window.renderCycle!=='function')return;
  injectAxStyles();
  const vm=document.getElementById('visionMap');
  const anchor=vm?vm.closest('.card'):null;
  const wrap=anchor?anchor.parentNode:document.querySelector('#v-overview .wrap');
  if(!wrap)return;
  const card=document.createElement('div'); card.id='axGrowthCard'; card.className='card'; card.style.marginTop='16px';
  if(anchor&&anchor.nextSibling) wrap.insertBefore(card,anchor.nextSibling); else wrap.appendChild(card);
  try{ window.renderCycle(card); }catch(e){ console.warn('[growth]',e); card.remove(); }
}
function styleFabs(){
  // AI 비서 버튼: 로봇 이모지 → 말풍선(💬), 라벨은 CSS로 숨김
  const ai=document.getElementById('agentFab');
  if(ai){ const n=[...ai.childNodes].find(c=>c.nodeType===3 && c.nodeValue.trim()); if(n) n.nodeValue='💬'; else if(!ai.querySelector('.ax-bubble')){ const s=document.createElement('span'); s.className='ax-bubble'; s.textContent='💬'; ai.insertBefore(s,ai.firstChild); } }
}
function placeFab(){
  const ai=document.getElementById('agentFab'); if(!ai)return;
  const mq=window.matchMedia('(max-width:640px)');
  const move=()=>{
    const home=(mq.matches&&document.querySelector('.topbar'))||document.body;
    if(ai.parentNode!==home)home.appendChild(ai);
  };
  move(); mq.addEventListener('change',move);
}

/* ==================== 세부계획(WBS) 리본: 산출물 탭으로 이동 ==================== */
function injectSchedTaskBtn(tid){
  const rb=document.querySelector('#swPanel .sw-ribbon'); if(!rb || rb.querySelector('#axSchedTaskBtn'))return;
  const b=document.createElement('button'); b.id='axSchedTaskBtn'; b.className='rb-ib rb-add'; b.textContent='📦 산출물 보기 →';
  b.title='이 과제의 산출물을 산출물 탭에서 봅니다';
  // 예전에는 여기서 빈 목록을 띄우는 팝업을 열었다. 이제 산출물 탭으로 보낸다.
  b.onclick=()=>{
    if(typeof window.closeSchedule==='function') window.closeSchedule();
    setTimeout(()=>{ if(typeof window.axOutputsGoto==='function') window.axOutputsGoto(tid); },120);
  };
  rb.appendChild(b);
}
function wrapRenderScheduleForPanel(){
  const orig=window.renderSchedule;
  if(typeof orig!=='function' || orig.__axPanel) return;
  const w=function(tid){ const r=orig.apply(this,arguments); try{ injectSchedTaskBtn(tid); }catch(e){} return r; };
  w.__axPanel=true; window.renderSchedule=w;
}

/* ==================== 본체 함수 래핑: 로그인 확인 + 변경 기록 ==================== */
function _wrapFn(name, auditLabel){
  const orig = window[name];
  if(typeof orig !== 'function' || orig.__axWrapped) return;
  const w = function(){
    if(!isAuthed()){ toast('🔐 구글 로그인 후 편집할 수 있어요.'); return; }
    const ret = orig.apply(this, arguments);
    if(auditLabel){ try{ Promise.resolve(ret).then(()=>{ audit(auditLabel, ''); }).catch(()=>{}); }catch(e){} }
    return ret;
  };
  w.__axWrapped = true;
  window[name] = w;
}
function wrapHostMutations(){
  // 로그인 확인만
  ['updateSchedField','updateExtraField','applyCellValues','cutCells','pasteCells','clearSelectedCells',
   'saveColWidth','applyFmtToCells','setColAlign','mergeCells','unmergeCells','saveMeetingField','saveActionField',
   'renameColumn'].forEach(n=>_wrapFn(n,null));
  // 로그인 확인 + 변경 기록
  [['deleteRow','행 삭제'],['deleteSelected','행 삭제'],['addWbsNode','과제 추가'],['insertRow','행 삽입'],
   ['pasteRow','행 붙여넣기'],['moveRowBlock','행 이동'],['addColumn','열 추가'],['deleteColumn','열 삭제'],
   ['removeColumn','열 삭제'],['insertColumn','열 삽입'],['clearColumnData','열 비우기'],['_applyWbsImport','WBS 가져오기'],
   ['setMileStatus','마일스톤 상태변경'],['kanDrop','보드 상태변경'],['saveMile','마일스톤 일정수정'],['resetMile','마일스톤 초기화'],
   ['addMeeting','회의 추가'],['deleteMeeting','회의 삭제'],
   ['addAction','액션 추가'],['deleteAction','액션 삭제']].forEach(([n,l])=>_wrapFn(n,l));
}

/* ==================== 초기화 ==================== */
async function axPortInit(hooks){
  for(let i=0;i<40 && !_sb();i++){ await new Promise(r=>setTimeout(r,150)); }
  if(!_sb()){ console.warn('[ax_port] Supabase 클라이언트를 찾지 못해 초기화를 건너뜁니다.'); return; }
  try{
    wrapHostMutations();
    wrapRenderScheduleForPanel();
    injectAxStyles();
    placeFab();
    styleFabs(); setTimeout(styleFabs,1500);
    _loadScript('growth_cycle.js').then(mountGrowthCycle).catch(e=>console.warn('[growth]',e && e.message||e));
    subscribeAll(()=>{ if(hooks&&hooks.rerender)hooks.rerender(); });
  }catch(e){ console.warn('[ax_port] init 경고:', e && e.message || e); }
}

window.axPort = { init:axPortInit, audit };
})();

/* ── 산출물·KPI 탭 로더 ──────────────────────────────────────────────
   ax_outputs.js 는 자기완결적이라 로드만 하면 탭이 주입된다.
   (ax_outputs.js 가 다시 ax_gantt.js 를 잇는다) */
(function(){
  if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf('ax_outputs.js')>=0;})) return;
  var s=document.createElement('script'); s.src='ax_outputs.js';
  s.onerror=function(){ console.warn('[ax] ax_outputs.js 로드 실패'); };
  document.head.appendChild(s);
})();

/* ── 프레즌스 보정 모듈 로더 ──────────────────────────────────────────
   동시접속자 위치정보가 유령 세션에 고정되던 문제를 바로잡는다. */
(function(){
  if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf('ax_presence.js')>=0;})) return;
  var s=document.createElement('script'); s.src='ax_presence.js';
  s.onerror=function(){ console.warn('[ax] ax_presence.js 로드 실패'); };
  document.head.appendChild(s);
})();

/* ── 세부계획(WBS) 표 강화 모듈 로더 ────────────────────────────────── */
(function(){
  if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf('ax_wbs.js')>=0;})) return;
  var s=document.createElement('script'); s.src='ax_wbs.js';
  s.onerror=function(){ console.warn('[ax] ax_wbs.js 로드 실패'); };
  document.head.appendChild(s);
})();

/* ── 개요 재구성 모듈 로더 ──────────────────────────────────────────── */
(function(){
  if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf('ax_overview.js')>=0;})) return;
  var s=document.createElement('script'); s.src='ax_overview.js';
  s.onerror=function(){ console.warn('[ax] ax_overview.js 로드 실패'); };
  document.head.appendChild(s);
})();

/* ── AI-HOS 아키텍처 탭 모듈 로더 ───────────────────────────────────── */
(function(){
  if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf('ax_arch.js')>=0;})) return;
  var s=document.createElement('script'); s.src='ax_arch.js';
  // 개정 구조도는 ax_arch.js 의 데이터를 쓰므로 그 다음에 불러온다
  s.onload=function(){ var v=document.createElement('script'); v.src='ax_arch_v2.js'; v.onerror=function(){ console.warn('[ax] ax_arch_v2.js 로드 실패'); }; document.head.appendChild(v); };
  s.onerror=function(){ console.warn('[ax] ax_arch.js 로드 실패'); };
  document.head.appendChild(s);
})();
