/* ── 확장 모듈 로더 ────────────────────────────────────────────────
   ax_port.js 는 이 파일만 로드한다. 이후 추가되는 자기완결 모듈은 여기서 잇는다. */
(function(){
  ['ax_gantt.js','ax_tabs.js','ax_fileview.js'].forEach(function(f){
    if([].slice.call(document.scripts).some(function(s){return (s.src||'').indexOf(f)>=0;})) return;
    var s=document.createElement('script'); s.src=f;
    s.onerror=function(){ console.warn('[ax] '+f+' 로드 실패'); };
    document.head.appendChild(s);
  });
})();

/* ── 세부계획 리본 → 산출물 탭 이동 (ax_port.js 의 버튼이 직접 호출한다) ──
   예전에는 ax_port.js 의 팝업을 캡처 단계에서 가로챘지만, 팝업 자체를 없애고
   버튼이 이 함수를 바로 부르도록 바꿨다. 가로채기 해킹은 더 이상 필요 없다. */
(function(){
  window.axOutputsGoto=function(tid){
    const tab=[].slice.call(document.querySelectorAll('nav.tabs .tab'))
                .find(function(t){return t.dataset.t==='outputs';});
    const view=document.getElementById('v-outputs');
    if(!tab||!view) return false;
    // 해당 과제가 속한 목표 그룹을 먼저 펼친다
    const task=(window.TASKS||[]).find(function(x){return x.id===tid;})
            || (function(){ try{ return TASKS.find(function(x){return x.id===tid;}); }catch(e){ return null; } })();
    if(task) view.dataset.g=String(task.goal);
    tab.click();
    // render() 가 innerHTML 을 통째로 갈아끼우기 때문에 한 번만 스크롤하면
    // 뒤이어 오는 재렌더에 밀려 원위치된다. 자리를 잡을 때까지 몇 번 다시 맞춘다.
    // behavior:'smooth' 를 반복 호출하면 매번 애니메이션이 취소돼 영영 도착하지 못한다.
    // 즉시 스크롤로 자리를 잡고, 자리가 맞으면 멈춘다.
    let n=0, settled=0;
    const t=setInterval(function(){
      const lane=view.querySelector('.sw[data-t="'+tid+'"]');
      if(lane){
        const r=lane.getBoundingClientRect();
        if(Math.abs(r.top+r.height/2-window.innerHeight/2)<80){ if(++settled>=2) return clearInterval(t); }
        else { settled=0; lane.scrollIntoView({block:'center'}); }
      }
      if(++n>14) clearInterval(t);
    },200);
    return true;
  };
})();

/* =========================================================================
 * ax_outputs.js — 산출물 · KPI 트래커 탭
 * -------------------------------------------------------------------------
 * 산출물은 두 층이다. 각 층의 "이름"이 어디서 오는지가 핵심이다.
 *   ① 전략과제 기대산출물 : ax_outputs(kind='goal') 가 원본 — 이 화면에서 추가·수정·삭제한다.
 *      (예전에는 index.html 의 TASKS[].outcome 하드코딩이었고, DB로 이관했다)
 *   ② 세부과제 산출물     : ax_schedules.deliverable 이 원본 — 이름은 세부계획에서만 고친다.
 *      ax_outputs 는 그 행의 파일·링크만 보관하고, 이름은 표시에 쓰지 않는다.
 *      쉼표로 여러 개를 적으면 나눠서 하나씩 파일·링크를 받는다(sched_id 뒤에 '#순번').
 *      따라서 세부계획에서 산출물명을 바꾸면 이 탭도 즉시 따라간다(사본 불일치 없음).
 * 저장은 ax_outputs 한 테이블. kind='goal'(task_id+idx) / 'sched'(sched_id) 로 구분.
 *
 * 지표: 전략별 "산출물 등록률" = 세부과제 산출물 중 파일이나 링크가 올라온 비율.
 *   예정·진행중·완료 같은 상태는 두지 않는다. DB 의 status 열은 화면에서 읽지 않는다.
 *   이는 일정 진척률(taskProgress)과 별개의 지표다 — 혼동 주의.
 * 수량형 기대산출물(예: "AI Agent 30종")은 목표/실적을 입력해 진행률을 직접 트래킹한다.
 * index.html 은 건드리지 않는다 — 탭·뷰를 런타임에 주입한다.
 * =======================================================================*/
