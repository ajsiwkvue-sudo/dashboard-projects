(function(){
'use strict';
const $=s=>document.querySelector(s), ic=n=>'<svg class="i" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const IC={overview:'dash',route:'route',tasks:'list',analytics:'chart',ops:'note',bench:'build',outputs:'box',arch:'net',settings:'set'};
const SUB={overview:'사업 전체 진척률과 오늘 할 세부과제를 한눈에 봅니다.',tasks:'12개 전략과제를 갤러리, 표, 보드로 봅니다. 보드에서는 끌어서 상태를 바꿉니다.',analytics:'부서별 담당 과제와 세부과제 진척을 봅니다.',route:'사업 단계와 핵심목표별 간트를 봅니다.',bench:'다른 병원과 기업의 AX 사례를 봅니다.'};
// 상단바
const top=document.createElement('header'); top.id='nhTop';
top.innerHTML='<button class="nh-btn" id="nhMenu" type="button" aria-label="메뉴 열고 닫기">'+ic('menu')+'</button><span class="logo-plate"><img class="brand-logo" alt="국민건강보험 일산병원"></span><span class="sep"></span><span class="tool-name">AX 추진대시보드</span><span class="sp"></span>'+
 '<button class="nh-btn" id="nhPrint" type="button" aria-label="인쇄">'+ic('print')+'<span class="lb">인쇄</span></button><button class="nh-btn" id="nhTheme" type="button" aria-label="라이트·다크 전환"></button><button class="nh-btn" id="nhHelp" type="button" aria-label="사용법">'+ic('help')+'<span class="lb">사용법</span></button>';
document.body.prepend(top); top.querySelector('img').src='design/logo.svg';
const chip=$('#userChip'); chip.className='nh-btn'; chip.setAttribute('aria-label','로그인 사용자'); top.appendChild(chip);
const chipIcon=()=>{ if(!chip.querySelector('.i')){ const t=chip.textContent.trim(); chip.innerHTML=ic('user')+'<span class="lb"></span>'; chip.querySelector('.lb').id='userName'; chip.querySelector('.lb').textContent=t; } };
chipIcon(); new MutationObserver(chipIcon).observe(chip,{childList:true,subtree:true,characterData:true});
const th=()=>{ const d=document.documentElement.getAttribute('data-theme')==='dark'; $('#nhTheme').innerHTML=ic(d?'sun':'moon')+'<span class="lb">'+(d?'라이트':'다크')+'</span>'; };
$('#nhTheme').onclick=()=>toggleTheme(); th(); new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
$('#nhPrint').onclick=()=>window.print();
const side=$('#sidebar'), small=()=>matchMedia('(max-width:860px)').matches;
$('#nhMenu').onclick=()=>{ if(small()){ side.classList.toggle('open'); if(side.classList.contains('open')) side.querySelector('.tab.active').focus(); } else toggleSidebar(); };
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&side.classList.contains('open')){ side.classList.remove('open'); $('#nhMenu').focus(); } });
// 상태바
const st=document.createElement('footer'); st.id='nhStat'; st.appendChild($('#liveBadge'));
st.insertAdjacentHTML('beforeend','<span class="sp"></span><span class="org">국민건강보험 일산병원 · AX 추진대시보드</span>'); document.body.appendChild(st);
$('.side-foot').insertAdjacentHTML('beforeend','<div class="nh-priv">사업 진행 상황만 적는 도구입니다. <b>환자 정보는 입력하지 마세요.</b> 입력한 내용은 공용 DB에 저장됩니다.</div>');
// 설정 화면
const mf=JSON.parse($('#toolManifest').textContent), esc=s=>{const d=document.createElement('i');d.textContent=s;return d.innerHTML;};
const tb=(h,r)=>'<div class="nh-scroll"><table class="nh-t"><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+r.map(x=>'<tr>'+x.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const v=document.createElement('section'); v.className='view'; v.id='v-settings';
v.innerHTML='<div class="wrap"><div class="nh-vh"><h2>설정</h2><p class="nh-vs">이 도구가 다루는 값과 사용법을 봅니다.</p></div><div class="card"><h3>입출력 필드</h3><h4>입력</h4>'+tb(['항목','필드','입력하는 곳'],mf.input)+'<h4>출력</h4>'+tb(['항목','계산 기준','보이는 곳'],mf.output)+'</div>'+
 '<div class="card"><h3>사용 설명서</h3><ul><li>보기는 누구나 할 수 있고, 수정은 구글 로그인 뒤에 할 수 있습니다.</li><li>세부과제의 실제완료율을 고치면 개요, 진척 분석, 사업 타임라인의 진척률이 함께 바뀝니다.</li><li>마일스톤을 고치면 사업 타임라인의 단계별 진행률이 바뀝니다.</li><li>메뉴는 끌어서 순서를 바꿀 수 있습니다.</li><li>환자 정보는 입력하지 않습니다.</li></ul></div></div>';
