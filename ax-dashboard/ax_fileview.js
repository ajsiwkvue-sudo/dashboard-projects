/* =========================================================================
 * ax_fileview.js — 산출물 파일 바로 보기 · 다운로드 · PDF로 저장
 *
 * 산출물 탭과 AI-HOS 사이드바가 함께 쓴다.  axFileView.open({name, load})
 *   name : 파일 이름,  load : Blob 을 돌려주는 함수
 * 파일은 브라우저 안에서만 그린다. 변환하려고 다른 서버로 보내지 않는다.
 * 올라온 문서는 믿을 수 없는 내용으로 보고 sandbox iframe 안에서 연다.
 * =======================================================================*/
(function(){
  'use strict';
  var KIND={docx:'docx',pptx:'pptx',xlsx:'xlsx',xlsm:'xlsx',xls:'xlsx',csv:'xlsx',hwp:'hwp',hwpx:'hwp',html:'html',htm:'html',pdf:'pdf',
    jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',svg:'image',txt:'text',md:'text'};
  var css='.fv{position:fixed;inset:0;z-index:1200;display:flex;background:rgba(10,20,33,.55);padding:20px;box-sizing:border-box}'
  +'.fv-b{flex:1;display:flex;flex-direction:column;max-width:1320px;margin:0 auto;min-width:0;background:var(--card,#fff);color:var(--text,#1b2b3a);border-radius:12px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.35)}'
  +'.fv-b.full{max-width:none}'
  +'.fv-h{display:flex;align-items:center;gap:8px;padding:10px 12px 10px 16px;border-bottom:1px solid var(--border,#d9e1ea)}'
  +'.fv-h h2{flex:1;min-width:0;margin:0;font-size:16px;font-weight:700;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}'
  +'.fv-h button{flex:none;min-height:36px;border:1px solid var(--border,#c3cedb);background:var(--card,#fff);color:var(--text,#1b2b3a);border-radius:8px;padding:6px 12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}'
  +'.fv-h button:hover{border-color:currentColor}.fv-h button.p{background:#003d94;border-color:#003d94;color:#fff}.fv-h button:focus-visible{outline:3px solid #5b9bff;outline-offset:1px}.fv-h button[hidden]{display:none}.fv-h .x{font-size:20px;line-height:1;padding:6px 11px}'
  +'.fv-m{flex:1;position:relative;min-height:0;overflow:hidden;background:#e6ebf1}.fv-m iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff;transform-origin:0 0}.fv-m iframe.w{visibility:hidden}'
  +'.fv-s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:16px;line-height:1.7;color:#1b2b3a;word-break:keep-all}.fv-s[hidden]{display:none}'
  +'@media(max-width:640px){.fv{padding:0}.fv-b{border-radius:0}.fv-h{flex-wrap:wrap;padding:8px 10px}.fv-h h2{flex-basis:calc(100% - 56px);order:-2}.fv-h .x{order:-1}.fv-h button:not(.x){flex:1}}';
  var cur=null;
  function ext(n){var m=/\.([a-z0-9]+)$/i.exec(n||'');return m?m[1].toLowerCase():'';}
  function save(blob,name){var a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);}
  /* 올라온 HTML : 격리된 채로 실행한다. 저장소를 쓰는 페이지가 멈추지 않게 임시 저장소를 주고, 인쇄와 Esc 만 받고, 내용의 실제 너비를 알려 준다 */
  var SHIM='<script>(function(){["localStorage","sessionStorage"].forEach(function(k){try{window[k];}catch(e){var d={};Object.defineProperty(window,k,{value:{getItem:function(n){return n in d?d[n]:null;},setItem:function(n,v){d[n]=String(v);},removeItem:function(n){delete d[n];},clear:function(){d={};},key:function(i){return Object.keys(d)[i]||null;},get length(){return Object.keys(d).length;}}});}});'
    +'addEventListener("message",function(e){if(e.source===parent&&e.data&&e.data.t==="print")print();});addEventListener("keydown",function(e){if(e.key==="Escape")parent.postMessage({t:"esc"},"*");});'
    +'function wide(){var d=document.documentElement,b=document.body;parent.postMessage({t:"wide",w:Math.max(d.scrollWidth,b?b.scrollWidth:0),v:innerWidth},"*");}addEventListener("load",function(){wide();setTimeout(wide,700);});})();<\/script>';
  function withShim(h){var m=/<head[^>]*>/i.exec(h)||/<html[^>]*>/i.exec(h)||/<!doctype[^>]*>/i.exec(h),i=m?m.index+m[0].length:0;return h.slice(0,i)+SHIM+h.slice(i);}
  async function readText(b){var a=await b.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(a);}catch(e){return new TextDecoder('euc-kr').decode(a);}}

  function part(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();});}

  function close(){if(!cur)return;var c=cur;cur=null;window.removeEventListener('message',c.msg);window.removeEventListener('resize',c.size);if(c.url)URL.revokeObjectURL(c.url);c.el.remove();if(c.back&&c.back.isConnected)c.back.focus();}

  function open(o){
    close();
    if(!document.getElementById('fvCss')){var st=document.createElement('style');st.id='fvCss';st.textContent=css;document.head.appendChild(st);}
    var e=ext(o.name),kind=KIND[e],box=document.createElement('div');
    box.className='fv';
    box.innerHTML='<div class="fv-b" role="dialog" aria-modal="true" aria-labelledby="fvT"><div class="fv-h"><h2 id="fvT"></h2><button type="button" data-f="fit" hidden>실제 크기</button><button type="button" data-f="win" hidden>새 창</button><button type="button" data-f="pdf" hidden>PDF로 저장</button><button type="button" data-f="down" class="p" hidden>다운로드</button><button type="button" data-f="x" class="x" aria-label="닫기">×</button></div><div class="fv-m"><div class="fv-s" role="status">불러오는 중이에요.</div></div></div>';
    box.querySelector('h2').textContent=o.name;
    var main=box.querySelector('.fv-m'),stt=box.querySelector('.fv-s'),btn=function(k){return box.querySelector('[data-f="'+k+'"]');},fr=null,blob=null,fit=true,need=0,bw=0,bh=0;
    if(kind==='html')box.firstChild.classList.add('full');
    var me=cur={el:box,back:document.activeElement,url:null,msg:function(ev){if(!fr||ev.source!==fr.contentWindow||!ev.data)return;var t=ev.data.t;
      if(t==='esc')close();
      else if(t==='ready')Promise.all([blob.arrayBuffer(),kind==='hwp'?part('viewer/hwp.wasm'):null].concat(kind==='hwp'?['korean-400','latin-400','korean-700','latin-700'].map(function(n){return part('viewer/myeongjo-'+n+'.woff2').catch(function(){return null;});}):[])).then(function(b){if(cur===me&&fr)fr.contentWindow.postMessage({t:'file',kind:kind,ext:e,buf:b[0],wasm:b[1],fonts:b.slice(2)},'*',b.filter(Boolean));}).catch(function(x){console.warn('[fileview]',x&&x.message);if(cur===me)say('보기 도구를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.');});
      /* 엑셀 : 표 크기만큼만 창을 연다. 시트를 옮겨도 창이 줄었다 늘었다 하지 않게 커지기만 한다 */
      else if(t==='box'&&innerWidth>640){bw=Math.max(bw,ev.data.w);bh=Math.max(bh,ev.data.h);var pn=box.firstChild;pn.style.maxWidth=Math.max(720,bw)+'px';pn.style.maxHeight=Math.max(360,bh+pn.firstChild.offsetHeight)+'px';pn.style.margin='auto';pn.style.height='100%';}
      else if(t==='scaled')btn('fit').hidden=!ev.data.v;
      else if(t==='wide'&&!need&&ev.data.w>ev.data.v+2){need=Math.min(3000,ev.data.w);size();}
      else if(t==='done'){say('');fr.classList.remove('w');btn('pdf').hidden=false;}
      else if(t==='fail'){fr.remove();fr=null;say('이 파일은 화면에 그리지 못했어요. 다운로드해서 열어 주세요.');}}};
    /* 화면보다 넓게 만든 HTML : 원래 너비로 펼친 뒤 통째로 줄여 보여 준다 */
    function size(){if(kind!=='html'||!fr||!need)return;var k=Math.min(1,main.clientWidth/need),on=fit&&k<1;fr.style.width=on?need+'px':'';fr.style.height=on?main.clientHeight/k+'px':'';fr.style.transform=on?'scale('+k+')':'';btn('fit').hidden=k>=1;}
    window.addEventListener('resize',size);me.size=size;
    function say(t){stt.textContent=t;stt.hidden=!t;}
    function frame(sb){fr=document.createElement('iframe');fr.title=o.name;if(sb)fr.setAttribute('sandbox',sb);return fr;}
    window.addEventListener('message',me.msg);
    box.addEventListener('click',function(ev){if(ev.target===box)return close();var b=ev.target.closest('[data-f]');if(!b)return;var f=b.getAttribute('data-f');
      if(f==='x')close();else if(f==='down')save(blob,o.name);else if(f==='fit'){fit=!fit;b.textContent=fit?'실제 크기':'화면에 맞춤';if(kind==='html')size();else if(fr)fr.contentWindow.postMessage({t:'fit',v:fit},'*');}
      else if(f==='win')window.open(me.url,'_blank','noopener');else if(f==='pdf'&&fr)fr.contentWindow.postMessage({t:'print'},'*');});
    document.body.appendChild(box);btn('x').focus();
    o.load().then(async function(b){if(cur!==me)return;blob=b;btn('down').hidden=false;
      if(!kind){say('이 형식('+(e||'알 수 없음')+')은 화면에서 볼 수 없어요. 다운로드해서 열어 주세요.');return;}
      if(kind==='pdf'){me.url=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));frame().src=me.url+'#view=FitH';main.appendChild(fr);btn('win').hidden=false;say('');return;}
      if(kind==='html'){var h=await readText(b);if(cur!==me)return;frame('allow-scripts allow-modals allow-popups').srcdoc=withShim(h);main.appendChild(fr);btn('pdf').hidden=false;say('');return;}
      frame('allow-scripts allow-modals').src='viewer/view.html';fr.className='w';main.appendChild(fr);
    }).catch(function(x){console.warn('[fileview]',x&&x.message);if(cur===me)say(o.denied&&o.denied()?'구글 로그인 후 볼 수 있어요.':'파일을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.');});
  }
  /* 뒤에 있는 화면(AI-HOS 단축키 등)보다 먼저 받는다 */
  window.addEventListener('keydown',function(e){if(!cur)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
    if(e.key==='Tab'){var l=[].slice.call(cur.el.querySelectorAll('button:not([hidden]),iframe:not(.w)')),i=l.indexOf(document.activeElement);
      if(i<0||(e.shiftKey&&i===0)||(!e.shiftKey&&i===l.length-1)){e.preventDefault();l[e.shiftKey?l.length-1:0].focus();}}
    e.stopImmediatePropagation();},true);
  window.axFileView={open:open,save:save,close:close};
})();