(function(){
  'use strict';

  const BUCKET='ax';
  let OUT={};            // key -> row(ax_outputs)
  let mounted=false;

  /* ── 접근자 (index.html 의 const/let 은 window 에 없다) ── */
  function _sb(){
    if(typeof window!=='undefined' && window.supa) return window.supa;
    try{ if(typeof supa!=='undefined' && supa) return supa; }catch(e){}
    return null;
  }
  function _tasks(){
    try{ if(typeof TASKS!=='undefined' && TASKS) return TASKS; }catch(e){}
    return (window.TASKS)||[];
  }
  function _sched(id){
    try{ if(typeof schedCache!=='undefined' && schedCache) return schedCache[id]||[]; }catch(e){}
    return [];
  }
  function _me(){
    try{ if(typeof whoAmI==='function') return whoAmI(); }catch(e){}
    return '';
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(m){ try{ if(typeof window.toast==='function') return window.toast(m); }catch(e){} }

  /* ── "AI Agent 30종" → {target:30, unit:'종'} · 없으면 완료체크형 ── */
  function parseTarget(text){
    const m=String(text||'').match(/(\d+)\s*(종|명|건|편|개|대)/);
    return m ? {target:+m[1], unit:m[2]} : null;
  }

  /* ── Storage 키: ASCII 만 남기고 확장자는 보존 ── */
  function _key(name){
    const s=String(name||'file');
    const i=s.lastIndexOf('.');
    const ext=(i>0? s.slice(i+1):'').replace(/[^A-Za-z0-9]/g,'').slice(0,8).toLowerCase();
    const base=(i>0? s.slice(0,i):s).replace(/[^A-Za-z0-9._-]/g,'').slice(0,40);
    return Date.now()+'_'+(base||'file')+(ext?'.'+ext:'');
  }

  /* ── 정의된 산출물 목록(두 층) ──
   *  기대산출물(goal) : ax_outputs 가 원본. (예전엔 TASKS[].outcome 하드코딩이었다)
   *  세부과제 산출물(sched) : ax_schedules.deliverable 이 원본. ax_outputs 는 첨부만 보관.
   *    → 이름은 항상 세부계획에서 읽는다. ax_outputs.text 는 표시에 쓰지 않는다. */
  /* 산출물 칸을 쉼표로 나눈다. 괄호 안 쉼표와 숫자 자릿수 쉼표(1,000)는 나누지 않는다. */
  function splitNames(text){
    const s=String(text||''), out=[]; let dep=0, cur='';
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(/[(\[（]/.test(c)) dep++;
      else if(/[)\]）]/.test(c)) dep=Math.max(0,dep-1);
      if(/[,，、]/.test(c) && !dep && !(c===',' && /\d/.test(s[i-1]||'') && /^\d{3}(?!\d)/.test(s.slice(i+1)))){ out.push(cur); cur=''; }
      else cur+=c;
    }
    out.push(cur);
    return out.map(x=>x.trim()).filter(Boolean);
  }
  /* 나눈 산출물마다 첨부를 보관할 자리(sched_id)를 정한다. 첫 자리는 세부과제 id 그대로, 다음부터는 'id#1','id#2'.
   *  세부과제에서 순서가 바뀌거나 중간에 끼워 넣어도 첨부가 따라가도록 저장된 이름이 같은 자리를 먼저 찾고,
   *  (나누기 전에 올린 첨부는 이름이 통째로 저장돼 있어 첫 이름으로 본다)
   *  없으면 같은 순번(이름을 고친 경우), 그것도 쓰였으면 빈 자리를 쓴다. */
  function slotsOf(tid,id,names){
    const sid=n=>n?id+'#'+n:String(id), row=n=>OUT[tid+'|sched|'+sid(n)];
    const norm=x=>String(x||'').replace(/\s+/g,''), used={}, got=[];
    let max=names.length; while(row(max)) max++;
    names.forEach((nm,i)=>{ for(let n=0;n<max;n++) if(!used[n] && row(n) && norm(splitNames(row(n).text)[0])===norm(nm)){ used[n]=1; got[i]=n; break; } });
    names.forEach((nm,i)=>{
      if(got[i]!==undefined) return;
      let n=i; if(used[n]){ n=0; while(used[n]||row(n)) n++; }
      used[n]=1; got[i]=n;
    });
    return got.map(n=>({n, sid:sid(n)}));
  }
  function rows(){
    const out=[];
    _tasks().forEach(t=>{
      Object.keys(OUT).forEach(k=>{
        const s=OUT[k];
        if(!s || s.kind!=='goal' || s.task_id!==t.id) return;
        out.push({key:t.id+'|goal|'+(s.idx||0), task_id:t.id, kind:'goal', idx:(s.idx||0), sched_id:null,
                  text:String(s.text||''), sub:'', due:'', guess:parseTarget(String(s.text||''))});
      });
      _sched(t.id).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).forEach(r=>{
        const names=splitNames(r.deliverable); if(!names.length) return;
        const slots=slotsOf(t.id,r.id,names);
        names.forEach((d,i)=>out.push({key:t.id+'|sched|'+slots[i].sid, task_id:t.id, kind:'sched', idx:slots[i].n, sched_id:slots[i].sid,
                  text:d, sub:(r.seq||'')+' '+(r.name||''), due:r.end_date||'',
                  rowPct:Math.max(0,Math.min(100,+(r.progress||0))), guess:parseTarget(d)}));
      });
    });
    out.sort((a,b)=> a.task_id.localeCompare(b.task_id) || (a.kind===b.kind?0:(a.kind==='goal'?-1:1)) || (a.kind==='goal'?a.idx-b.idx:0));
    return out;
  }

  function _authed(){ try{ if(typeof authUser!=='undefined') return !!authUser; }catch(e){} return !!window.authUser; }

  /* ── 기대산출물 추가/삭제 (ax_outputs kind='goal' 이 원본) ── */
  async function addGoal(tid, txt){
    const sb=_sb(); if(!sb) return;
    // idx 는 해당 과제에서 가장 큰 값 +1 (삭제 후 빈 번호는 재사용하지 않는다)
    let mx=-1;
    Object.keys(OUT).forEach(k=>{ const s=OUT[k]; if(s&&s.kind==='goal'&&s.task_id===tid) mx=Math.max(mx,+(s.idx||0)); });
    try{
      const {data,error}=await sb.from('ax_outputs').insert({
        task_id:tid, kind:'goal', idx:mx+1, text:txt, status:'예정', done:false,
        updated_at:new Date().toISOString()
      }).select().single();
      if(error) throw error;
      OUT[tid+'|goal|'+data.idx]=data;
      try{ if(typeof window.audit==='function') window.audit('기대산출물 추가', tid+' · '+txt); }catch(e){}
      toast('기대산출물을 추가했어요.'); render();
    }catch(e){ console.warn('[outputs] addGoal:',e&&e.message); toast('추가 실패: '+(e&&e.message||'')); }
  }
  async function delGoal(r){
    const sb=_sb(); if(!sb) return;
    const cur=OUT[r.key]; if(!cur||!cur.id){ toast('삭제할 항목을 찾지 못했어요.'); return; }
    try{
      const {error}=await sb.from('ax_outputs').delete().eq('id',cur.id);
      if(error) throw error;
      delete OUT[r.key];
      try{ if(typeof window.audit==='function') window.audit('기대산출물 삭제', r.task_id+' · '+r.text); }catch(e){}
      toast('삭제했어요.'); render();
    }catch(e){ console.warn('[outputs] delGoal:',e&&e.message); toast('삭제 실패: '+(e&&e.message||'')); }
  }

  /* ── 등록 판정: 파일이나 링크가 있으면 등록으로 센다 ── */
  function hasAttach(r){ const s=OUT[r.key]||{}; return !!(s.file_path||s.link); }
  /* 전략과제별 산출물 등록률 (세부과제 산출물 기준) */
  function laneStat(tid, list){
    const mic=list.filter(r=>r.task_id===tid && r.kind==='sched');
    const dn=mic.filter(hasAttach).length;
    return {done:dn, total:mic.length, pct: mic.length?Math.round(dn/mic.length*100):0};
  }

  /* ── 진행률: 수량형이면 실적/목표, 아니면 완료 0/100 ── */
  function pctOf(r,s){
    if(!s) return 0;
    const tg=+(s.target_num||0);
    if(tg>0) return Math.max(0,Math.min(100,Math.round((+(s.current_num||0)/tg)*100)));
    return s.done?100:0;
  }

  /* ── 데이터 ── */
  async function load(){
    const sb=_sb(); if(!sb) return;
    try{
      const {data,error}=await sb.from('ax_outputs').select('*');
      if(error) throw error;
      OUT={};
      (data||[]).forEach(r=>{
        const k = r.kind==='sched' ? (r.task_id+'|sched|'+r.sched_id) : (r.task_id+'|goal|'+(r.idx||0));
        OUT[k]=r;
      });
    }catch(e){ console.warn('[outputs] load:',e&&e.message); }
  }
  async function save(row,patch){
    const sb=_sb(); if(!sb) return;
    const cur=OUT[row.key];
    const body=Object.assign({
      task_id:row.task_id, kind:row.kind, idx:row.idx, sched_id:row.sched_id,
      text:row.text, updated_at:new Date().toISOString()
    }, patch);
    try{
      if(cur&&cur.id){
        // sched 산출물의 이름은 세부계획이 원본이다. 저장할 때마다 사본을 최신으로 맞춰 둔다.
        const up=Object.assign({updated_at:new Date().toISOString()}, patch);
        if(row.kind==='sched' && String(cur.text||'')!==String(row.text||'') && patch.text===undefined) up.text=row.text;
        const {data,error}=await sb.from('ax_outputs').update(up).eq('id',cur.id).select().single();
        if(error) throw error; OUT[row.key]=data;
      }else{
        const {data,error}=await sb.from('ax_outputs').insert(body).select().single();
        if(error) throw error; OUT[row.key]=data;
      }
      try{ if(typeof window.audit==='function') window.audit('산출물 변경', row.text); }catch(e){}
      render();
    }catch(e){ console.warn('[outputs] save:',e&&e.message); toast('저장 실패: '+(e&&e.message||'')); }
  }

  /* ── 스타일 (Jira 스타일 3단 보드) ── */
  function styles(){
    if(document.getElementById('axOutStyles')) return;
    const st=document.createElement('style'); st.id='axOutStyles';
    st.textContent=`
    #v-outputs .op-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
    #v-outputs .op-kpi{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px 14px}
    #v-outputs .op-kpi b{display:block;font-size:24px;font-weight:700;color:var(--text);line-height:1.1;font-variant-numeric:tabular-nums}
    #v-outputs .op-kpi span{font-size:12px;color:var(--muted)}
    #v-outputs .op-hint{font-size:12px;color:var(--muted);margin-bottom:14px;line-height:1.6}

    /* 목표 그룹 */
    #v-outputs .gz{margin-bottom:14px}
    #v-outputs .gz-h{display:flex;align-items:center;gap:9px;padding:9px 12px;cursor:pointer;
      background:var(--card);border:1px solid var(--border);border-left:4px solid var(--c);border-radius:10px}
    #v-outputs .gz-h:hover{background:rgba(0,61,148,.04)}
    #v-outputs .gz-tg{font-size:12px;color:var(--muted);width:12px;text-align:center}
    #v-outputs .gz-n{flex:1;min-width:0;font-size:14px;font-weight:700;color:var(--c);
      overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #v-outputs .gz-c{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
    #v-outputs .gz-b{display:none;margin-top:12px}
    #v-outputs .gz.open .gz-b{display:block}

    /* 스윔레인 */
    #v-outputs .sw{display:grid;grid-template-columns:1fr 1.2fr 1.5fr;gap:16px;background:var(--bg);
      padding:14px;border-radius:12px;border:1px solid var(--border);margin-bottom:12px}
    #v-outputs .swc{display:flex;flex-direction:column;gap:9px;min-width:0}
    #v-outputs .swh{font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.04em}
    #v-outputs .swh i{font-style:normal;background:var(--border);color:var(--text);padding:1px 6px;
      border-radius:9px;font-size:12px;margin-left:4px;font-variant-numeric:tabular-nums}
    #v-outputs .swh .gadd{float:right;background:var(--bg);border:1px solid var(--border);border-radius:6px;
      width:20px;height:20px;line-height:1;cursor:pointer;color:var(--muted);font-weight:700;padding:0}
    #v-outputs .swh .gadd:hover{border-color:var(--c);color:var(--c);background:var(--card)}
    /* 자리는 늘 잡아 두고 보이기만 바꾼다. 마우스를 올릴 때 파일 버튼이 밀려 삭제가 그 자리에 오던 문제 방지 */
    #v-outputs .gops{display:flex;gap:4px;margin-left:auto;visibility:hidden}
    #v-outputs .jc:hover .gops,#v-outputs .jc:focus-within .gops{visibility:visible}
    @media(hover:none){#v-outputs .gops{visibility:visible}}
    #v-outputs .mn{font-size:14px;font-weight:700;color:var(--text);line-height:1.45;flex:1;min-width:0;word-break:break-word}
    #v-outputs .jc{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:12px;
      box-shadow:0 1px 3px rgba(0,0,0,.04);transition:box-shadow .18s,border-color .18s}
    #v-outputs .jc:hover{box-shadow:0 4px 12px rgba(0,61,148,.10);border-color:var(--c)}
    #v-outputs .mc .mt{font-size:15px;font-weight:700;color:var(--text);line-height:1.4;margin-bottom:11px}
    #v-outputs .mc .mp{display:flex;align-items:center;gap:8px}
    #v-outputs .mc .mb{flex:1;height:8px;background:var(--track);border-radius:4px;overflow:hidden}
    #v-outputs .mc .mb i{display:block;height:100%;background:var(--c);border-radius:4px}
    #v-outputs .mc .mv{font-size:12px;font-weight:700;color:var(--c);font-variant-numeric:tabular-nums}
    #v-outputs .mc .mm{font-size:12px;color:var(--muted);margin-top:8px}

    #v-outputs .cl{display:flex;align-items:flex-start;gap:8px;cursor:pointer;font-size:14px;
      font-weight:700;line-height:1.4;color:var(--text)}
    #v-outputs .cl input{margin-top:3px;accent-color:var(--c);cursor:pointer;flex:0 0 auto}
    #v-outputs .num{display:flex;align-items:center;gap:5px;margin:9px 0 0 21px}
    #v-outputs .num input{width:46px;padding:3px 5px;border:1px solid var(--border);border-radius:5px;
      background:var(--bg);color:var(--text);font-family:inherit;font-size:12px;text-align:right;
      font-variant-numeric:tabular-nums}
    #v-outputs .num em{font-style:normal;font-size:12px;color:var(--muted)}
    #v-outputs .num b{margin-left:auto;font-size:12px;font-weight:700;color:var(--c)}

    #v-outputs .scroll{display:flex;flex-direction:column;gap:9px;max-height:290px;overflow-y:auto;
      padding-right:4px;overscroll-behavior:contain}
    #v-outputs .scroll::-webkit-scrollbar{width:5px}
    #v-outputs .scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}
    #v-outputs .sh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:5px}
    #v-outputs .sd{font-size:12px;color:var(--muted);margin:0 0 9px 21px;line-height:1.45}
    #v-outputs .sf{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-left:21px;
      padding-top:8px;border-top:1px dashed var(--border)}
    #v-outputs .due{font-size:12px;color:var(--muted);font-weight:700;white-space:nowrap}
    #v-outputs .acts{display:flex;gap:5px}
    #v-outputs .bs{background:var(--bg);border:1px solid var(--border);border-radius:5px;padding:3px 8px;
      font-size:12px;font-weight:700;color:var(--text);cursor:pointer;transition:.15s;font-family:inherit;white-space:nowrap}
    #v-outputs .bs:hover{background:var(--c);color:#fff;border-color:var(--c)}
    #v-outputs .bs.on{border-color:var(--c);color:var(--c)}
    #v-outputs .grp{display:inline-flex;gap:0}
    #v-outputs .grp .bs{border-radius:0}
    #v-outputs .grp .bs:first-child{border-radius:5px 0 0 5px}
    #v-outputs .grp .bs:last-child{border-radius:0 5px 5px 0;border-left:none}
    #v-outputs .grp .bs.mini{padding:3px 5px;font-size:12px;border-left:none}
    #v-outputs .bs.mini.del:hover{background:var(--danger);border-color:var(--danger);color:var(--color-on-primary)}
    #v-outputs .jc .sf{flex-wrap:wrap}
    #v-outputs .none{font-size:12px;color:var(--muted);padding:10px 2px}

    @media(max-width:1024px){
      #v-outputs .sw{grid-template-columns:1fr}
      #v-outputs .scroll{max-height:none}
    }`;
    document.head.appendChild(st);
  }

  /* ── 렌더 ── */
  function render(){
    const view=document.getElementById('v-outputs'); if(!view) return;
    document.dispatchEvent(new Event('ax-outputs'));   // AI-HOS 사이드바도 같은 목록으로 갱신
    const list=rows();
    const micAll=list.filter(r=>r.kind==='sched');
    const done=micAll.filter(hasAttach).length;
    const files=list.filter(hasAttach).length;
    const goals=list.filter(r=>r.kind==='goal').length;
    // 닫힘은 '0' 으로 표시한다. 예전엔 빈 문자열이라 ||'1' 에 걸려 목표1이 다시 열렸다(접기 불가 버그).
    if(view.dataset.g===undefined || view.dataset.g==='') view.dataset.g='1';
    const openG=view.dataset.g;

    const zones=[1,2,3].map(g=>{
      let G={}; try{ if(typeof GOALS!=='undefined' && GOALS && GOALS['G'+g]) G=GOALS['G'+g]; }catch(e){}
      if(!G.name) G=(window.GOALS&&window.GOALS['G'+g])||{};
      const hex=G.hex||['','#003D94','#0e8c86','#c1791d'][g];
      const mine=_tasks().filter(t=>String(t.goal)===String(g));
      if(!mine.length) return '';
      const all=list.filter(r=>mine.some(t=>t.id===r.task_id) && r.kind==='sched');
      const dn=all.filter(hasAttach).length;
      const op=String(openG)===String(g)?' open':'';
      return `<div class="gz${op}" data-g="${g}" style="--c:${hex}">
        <div class="gz-h"><span class="gz-tg">${op?'▾':'▸'}</span>
          <span class="gz-n">${esc((G.no||'')+' '+(G.name||('목표'+g)))}</span>
          <span class="gz-c">산출물 ${dn}/${all.length}</span></div>
        <div class="gz-b">${mine.map(t=>lane(t,hex,list)).join('')}</div></div>`;
    }).join('');

    view.innerHTML=`<div class="wrap">
      <div class="sec-title">산출물</div>
      <p class="op-hint">사업계획서에 정의된 산출물입니다. <b>세부과제 산출물</b>의 이름은 세부과제(WBS)의 산출물 열이 원본이라 그곳에서 고치면 여기도 함께 바뀝니다. 쉼표(,)로 여러 개를 적으면 하나씩 따로 등록할 수 있습니다.
      전략별 <b>산출물 등록률</b>은 파일이나 링크가 올라온 건수 기준이며, 일정 진척률과는 다른 지표입니다.
      기대산출물은 ＋ 버튼으로 직접 추가·수정할 수 있습니다.</p>
      <div class="op-sum">
        <div class="op-kpi"><b>${done}/${micAll.length}</b><span>세부과제 산출물 등록</span></div>
        <div class="op-kpi"><b>${goals}</b><span>전략과제 기대산출물</span></div>
        <div class="op-kpi"><b>${list.length-goals}</b><span>세부과제 산출물</span></div>
        <div class="op-kpi"><b>${files}</b><span>파일·링크 등록(기대산출물 포함)</span></div>
      </div>${zones}</div>`;
  }

  function lane(t,hex,list){
    const mid=list.filter(r=>r.task_id===t.id&&r.kind==='goal');
    const mic=list.filter(r=>r.task_id===t.id&&r.kind==='sched');
    const st=laneStat(t.id,list);
    const n=_sched(t.id).length;
    return `<div class="sw" data-t="${esc(t.id)}" style="--c:${hex}">
      <div class="swc"><div class="swh">전략 개요</div>
        <div class="jc mc"><div class="mt">${esc(t.id)} ${esc(t.title)}</div>
          <div class="mp" title="세부과제 산출물 중 파일이나 링크가 올라온 비율입니다. 일정 진척률과는 다릅니다.">
            <span class="mb"><i style="width:${st.pct}%"></i></span>
            <span class="mv">${st.done}/${st.total}</span></div>
          <div class="mm">산출물 등록률 ${st.pct}% · ${esc(t.team||'-')} · 세부과제 ${n}건</div></div></div>
      <div class="swc"><div class="swh">기대 산출물<i>${mid.length}</i>
          <button class="gadd" data-act="gadd" data-t="${esc(t.id)}" title="기대산출물 추가">＋</button></div>
        ${mid.length?mid.map(r=>midCard(r)).join(''):'<div class="none">등록된 기대산출물이 없습니다.</div>'}</div>
      <div class="swc"><div class="swh">세부과제 산출물<i>${mic.length}</i></div>
        ${mic.length?`<div class="scroll">${mic.map(r=>micCard(r)).join('')}</div>`
                    :'<div class="none">세부과제에 산출물이 기재되지 않았습니다.</div>'}</div>
    </div>`;
  }

  /* ── 첨부(파일·링크) 조작 버튼 — 기대산출물·세부과제 산출물이 함께 쓴다 ──
   *  올린 뒤에도 교체()·삭제(✕)가 가능해야 한다. 예전엔 열기만 됐다. */
  function attachBtns(r){
    const s=OUT[r.key]||{}, k=esc(r.key), fn=esc(s.file_name||'');
    const file = s.file_path
      ? '<span class="grp"><button class="bs on" data-act="open" data-k="'+k+'" title="'+(fn||'첨부파일')+' 보기">파일</button>'
        +'<button class="bs mini" data-act="down" data-k="'+k+'" title="다운로드" aria-label="다운로드"><svg class="i" aria-hidden="true"><use href="#i-down"/></svg></button>'
        +'<button class="bs mini" data-act="refile" data-k="'+k+'" title="다른 파일로 교체"><svg class="i" aria-hidden="true"><use href="#i-refresh"/></svg></button>'
        +'<button class="bs mini del" data-act="delfile" data-k="'+k+'" title="첨부파일 삭제">✕</button></span>'
      : '<button class="bs" data-act="up" data-k="'+k+'">＋파일</button>';
    const link = s.link
      ? '<span class="grp"><button class="bs on" data-act="openlink" data-k="'+k+'" title="'+esc(s.link)+'">링크</button>'
        +'<button class="bs mini" data-act="link" data-k="'+k+'" title="링크 수정"><svg class="i" aria-hidden="true"><use href="#i-edit"/></svg></button>'
        +'<button class="bs mini del" data-act="dellink" data-k="'+k+'" title="링크 삭제">✕</button></span>'
      : '<button class="bs" data-act="link" data-k="'+k+'">＋링크</button>';
    return file+link;
  }

  function midCard(r){
    const s=OUT[r.key]||{};
    // 이름에서 수량을 추정한다(예: "AI Agent 30종"). 기대산출물이 DB로 옮겨진 뒤에도
    // 목표치가 아직 비어 있으면 추정값을 기본으로 보여준다.
    const tg=+(s.target_num||(r.guess?r.guess.target:0))||0;
    const cur=+(s.current_num||0);
    const unit=s.unit||(r.guess?r.guess.unit:'');
    const numeric=tg>0||!!r.guess;
    const pct=pctOf(r,s);
    return `<div class="jc"><label class="cl"><input type="checkbox" data-act="done" data-k="${esc(r.key)}"
        ${s.done?'checked':''} ${numeric?'disabled title="수량 입력으로 자동 판정"':''}><span>${esc(r.text)}</span></label>
      ${numeric?`<div class="num"><input data-act="cur" data-k="${esc(r.key)}" value="${cur}"><em>/</em>
        <input data-act="tg" data-k="${esc(r.key)}" value="${tg}"><em>${esc(unit)}</em><b>${pct}%</b></div>`:''}
      <div class="sf"><div class="acts">${attachBtns(r)}</div>
        <div class="gops"><button class="bs" data-act="gedit" data-k="${esc(r.key)}" title="이름 수정"><svg class="i" aria-hidden="true"><use href="#i-edit"/></svg></button>
        <button class="bs" data-act="gdel" data-k="${esc(r.key)}" title="삭제"><svg class="i" aria-hidden="true"><use href="#i-trash"/></svg></button></div></div></div>`;
  }

  function micCard(r){
    const s=OUT[r.key]||{};
    return `<div class="jc">
      <div class="sh"><span class="mn">${esc(r.text)}</span></div>
      ${r.sub?`<div class="sd">${esc(r.sub)}</div>`:''}
      <div class="sf"><span class="due">${r.due?'~'+esc(r.due):'기한 미정'}</span>
        <div class="acts">${attachBtns(r)}</div></div></div>`;
  }

  /* ── 첨부 열기 (이 탭과 AI-HOS 사이드바가 함께 쓴다) ── */
  async function openAttach(key,act){
    const s=OUT[key]||{};
    if(act==='openlink'){
      if(!s.link) return;
      // http(s) 만 새 창으로 연다. 내부 파일서버 경로(\\server\...)는 열 수 없어 복사용으로 안내한다.
      if(/^https?:\/\//i.test(s.link)) window.open(s.link,'_blank','noopener');
      else { prompt('내부 경로입니다. 복사해서 탐색기에 붙여넣으세요.', s.link); }
      return;
    }
    const sb=_sb(); if(!sb||!s.file_path||!window.axFileView) return;
    const name=s.file_name||s.file_path.split('/').pop();
    const load=async()=>{ const {data,error}=await sb.storage.from(BUCKET).download(s.file_path); if(error) throw error; return data; };
    if(act==='down'){
      try{ window.axFileView.save(await load(),name); }
      catch(err){ toast(_authed()?'다운로드 실패':'구글 로그인 후 받을 수 있어요.'); }
      return;
    }
    window.axFileView.open({name, load, denied:()=>!_authed()});
  }
  /* 전략과제 하나의 산출물 목록 (읽기 전용) */
  function listOf(tid){
    return rows().filter(r=>r.task_id===tid).map(r=>{ const s=OUT[r.key]||{};
      return {key:r.key, kind:r.kind, text:r.text, sub:r.sub, file:s.file_path?(s.file_name||'첨부파일'):'', link:s.link||''}; });
  }

  /* ── 이벤트 ── */
  function bind(view){
    view.addEventListener('click',async e=>{
      const gh=e.target.closest('.gz-h');
      if(gh){ const z=gh.parentElement; view.dataset.g = z.classList.contains('open')?'0':z.dataset.g; render(); return; }
      const b=e.target.closest('[data-act]'); if(!b) return;
      const act=b.dataset.act, key=b.dataset.k;

      // 기대산출물 추가는 대상 행이 없으므로 먼저 처리한다
      if(act==='gadd'){
        if(!_authed()){ toast('구글 로그인 후 추가할 수 있어요.'); return; }
        const tid=b.dataset.t;
        const v=prompt('추가할 기대산출물 이름'); if(v===null) return;
        const txt=v.trim(); if(!txt) return;
        await addGoal(tid,txt); return;
      }

      const r=rows().find(x=>x.key===key); if(!r) return;
      const s=OUT[key]||{};
      if(act==='gedit'){
        if(!_authed()){ toast('구글 로그인 후 수정할 수 있어요.'); return; }
        const v=prompt('기대산출물 이름 수정', r.text); if(v===null) return;
        const txt=v.trim(); if(!txt||txt===r.text) return;
        await save(r,{text:txt}); return;
      }
      if(act==='gdel'){
        if(!_authed()){ toast('구글 로그인 후 삭제할 수 있어요.'); return; }
        if(!confirm('이 기대산출물을 삭제할까요?\n\n'+r.text)) return;
        await delGoal(r); return;
      }
      if(act==='done'){ await save(r,{done:b.checked, status:b.checked?'완료':'예정'}); return; }
      if(act==='link'){
        if(!_authed()){ toast('구글 로그인 후 편집할 수 있어요.'); return; }
        const v=prompt('파일서버 경로 또는 URL', s.link||''); if(v===null) return;
        await save(r,{link:v.trim()}); return;
      }
      if(act==='openlink' || act==='open' || act==='down'){ await openAttach(key,act); return; }
      if(act==='dellink'){
        if(!_authed()){ toast('구글 로그인 후 삭제할 수 있어요.'); return; }
        if(!confirm('링크를 삭제할까요?\n\n'+s.link)) return;
        await save(r,{link:null}); toast('링크를 삭제했어요.'); return;
      }
      if(act==='delfile'){
        if(!_authed()){ toast('구글 로그인 후 삭제할 수 있어요.'); return; }
        if(!s.file_path) return;
        if(!confirm('첨부파일을 삭제할까요?\n\n'+(s.file_name||s.file_path))) return;
        const sb=_sb(); if(!sb) return;
        try{
          // 스토리지 실물을 먼저 지우고, 그 다음 참조를 비운다(고아 파일 방지).
          await sb.storage.from(BUCKET).remove([s.file_path]);
          await save(r,{file_path:null, file_name:null});
          toast('첨부파일을 삭제했어요.');
        }catch(err){ toast('삭제 실패: '+(err&&err.message||'')); }
        return;
      }
      if(act==='up' || act==='refile'){
        if(!_authed()){ toast('구글 로그인 후 첨부할 수 있어요.'); return; }
        const oldPath = (act==='refile') ? s.file_path : null;
        const inp=document.createElement('input'); inp.type='file';
        inp.onchange=async()=>{
          const f=inp.files&&inp.files[0]; if(!f) return;
          const sb=_sb(); if(!sb) return;
          // Supabase Storage 키는 ASCII 만 허용한다. 한글 파일명은 Invalid key 로 업로드가 실패했다.
          // 저장 경로는 ASCII 로 안전하게 만들고, 원래 파일명은 file_name 에 따로 보관한다.
          const path='outputs/'+r.task_id+'/'+_key(f.name);
          try{ const {error}=await sb.storage.from(BUCKET).upload(path,f,{upsert:true});
            if(error) throw error;
            await save(r,{file_path:path, file_name:f.name});
            // 교체였다면 이전 파일을 정리한다. 실패해도 본 동작은 이미 성공이므로 무시한다.
            if(oldPath && oldPath!==path){ try{ await sb.storage.from(BUCKET).remove([oldPath]); }catch(_){} }
            toast(act==='refile'?'파일을 교체했어요.':'업로드 완료');
          }catch(err){ toast('업로드 실패: '+(err&&err.message||'')); }
        };
        inp.click(); return;
      }
    });
    view.addEventListener('change',async e=>{
      const i=e.target.closest('input[data-act="cur"],input[data-act="tg"]'); if(!i) return;
      const r=rows().find(x=>x.key===i.dataset.k); if(!r) return;
      const box=i.closest('.num');
      const cur=+(box.querySelector('[data-act="cur"]').value||0);
      const tg=+(box.querySelector('[data-act="tg"]').value||0);
      const c=Math.max(0,Math.min(tg||cur,cur));
      await save(r,{current_num:c, target_num:tg, unit:(r.guess?r.guess.unit:''), done:tg>0&&c>=tg});
    });
  }

  /* ── 탭 주입 ── */
  function mount(){
    if(mounted) return;
    const nav=document.querySelector('nav.tabs');
    const main=document.querySelector('main.main');
    if(!nav||!main||!document.getElementById('v-overview')) return;
    styles();

    const tab=document.createElement('div');
    tab.className='tab'; tab.dataset.t='outputs';
    tab.title='사업계획서에 정의된 기대산출물·세부과제 산출물을 한 곳에서 관리';
    tab.textContent='산출물';
    nav.appendChild(tab);

    const view=document.createElement('div');
    view.className='view'; view.id='v-outputs';
    main.appendChild(view);
    bind(view);

    tab.addEventListener('click',()=>{
      document.querySelectorAll('nav.tabs .tab').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('main.main .view').forEach(x=>x.classList.remove('active'));
      tab.classList.add('active'); view.classList.add('active');
      const tb=document.getElementById('tbTitle'); if(tb) tb.textContent=tab.textContent.trim();
      document.getElementById('sidebar')?.classList.remove('open');
      try{ if(typeof window.myView!=='undefined') window.myView='산출물'; }catch(e){}
      try{ if(typeof window.updatePresence==='function') window.updatePresence(); }catch(e){}
      render();
    });

    mounted=true;
    load().then(render);

    // 세부계획이 바뀌면 산출물 목록도 따라간다
    const orig=window.renderOverview;
    if(typeof orig==='function' && !orig.__opHooked){
      const w=function(){ const r=orig.apply(this,arguments); try{ render(); }catch(e){} return r; };
      w.__opHooked=true; window.renderOverview=w;
    }
    // 다른 사람이 바꾼 산출물 실시간 반영
    const sb=_sb();
    if(sb){ try{
      sb.channel('ax_outputs_rt')
        .on('postgres_changes',{event:'*',schema:'public',table:'ax_outputs'},()=>{ load().then(render); })
        .subscribe();
    }catch(e){} }
  }

  let n=0;
  const t=setInterval(()=>{ if(++n>60){ clearInterval(t); return; } mount(); if(mounted) clearInterval(t); },500);
  mount();

  window.axOutputs={ render, load, mount, list:listOf, open:openAttach };
})();