$('#mainScroll').appendChild(v);
const tab=document.createElement('div'); tab.className='tab'; tab.dataset.t='settings'; tab.title='입출력 필드와 사용 설명서'; tab.textContent='설정'; $('#tabbar').appendChild(tab);
tab.onclick=()=>{ document.querySelectorAll('.tab,.view').forEach(x=>x.classList.remove('active')); tab.classList.add('active'); v.classList.add('active'); side.classList.remove('open'); scrollTo(0,0); };
$('#nhHelp').onclick=()=>tab.click();
// 다른 메뉴로 가면 설정 화면을 닫고, 메뉴 글자를 아이콘 + 이름으로 바꾼다
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('.tab'); if(t&&t!==tab){ v.classList.remove('active'); tab.classList.remove('active'); } },true);
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('tab')){ e.preventDefault(); e.target.click(); } });
const cur=()=>document.querySelectorAll('#tabbar .tab').forEach(t=>{ if(!t.querySelector('.ic')){ const n=t.textContent.trim().replace(/^[^\w가-힣]+/,''); t.innerHTML='<span class="ic">'+ic(IC[t.dataset.t]||'dash')+'</span><span class="lb"></span>'; t.querySelector('.lb').textContent=n; t.tabIndex=0; t.setAttribute('role','button'); } const on=t.classList.contains('active'); if(on!==(t.getAttribute('aria-current')==='page')) on?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current'); });
cur(); new MutationObserver(cur).observe($('#tabbar'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
// 화면 제목과 설명
$('#v-overview .wrap').insertAdjacentHTML('afterbegin','<div class="nh-vh"><h2>개요</h2><p class="nh-vs" style="margin-bottom:0">'+SUB.overview+'</p></div>');
['tasks','analytics','route','bench'].forEach(k=>{ const t=document.querySelector('#v-'+k+' .sec-title'); if(t){ const h=t.querySelector('.hint'); if(h)h.remove(); t.insertAdjacentHTML('afterend','<p class="nh-vs">'+SUB[k]+'</p>'); } });
const fab=()=>{ const f=$('#agentFab'); if(f&&!f.querySelector('.i')) f.insertAdjacentHTML('afterbegin',ic('chat')); const home=matchMedia('(max-width:640px)').matches?top:document.body; if(f&&f.parentNode!==home){ home.append($('#axHistBtn')||'',f); } };
const names={fGoal:'핵심목표 고르기',fTeam:'담당팀 고르기',fOwner:'담당자 고르기',fStatus:'상태 고르기',rGoal:'핵심목표 고르기',bmCat:'분류 고르기',axTodoFilter:'담당자 고르기'};
const a11y=()=>{ for(const k in names){ const e=document.getElementById(k); if(e&&!e.hasAttribute('aria-label'))e.setAttribute('aria-label',names[k]); } const l=$('#axTodoList'); if(l)l.tabIndex=0; document.querySelectorAll('#v-ops input,#v-ops select,#v-ops textarea').forEach(e=>{ if(!e.hasAttribute('aria-label'))e.setAttribute('aria-label',e.placeholder||{date:'날짜',checkbox:'완료 표시'}[e.type]||'관련 과제'); }); };
a11y(); setInterval(a11y,400);
fab(); addEventListener('resize',()=>setTimeout(fab,50)); let n=0; const iv=setInterval(()=>{ fab(); if(++n>20) clearInterval(iv); },300);
})();
