/* =========================================================================
 * ax_port.js — 본체(index.html)에 덧붙이는 공통 모듈
 * -------------------------------------------------------------------------
 * 로그인 확인 + 변경 기록(ax_audit)과 변경 이력 창, 산출물 보기 버튼, 성장 선순환 카드,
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

// 본체의 toast는 이 파일보다 늦게 정의될 수 있어 부를 때 찾는다
function toast(m){ if(typeof window.toast==='function' && window.toast!==toast) window.toast(m); else console.log('[toast]',m); }

/* ==================== 로그인 확인 ==================== */
function isAuthed(){
  try{ if(typeof authUser!=='undefined' && authUser) return true; }catch(e){}
  return !!(window.authUser);
}

/* ==================== 변경 기록 ==================== */
async function audit(action,target){ try{ await sb.from('ax_audit').insert({usr:currentUser(),action,target}); }catch(e){console.warn(e);} }

/* ==================== 변경 이력 창 (AI 비서 버튼 옆 아이콘) ==================== */
const _esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let _histRender=()=>{};
// 마일스톤 변경 기록은 {k,why,from,to}로 저장돼 있어 읽는 문장으로 바꾼다
function _targetText(e){
  const m=typeof window.parseMileLog==='function'&&window.parseMileLog(e);
  if(!m) return e.target;
  const v=x=>x?x.join(' '):'';
  return m.k.split('#')[0]+' · '+[v(m.from),v(m.to)].filter(Boolean).join(' → ')+(m.why?' · 사유 : '+m.why:'');
}
function mountHistory(){
  const ai=document.getElementById('agentFab');
  if(!ai||document.getElementById('axHistBtn'))return;
  const btn=document.createElement('button');
  btn.id='axHistBtn'; btn.type='button'; btn.title='변경 이력';
  btn.setAttribute('aria-label','변경 이력'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','axHist');
  btn.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.5 2"/></svg>';
  ai.parentNode.insertBefore(btn,ai);
  const box=document.createElement('div');
  box.id='axHist'; box.hidden=true; box.setAttribute('role','dialog'); box.setAttribute('aria-label','변경 이력');
  box.innerHTML='<div class="hh"><b>변경 이력</b><button type="button" aria-label="닫기">×</button></div><div class="hb" tabindex="0"></div>';
  document.body.appendChild(box);
  const body=box.querySelector('.hb'), x=box.querySelector('.hh button');
  const render=async()=>{
    let res; try{ res=await sb.from('ax_audit').select('*').order('ts',{ascending:false}).limit(200); }catch(e){ res={error:e}; }
    if(res.error){ body.innerHTML='<p class="he">변경 이력을 불러오지 못했습니다.</p>'; return; }
    let day='';
    body.innerHTML=(res.data||[]).map(e=>{
      const t=new Date(e.ts), d=t.toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'});
      const head=d===day?'':`<h4>${d}</h4>`; day=d;
      return head+`<div class="hr"><time>${t.toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false})}</time><span>${_esc(e.action)}${e.target?' · '+_esc(_targetText(e)):''}</span><em>${_esc(e.usr)}</em></div>`;
    }).join('')||'<p class="he">변경 이력이 없습니다.</p>';
  };
  const show=on=>{
    if(on===!box.hidden)return;
    box.hidden=!on; btn.setAttribute('aria-expanded',String(on));
    if(on){ body.innerHTML='<p class="he">불러오는 중</p>'; body.scrollTop=0; render(); x.focus(); }
  };
  btn.onclick=()=>show(box.hidden);
  x.onclick=()=>{ show(false); btn.focus(); };
  document.addEventListener('pointerdown',e=>{ if(!box.hidden&&!box.contains(e.target)&&!btn.contains(e.target))show(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!box.hidden){ e.stopPropagation(); show(false); btn.focus(); } },true);
  _histRender=()=>{ if(!box.hidden)render(); };
}

/* ==================== 실시간 구독 ==================== */
function subscribeAll(rerender){
  sb.channel('ax_port_ch')
    .on('postgres_changes',{event:'*',schema:'public',table:'ax_outputs'},rerender)
    .on('postgres_changes',{event:'*',schema:'public',table:'ax_audit'},p=>{ _histRender(); if(p.new&&typeof window.addMileLog==='function') window.addMileLog(p.new); })
    .subscribe();
}

/* ==================== 화면 스타일 ==================== */
function injectAxStyles(){
  if(document.getElementById('axPortStyle'))return;
  const st=document.createElement('style'); st.id='axPortStyle';
  st.textContent=`
  /* AI 비서 버튼: 문구 제거 · 말풍선 아이콘만 · 크기 통일 */
  #agentFab .fab-label{display:none!important}
  #agentFab{width:52px!important;min-width:52px!important;height:52px!important;padding:0!important;border-radius:50%!important;font-size:24px!important;display:flex!important;align-items:center;justify-content:center;line-height:1}
  /* 모바일 : AI 비서 버튼을 상단 바 안에 넣어 본문을 가리지 않게 한다 */
  .topbar>#agentFab{position:static;flex:none;margin-left:auto;width:44px!important;min-width:44px!important;height:44px!important;font-size:20px!important;box-shadow:none}
  .topbar>#agentFab:hover{transform:none}
  /* 변경 이력 버튼과 창 */
  #axHistBtn{position:fixed;right:84px;bottom:22px;z-index:9998;width:52px;height:52px;padding:0;border-radius:50%;border:1px solid var(--border);background:var(--card);color:var(--primary);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 20px rgba(18,38,58,.18);transition:transform .2s}
  #axHistBtn:hover{transform:translateY(-2px)}
  #axHistBtn[aria-expanded="true"]{background:var(--soft)}
  #axHistBtn:focus-visible,#axHist button:focus-visible,#axHist .hb:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
  #axHist .hb:focus-visible{outline-offset:-2px}
  .topbar>#axHistBtn{position:static;flex:none;margin-left:auto;width:44px;height:44px;box-shadow:none}
  .topbar>#axHistBtn:hover{transform:none}
  .topbar>#axHistBtn+#agentFab{margin-left:0}
  body.axa-fs-on #axHistBtn,body.axa-fs-on #axHist{display:none}
  body.axa-dr-on #axHistBtn{visibility:hidden}
  #axHist{position:fixed;right:22px;bottom:86px;z-index:9998;width:400px;max-width:calc(100vw - 24px);max-height:min(560px,calc(100vh - 110px));background:var(--card);color:var(--text);border:1px solid var(--border);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);display:flex;flex-direction:column;overflow:hidden}
  #axHist[hidden]{display:none}
  #axHist .hh{display:flex;justify-content:space-between;align-items:center;padding:10px 10px 10px 16px;border-bottom:1px solid var(--border);font-size:16px}
  #axHist .hh button{width:32px;height:32px;border:0;border-radius:8px;background:none;color:var(--text);font-size:24px;line-height:1;cursor:pointer}
  #axHist .hh button:hover{background:var(--soft)}
  #axHist .hb{overflow-y:auto;overscroll-behavior:contain;padding:0 16px 12px}
  #axHist h4{position:sticky;top:0;background:var(--card);padding:12px 0 4px;font-size:14px;font-weight:700}
  #axHist .hr{display:grid;grid-template-columns:44px 1fr auto;gap:8px;padding:5px 0;font-size:14px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}
  #axHist .hr time{font-variant-numeric:tabular-nums;opacity:.75}
  #axHist .hr em{font-style:normal;opacity:.75;white-space:nowrap}
  #axHist .he{padding:20px 0;text-align:center;font-size:14px}
  @media(max-width:640px){#axHist{top:72px;bottom:auto;right:12px;max-height:calc(100vh - 96px)}}
  #axGrowthCard{font-family:'Noto Sans KR',sans-serif}
  #axGrowthCard .eyebrow{font-size:12px;font-weight:700;letter-spacing:.08em;color:#0e8c86;text-transform:uppercase;margin-bottom:4px}
  #axGrowthCard h2{font-size:18px;margin:0 0 8px;color:#14253A}
  #axGrowthCard .cyc-grid{display:grid;grid-template-columns:minmax(280px,400px) 1fr;gap:24px;align-items:center;margin-top:4px}
  #axGrowthCard .cyc-ring{display:grid;place-items:center;background:radial-gradient(120% 120% at 50% 0%,#F4F7FA,#F4F7FA);border:1px solid #DCE5EE;border-radius:14px;padding:12px}
  #axGrowthCard .cyc-ring svg{max-width:370px}
  #axGrowthCard .lede{font-size:14px;color:#5A6A7D;line-height:1.62;margin:0 0 12px}
  #axGrowthCard .handoff{border-left:3px solid #0e8c86;padding:10px 14px;background:#E7F4F5;border-radius:8px}
  #axGrowthCard .handoff .label{font-weight:700;color:#0e8c86;font-size:12px;margin-bottom:3px}
  #axGrowthCard .handoff p{margin:0;font-size:14px;color:#5A6A7D;line-height:1.55}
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
  // AI 비서 버튼: 로봇 이모지 → 말풍선(), 라벨은 CSS로 숨김
  const ai=document.getElementById('agentFab');
  if(ai){ const n=[...ai.childNodes].find(c=>c.nodeType===3 && c.nodeValue.trim()); if(n) n.nodeValue=''; else if(!ai.querySelector('.ax-bubble')){ const s=document.createElement('span'); s.className='ax-bubble'; s.textContent=''; ai.insertBefore(s,ai.firstChild); } }
}
function placeFab(){
  const ai=document.getElementById('agentFab'), hist=document.getElementById('axHistBtn'); if(!ai)return;
  const mq=window.matchMedia('(max-width:640px)');
  const move=()=>{
    const home=(mq.matches&&document.querySelector('.topbar'))||document.body;
    if(ai.parentNode!==home){ if(hist)home.appendChild(hist); home.appendChild(ai); }
  };
  move(); mq.addEventListener('change',move);
}

/* ==================== 세부계획(WBS) 리본: 산출물 탭으로 이동 ==================== */
function injectSchedTaskBtn(tid){
  const rb=document.querySelector('#swPanel .sw-ribbon'); if(!rb || rb.querySelector('#axSchedTaskBtn'))return;
  const b=document.createElement('button'); b.id='axSchedTaskBtn'; b.className='rb-ib rb-add'; b.textContent='산출물 보기 →';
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
    if(!isAuthed()){ toast('구글 로그인 후 편집할 수 있어요.'); return; }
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
   'renameColumn','newMile','addMile','removeMile','saveMile','askDelMile','saveMileWhy','editWhy'].forEach(n=>_wrapFn(n,null));
  // 로그인 확인 + 변경 기록
  [['deleteRow','행 삭제'],['deleteSelected','행 삭제'],['addWbsNode','과제 추가'],['insertRow','행 삽입'],
   ['pasteRow','행 붙여넣기'],['moveRowBlock','행 이동'],['addColumn','열 추가'],['deleteColumn','열 삭제'],
   ['removeColumn','열 삭제'],['insertColumn','열 삽입'],['clearColumnData','열 비우기'],['_applyWbsImport','WBS 가져오기'],
   ['setMileStatus','마일스톤 상태변경'],['kanDrop','보드 상태변경'],['resetMile','마일스톤 초기화'],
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
    mountHistory();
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
  // 구조도(ax_arch_v2.js)는 ax_arch.js 의 데이터를 쓰므로 그 다음에 불러온다
  s.onload=function(){ var v=document.createElement('script'); v.src='ax_arch_v2.js'; v.onerror=function(){ console.warn('[ax] ax_arch_v2.js 로드 실패'); }; document.head.appendChild(v); };
  s.onerror=function(){ console.warn('[ax] ax_arch.js 로드 실패'); };
  document.head.appendChild(s);
})();
