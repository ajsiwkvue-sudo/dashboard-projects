/* ax_arch_v2.js — AI-HOS 구조도 개정판
 * 불러오기: ax_port.js 가 ax_arch.js 다음에 불러온다. 월별 목표와 순환 설명은 ax_arch.js 의 데이터를 이어 쓴다.
 * 갱신: N 의 여섯째 값(상태)과 일곱째 값(진척률 %)을 바꾼다.
 *   상태   : done=구축 완료(베타 포함) prog=진행 중 chk=확인 필요 later=2027년 이후
 *   진척률 : 0~100, 'wbs'=연결된 과제의 세부과제 진척률 평균을 그대로 사용, null=아직 정하지 않음(숫자 표시 안 함)
 *   화면   : ver1 과 ver2 를 오른쪽 위 버튼으로 바꿔 본다. 배치는 N·G·E(ver1), P2·G2·E2(ver2), 상태 근거는 WHY(ver2 툴팁·사이드 패널)
 * 이 파일은 누구나 볼 수 있으므로 내부 협의 내용이나 보안 점검 메모를 적지 않는다. */
(function(){
  'use strict';
  var ASOF='2026-12-23',W=1976,H=884,NH=60;
  /* 열 시작 위치: 원천 | 연계·MCP | COPILOT Runtime | 개별화·업무 최적화 | 모델·인프라 */
  var A=14,B=262,C=528,D=1442,F=1734;
  /* id: [이름, 설명, 과제, x, y, 상태, 진척률, 너비, 높이, 목록] */
  var N={
    users:['현업 Key Player','과제 발굴·AI 리더십',['3-1','3-2'],A,42,'done',100,214],
    gov1:['전략·이행관리','AX 추진전략·로드맵',['1-1'],B+16,42,'prog','wbs',402],
    gov2:['표준·윤리·안전','AI 지침·가이드라인',['1-2'],B+436,42,'prog','wbs',402],
    gov3:['KPI·성과·보상','12개 지표·보상체계',['1-3','3-4'],B+856,42,'prog','wbs',402],
    gov4:['검증·테스트베드','FM 실증·모델 승인',['2-4'],B+1276,42,'done',100,408],
    ocs:['OCS·EMR 화면','진료·기록 화면',['2-3'],A+12,192,'done',100,190],
    source:['원천 데이터','화면과 연결된 원본',['2-2'],A+12,290,'done',100,190,530,['EMR 진료기록','OCS 처방','검사 결과','영상 판독결과']],
    mcp_write:['Write-back','승인 후 단계적 반영',['2-3'],B+14,192,'prog',null,194],
    hub:['Connector Hub','수집·연계',['2-2'],B+14,290,'done',100,194],
    binder:['데이터 바인더','표준화·의미 연결',['2-2'],B+14,384,'done',100,194],
    catalog:['데이터 카탈로그','조회 도구 60종',['2-2'],B+14,478,'done',100,194],
    mcp_read:['MCP 호출 도구','EMR·판독결과 조회',['2-3'],B+14,572,'done',100,194],
    kb:['Enterprise KB','지침·규정·SOP',['2-2'],B+14,666,'prog',75,194],
    ext:['외부 근거','임상 근거 자료',['2-3'],B+14,760,'prog',null,194],
    happroval:['Human Approval','의료진 검토·승인',['2-3'],C+16,192,'prog',null,194],
    output:['아웃풋','의료진 검토용 초안',['2-3'],C+232,192,'done',100,194],
    gw:['Launch Gateway','활성창·환자 전달',['2-3'],C+448,192,'done',100,194],
    mwp:['COPILOT(가칭)','대화·스킬 화면',['2-3'],C+664,192,'done',100,194],
    pctx:['Clinical Context','환자·화면 문맥 동기화',['2-3'],C+32,332,'done',100,254],
    rt_valid:['Validator','출력 전 정확·안전 검증',['2-3'],C+310,332,'done',100,254],
    rt_policy:['Policy·IAM','사용자·환자별 권한',['1-2','2-3'],C+588,332,'done',100,254],
    phi:['PHI·Egress 통제','환자정보 외부 전송 차단',['1-2'],C+32,424,'done',100,254],
    skill:['Skill 저장소','원본·버전·공유 범위',['2-3'],C+310,424,'done',100,254],
    audit:['Audit 로그','조회·실행·출력 기록',['1-2','2-4'],C+588,424,'done',100,254],
    adapter:['Runtime Adapter','Hermes 교체 대비 분리',['2-3'],C+32,588,'chk',null,254],
    rt_router:['Router·Planner','요청 해석·도구 선택',['2-3'],C+310,588,'done',100,254],
    magent:['멀티에이전트','역할 분담 실행',['2-3'],C+588,588,'later',0,254],
    ihub:['i-HUB','Agent·Skill·Tool·Model·RAG 통합 관리',['2-3'],C+32,752,'done',100,392],
    cab:['Builder (CAB)','i-HUB 에 등록할 기능을 만드는 도구',['2-3'],C+450,752,'done',100,392],
    agent:['Memory','업무 기억·환자정보 제외',['2-2'],D+14,192,'done',100,224],
    pref:['PREF','업무 선호·승인 후 반영',['2-2'],D+14,270,'done',100,224],
    rag:['RAG','과별 원내 문서 검색',['2-2'],D+14,348,'prog',70,224],
    rt_flow:['Workflow·State','순서·재시도·예약',['2-3'],D+14,482,'prog',null,224],
    OE:['운영지능 (OE)','사용 기록 분석',[],D+18,590,'later',0,216,50],
    ooe:['업무 최적화 엔진','개선안 제시',[],D+18,656,'later',0,216,50],
    opt_wait:['대기시간','외래·검사',[],D+18,722,'later',0,104,50],
    opt_res:['자원배분','인력·장비',[],D+130,722,'later',0,104,50],
    opt_bed:['병상·일정','배정·회전',[],D+18,780,'later',0,104,50],
    opt_proc:['프로세스','병목',[],D+130,780,'later',0,104,50],
    llm:['On-prem LLM','원내 모델·교체 가능',['2-1','1-4'],F+14,192,'done',100,200],
    gpu:['GPU 서버','H200 NVL 2대',['2-1'],F+14,290,'done',100,200],
    pipe:['학습 파이프라인','비식별·정답 데이터',[],F+14,490,'later',0,200],
    lora:['LoRA','필요할 때만 착수',[],F+14,610,'later',0,200],
    registry:['Model Registry','평가·버전·승인',[],F+14,730,'later',0,200]
  };
  /* 묶음: [이름, x, y, w, h, 종류] */
  var G=[['거버넌스 · AI 운영위원회',B,8,1700,104,'gov'],
    ['① 원천 시스템',A,146,214,714,''],['② 연계 · MCP 도구',B,146,222,714,''],['③ COPILOT(가칭) · Agent Runtime',C,146,874,714,'main'],
    ['④ 개별화 도구',D,146,252,282,''],['④ Workflow Optimizer',D,446,252,414,''],['⑤ 모델 · 인프라',F,146,228,282,''],['2027년 이후 · 모델 학습',F,446,228,414,'later'],
    ['Control Plane · 병원 소유',C+16,290,842,220,'cp'],['Hermes Runtime · 교체 가능',C+16,546,842,128,'rt'],['i-HUB · 기능 통합 관리',C+16,710,842,128,''],
    ['2027년 이후',D+8,556,236,290,'later']];
  /* 연결: [점들, 라벨, 라벨 x, 라벨 y, 종류, 양방향, 순환] */
  var E=[
    [[[A+214,72],[B,72]],'제안',245,54],
    [[[A+107,252],[A+107,290]],'연결',A+146,271,'',1,'data'],
    [[[A+170,192],[A+170,129],[C+540,129],[C+540,192]],'화면·환자 정보',C-120,129],
    [[[B+14,222],[A+202,222]],'기록 반영',245,205,'',0,'data'],
    [[[A+202,320],[B+14,320]],'수집',245,303,'',0,'data'],
    [[[B+111,350],[B+111,384]],'',0,0,'',0,'data'],[[[B+111,444],[B+111,478]],'',0,0,'',0,'data'],[[[B+111,538],[B+111,572]],'',0,0,'',0,'data'],
    [[[C+16,222],[B+208,222]],'승인',C-22,205,'',0,'data'],
    [[[B+222,450],[C+16,450]],'허용 도구',C-14,432,'',1,'data'],
    [[[B+208,508],[C-28,508],[C-28,782],[C+16,782]],'등록',C-22,640],
    [[[B+208,696],[C-12,696],[C-12,872],[D-20,872],[D-20,378],[D+14,378]],'원내 문서',C+417,872,'dot',0,'data perso'],
    [[[C+232,222],[C+210,222]],'',0,0,'',0,'data'],[[[C+642,222],[C+664,222]]],
    [[[C+710,252],[C+710,290]],'요청',C+678,273,'',0,'data perso'],
    [[[C+322,332],[C+322,252]],'검증 통과',C+276,273,'',0,'data'],
    [[[C+417,510],[C+417,546]],'실행',C+450,528,'',1],
    [[[C+417,710],[C+417,674]],'등록 기능 제공',C+478,692],
    [[[C+286,618],[C+310,618]]],[[[C+564,618],[C+588,618]],'',0,0,'dot'],[[[C+450,782],[C+424,782]]],
    [[[C+680,112],[C+680,146]],'지침·기준',C+730,129,'dot'],
    [[[C+858,318],[D,318]],'개별화',D-20,300,'',1,'perso'],
    [[[C+858,610],[D,610]],'업무 흐름',D-20,592,'',1,'opt'],
    [[[C+844,146],[C+844,129],[F+140,129],[F+140,192]],'추론 요청·응답',D+126,129,'',1,'perso model'],
    [[[F+108,290],[F+108,252]]],
    [[[F+190,102],[F+190,192]],'모델 승인',F+190,129,'dot'],
    [[[D+126,640],[D+126,656]],'',0,0,'dot',0,'opt'],[[[D+126,706],[D+126,722]],'',0,0,'dot',0,'opt'],
    [[[F+114,550],[F+114,610]],'',0,0,'dot',0,'model'],[[[F+114,670],[F+114,730]],'',0,0,'dot',0,'model']
  ];
  var ST={done:['구축 완료','#12925f'],prog:['진행 중','#b9660f'],chk:['확인 필요','#7a4bb5'],later:['2027년 이후','#6c7d8e']};
  /* ───── ver2 배치: 박스와 묶음 사이를 넓힌다 ───── */
  var A2=14,B2=290,C2=574,D2=1562,F2=1886,P2={},G2,E2;
  function put2(ids,x,y,w,dx,dy,ht){ids.split(' ').forEach(function(id,i){P2[id]=[x+dx*i,y+dy*i,w,ht||NH];});}
  put2('users',A2,46,214,0,0);put2('gov1 gov2 gov3 gov4',B2+20,46,416,456,0);
  put2('ocs',A2+12,246,190,0,0);put2('source',A2+12,370,190,0,0,680);
  put2('mcp_write hub binder catalog mcp_read kb ext',B2+14,246,194,0,124);
  put2('happroval output gw mwp',C2+24,246,194,228,0);
  put2('pctx rt_valid rt_policy',C2+46,430,254,290,0);put2('phi skill audit',C2+46,542,254,290,0);
  put2('adapter rt_router magent',C2+46,754,254,290,0);put2('ihub cab',C2+46,966,397,437,0);
  put2('agent pref rag',D2+14,246,240,0,96);put2('rt_flow',D2+14,638,240,0,0);
  put2('OE ooe',D2+18,772,232,0,82,50);put2('opt_wait opt_res',D2+18,936,108,124,0,50);put2('opt_bed opt_proc',D2+18,1006,108,124,0,50);
  put2('llm gpu',F2+14,246,200,0,124);put2('pipe lora registry',F2+14,660,200,0,140);
  G2=[[B2,8,1824,126],[A2,194,214,890],[B2,194,222,890],[C2,194,926,890],[D2,194,268,336],[D2,590,268,494],[F2,194,228,336],[F2,590,228,494],
    [C2+24,382,878,256],[C2+24,706,878,146],[C2+24,920,878,140],[D2+8,734,252,336]].map(function(p,i){return[G[i][0]].concat(p,G[i][5]);});
  /* ver2 연결: E 와 순서가 같다. [점들, 라벨 x, 라벨 y, 출발 박스, 도착 박스]. 라벨·선 종류·순환은 E 를 그대로 쓴다 */
  var CP='pctx rt_valid rt_policy phi skill audit',RT='adapter rt_router magent',GV='gov1 gov2 gov3 gov4',
    AREA={};AREA[CP]='Control Plane';AREA[RT]='Hermes Runtime';AREA[GV]='거버넌스';AREA['agent pref rag']='개별화 도구';AREA['opt_wait opt_res opt_bed opt_proc']='최적화 항목';
  E2=[
    [[[A2+214,76],[B2,76]],259,58,'users',GV],
    [[[A2+107,306],[A2+107,370]],A2+148,342,'ocs','source'],
    [[[A2+170,246],[A2+170,164],[C2+540,164],[C2+540,246]],B2+111,164,'ocs','gw'],
    [[[B2+14,276],[A2+202,276]],260,258,'mcp_write','ocs'],
    [[[A2+202,400],[B2+14,400]],260,382,'source','hub'],
    [[[B2+111,430],[B2+111,494]],0,0,'hub','binder'],[[[B2+111,554],[B2+111,618]],0,0,'binder','catalog'],[[[B2+111,678],[B2+111,742]],0,0,'catalog','mcp_read'],
    [[[C2+24,276],[B2+208,276]],548,258,'happroval','mcp_write'],
    [[[B2+222,520],[C2+24,520]],555,502,'mcp_read',CP],
    [[[B2+208,648],[C2-22,648],[C2-22,990],[C2+46,990]],C2-22,800,'catalog','ihub'],
    [[[B2+208,896],[535,896],[535,1106],[D2-20,1106],[D2-20,468],[D2+14,468]],C2+463,1106,'kb','rag'],
    [[[C2+252,276],[C2+218,276]],0,0,'output','happroval'],[[[C2+674,276],[C2+708,276]],0,0,'gw','mwp'],
    [[[C2+760,306],[C2+760,382]],C2+728,346,'mwp',CP],
    [[[C2+344,430],[C2+344,306]],C2+296,346,'rt_valid','output'],
    [[[C2+463,638],[C2+463,706]],C2+500,672,CP,RT],
    [[[C2+463,920],[C2+463,852]],C2+528,886,'ihub',RT],
    [[[C2+300,784],[C2+336,784]],0,0,'adapter','rt_router'],[[[C2+590,784],[C2+626,784]],0,0,'rt_router','magent'],[[[C2+483,996],[C2+443,996]],0,0,'cab','ihub'],
    [[[C2+700,134],[C2+700,194]],C2+752,164,GV,CP],
    [[[C2+902,410],[D2,410]],1519,392,CP,'agent pref rag'],
    [[[C2+902,780],[D2,780]],1519,762,RT,'rt_flow'],
    [[[C2+850,246],[C2+850,164],[F2+140,164],[F2+140,246]],D2+134,164,'mwp','llm'],
    [[[F2+108,370],[F2+108,306]],0,0,'gpu','llm'],
    [[[F2+190,106],[F2+190,246]],F2+190,164,'gov4','llm'],
    [[[D2+134,822],[D2+134,854]],0,0,'OE','ooe'],[[[D2+134,904],[D2+134,936]],0,0,'ooe','opt_wait opt_res opt_bed opt_proc'],
    [[[F2+114,720],[F2+114,800]],0,0,'pipe','lora'],[[[F2+114,860],[F2+114,940]],0,0,'lora','registry']
  ];
  /* 상태 근거: 공개되는 문구라 업체·모델 이름과 보안 점검 내용은 적지 않는다 */
  var WHY={
    users:'리더십그룹 교육 누적 82명. L3 이상 30명 목표는 별도 관리',gov1:'전략·로드맵(안) 확정 전',gov2:'원내 지침 2027년 4월 제정 목표',gov3:'지표 초안, 보상제도 검토 단계',gov4:'FM 2단계 실증 완료',
    ocs:'OCS 어느 화면에서나 AI 버튼으로 호출',source:'기존 원내 시스템 운영 중',mcp_write:'답변 복사 방식으로 우선 지원',hub:'원내 시스템 조회 연계 동작 중',binder:'도구별 입출력 항목 정의 완료',
    catalog:'원내 시스템 연동 도구 카탈로그(12.23.)',mcp_read:'원내 시스템 조회 도구를 스킬에서 사용 중',kb:'진료과별 지침·문서 확정 중',ext:'연계 구조 협의 중',happroval:'의료진이 확인 후 저장하는 원칙 적용. 승인 기록 기능은 개발 전',
    output:'경과기록·협진의뢰 등 초안 생성 스킬 사용 중',gw:'활성창·환자 인식 개발 완료',mwp:'클로즈 베타 운영 중',pctx:'개발팀 확인 권장',rt_valid:'개발팀 확인 권장',rt_policy:'원내 시스템 권한 기준 적용',phi:'개발팀 확인 권장',
    skill:'과별 스킬 등록 운영 중',audit:'개발팀 확인 권장',adapter:'개발팀 확인 필요',rt_router:'요청을 해석해 도구·스킬 선택',magent:'구상 단계',ihub:'에이전트 1차 배포 22건 / 목표 30종',cab:'대화형 빌더 고도화는 계속 진행',
    agent:'대화 기억·검색 기능. 실제 켜짐은 원내 설정에 따름',pref:'Memory 기능. 실제 켜짐은 원내 설정에 따름',rag:'시범 구축 단계',rt_flow:'예약 실행 등 일부 기능. 상태·재시도 관리는 확인 필요',OE:'계획만 있음',ooe:'구상 단계',opt_wait:'구상 단계',
    opt_res:'개별 도구(근무표 등)는 검증 중. 통합 최적화는 구상 단계',opt_bed:'개별 도구(투석 자리 배정 등)는 검증 중. 통합 최적화는 구상 단계',opt_proc:'구상 단계',llm:'원내 온프레미스 모델 가동',gpu:'도입·구동 완료',
    pipe:'데이터 처리 절차 검토 단계',lora:'다른 방법으로 해결되지 않을 때만 착수',registry:'모델 비교·공개 기준 계획만 있음'};
  /* 월별 목표: 이전 구조도의 목표 월을 따르고, 새로 생긴 박스는 이어받은 박스의 월을 쓴다. 2027년 이후 박스는 제외 */
  var OLD=(window.axArch&&window.axArch.data)||{DONE:{},LOOPS:{}},MO={};
  var MO_NEW={ocs:8,gw:10,phi:10,ext:10,skill:11,ihub:11,adapter:12};
  Object.keys(N).forEach(function(id){if(N[id][5]!=='later')MO[id]=MO_NEW[id]||OLD.DONE[id]||12;});
  var MONTHS=[8,9,10,11,12],MONTHNOTE={
    8:'원천 시스템 연계를 시작합니다.',
    9:'수집·연계, GPU, 거버넌스의 기본 골격을 세웁니다.',
    10:'데이터 계층, 지식 자료, 검증 체계와 COPILOT(가칭) 화면을 갖춥니다.',
    11:'개별화 도구, Clinical Context, MCP 호출 도구와 에이전트 제작·배포를 연결합니다.',
    12:'Runtime 통제, 승인·기록 반영, 감사 로그까지 연결합니다. 모델 학습과 운영 최적화는 2027년 이후입니다.'};
  /* 순환: 참여 박스와 흐름. 설명과 핵심 통제 문구는 ax_arch.js 의 LOOPS 를 쓴다 */
  var LP={
    data:{n:'source ocs hub binder catalog mcp_read kb pctx mwp rt_valid output happroval mcp_write audit',
      f:['원천 데이터','Connector Hub','데이터 바인더','데이터 카탈로그 · Enterprise KB','MCP 호출 도구 · Clinical Context','COPILOT(가칭)','아웃풋(초안)','Human Approval','Write-back','OCS·EMR 기록 반영 · Audit 로그']},
    perso:{n:'mwp OE rag pref agent llm kb',
      f:['COPILOT(가칭) 사용','운영지능(OE)','RAG · PREF · Memory 갱신','COPILOT(가칭) 즉시 반영']},
    model:{n:'OE pipe lora registry llm mwp',
      f:['운영지능(OE)','학습 파이프라인','LoRA','Model Registry','On-prem LLM 배포']},
    opt:{n:'mwp rt_flow OE ooe opt_wait opt_res opt_bed opt_proc',
      f:['COPILOT(가칭)','운영지능(OE)','업무 최적화 엔진','대기시간 · 자원배분 · 병상 · 프로세스 개선안','COPILOT(가칭) 반영']}};
  Object.keys(LP).forEach(function(k){LP[k].n=LP[k].n.split(' ');});
  var LKEYS=Object.keys(LP).filter(function(k){return OLD.LOOPS[k];});
  var css='#v-arch.x2 .axa-wrap{display:none!important}#v-arch:not(.x2) .x2-wrap .x2-main{display:none}'
  +'.x2-wrap{margin:8px 12px;border:1px solid #cfd8e3;border-radius:14px;overflow:hidden;background:#eef2f7;color:#1b2b3a;position:relative}'
  +'#v-arch:not(.x2) .x2-wrap{border:0;background:none;overflow:visible;margin:4px 12px}'
  +'.x2-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:9px 14px;background:#fff;border-bottom:1px solid #d9e1ea}'
  +'#v-arch:not(.x2) .x2-head{border:1px solid #d9e1ea;border-radius:10px}#v-arch:not(.x2) .x2-lg,#v-arch:not(.x2) .x2-t{display:none}'
  +'.x2-head h2{font-size:1.08rem;margin:0;font-weight:800;color:#1b2b3a}.x2-sub{font-size:.74rem;color:#5a6b7c}'
  +'.x2-lg{display:flex;flex-wrap:wrap;gap:12px;font-size:.78rem;font-weight:700}.x2-lg span{display:inline-flex;align-items:center;gap:5px}.x2-lg i{width:11px;height:11px;border-radius:3px}'
  +'.x2-btns{margin-left:auto;display:flex;gap:6px}.x2-btns button{border:1px solid #c3cedb;background:#fff;color:#1b2b3a;border-radius:8px;padding:6px 10px;font:700 .76rem inherit;font-family:inherit;font-size:.76rem;cursor:pointer}.x2-btns button:hover{border-color:#3d5a98;color:#3d5a98}'
  +'.x2-vp{position:relative;overflow:hidden;height:calc(100vh - 140px);min-height:440px;cursor:grab;touch-action:none}.x2-vp.drag{cursor:grabbing}'
  +'.x2-c{position:absolute;left:0;top:0;transform-origin:0 0;width:'+W+'px;height:'+H+'px}.x2-c svg{position:absolute;inset:0;overflow:visible}'
  +'.x2-g{position:absolute;border-radius:14px;border:1.5px solid #c5d0dd;background:#f8fafc}.x2-g>b{position:absolute;left:16px;top:8px;font-size:15.5px;color:#33465a}'
  +'.x2-g.main{border:2px solid #7f94bd;background:#f5f8fe}.x2-n .li{position:absolute;left:12px;right:12px;top:84px;bottom:40px;display:flex;flex-direction:column;justify-content:space-around}.x2-n .li b{display:flex;align-items:center;justify-content:center;height:58px;background:#fff;border:1px solid #9fd8bd;border-radius:8px;font-size:14px;color:#1b2b3a}'
  +'.x2-g.cp{border:2.5px solid #3d5a98;background:#eaf0fb}.x2-g.cp>b{color:#2a437c}.x2-g.rt{border-style:dashed;border-color:#8a98a8}.x2-g.later{border-style:dashed;background:#e6ebf1}.x2-g.later>b{color:#66778a}'
  +'.x2-n{position:absolute;height:'+NH+'px;border-radius:10px;border:1.5px solid #c3cedb;background:#fff;padding:8px 10px;text-align:left;color:#1b2b3a;font-family:inherit;box-sizing:border-box;cursor:default}'
  +'.x2-n.k{cursor:pointer}.x2-n.k:hover,.x2-n.k:focus-visible{box-shadow:0 4px 14px rgba(61,90,152,.25);outline:2px solid #3d5a98}'
  +'.x2-n strong{display:block;font-size:16.5px;line-height:1.25;font-weight:800;white-space:nowrap}.x2-n small{display:block;font-size:13px;line-height:1.35;color:#4c5e70;white-space:nowrap;margin-top:1px}'
  +'.x2-n em{position:absolute;right:8px;bottom:-13px;font-style:normal;font-size:12px;font-weight:800;line-height:1;color:#fff;padding:4px 7px;border-radius:9px;white-space:nowrap}'
  +'.x2-n.tall{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start}.x2-n .cs{position:absolute;right:7px;top:8px;display:flex;gap:3px}.x2-n .cs u{text-decoration:none;font-size:11.5px;font-weight:800;color:#fff;border-radius:5px;padding:2px 5px;line-height:1.2}'
  +'.x2-n.done{border:2.5px solid #12925f;background:#dcf6e8}.x2-n.prog{border:1.5px dashed #d98324;background:#fff5e5}.x2-n.chk{border:1.5px dashed #7a4bb5;background:#f3ecfb}.x2-n.later{background:#f1f4f7;border-color:#b9c3cd}'
  +'.x2-n.later strong,.x2-n.later small{color:#6b7b8b}.x2-c .lab{position:absolute;transform:translate(-50%,-50%);background:#fff;border:1px solid #d3dce6;border-radius:6px;font-size:12px;font-weight:700;color:#33465a;padding:1px 6px;white-space:nowrap}';
  css+='.x2-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:7px 14px;background:#fff;border-bottom:1px solid #d9e1ea}.x2-bar>div{display:flex;flex-wrap:wrap;align-items:center;gap:6px}#v-arch:not(.x2) .x2-bar{display:none}'
  +'.x2-bar button{border:1px solid #c3cedb;background:#fff;color:#1b2b3a;border-radius:8px;padding:5px 10px;font-family:inherit;font-weight:700;font-size:.78rem;cursor:pointer;white-space:nowrap}.x2-bar button span{font-weight:600;font-size:.7rem;color:#5a6b7c;margin-left:4px}.x2-bar button:hover{border-color:#3d5a98}'
  +'.x2-bar button[data-loop]{border-left:4px solid var(--lc)}.x2-bar button.sel{background:var(--lc,#3d5a98);border-color:var(--lc,#3d5a98);color:#fff}.x2-bar button.sel span{color:#fff}.x2-bar .x2-k{font-size:.76rem;font-weight:700;color:#5a6b7c}'
  +'.x2-n,.x2-c path,.x2-c .lab{transition:opacity .2s}.x2-c .off{opacity:.13}.x2-c .now{outline:3px solid var(--hl);outline-offset:1px}.x2-c path.now{stroke:var(--hl);stroke-width:3.5;outline:0}.x2-c .lab.now{outline:0;border-color:var(--hl);color:var(--hl)}.x2-c .now.pulse{outline-width:7px}'
  +'.x2-wrap.fs{position:fixed;inset:0;z-index:900;margin:0;border-radius:0;border:0;display:flex;flex-direction:column}.x2-wrap.fs .x2-main{flex:1;min-height:0}.x2-wrap.fs .x2-vp{height:100%!important}'
  +'@media(min-width:900px){body.axa-dr-on .x2-wrap{margin-right:412px}body.axa-dr-on .x2-wrap.fs{margin-right:0;right:400px}}';
  /* ver2 전용: 흐르는 화살표, 연결 강조, 툴팁, 사이드 패널 글자 */
  css+='.x2-ver{display:inline-flex;border:1px solid #3d5a98;border-radius:8px;overflow:hidden}.x2-ver button{border:0!important;border-radius:0!important}.x2-ver button.sel{background:#3d5a98;color:#fff!important}'
  +'.x2-c .hit{stroke:transparent;stroke-width:18;pointer-events:stroke;cursor:pointer}.x2-c .fl{stroke:#2f6fe0;stroke-width:4;stroke-linecap:round;stroke-dasharray:.1 22;pointer-events:none;animation:x2fl 1.6s linear infinite}@keyframes x2fl{to{stroke-dashoffset:-22.1}}'
  +'.x2-c.v2 .off{opacity:.16}.x2-c.v2 .fl.off{opacity:0}.x2-c.v2 .fl.now{stroke:#fff;stroke-width:2.5}.x2-c.v2 path.now{stroke-width:4}.x2-c.v2 path.ln.now{marker-end:url(#x2ah)}.x2-c.v2 path.ln.now[marker-start]{marker-start:url(#x2bh)}body.axa-dr-on #agentFab{visibility:hidden}.x2-c.v2 path.ln{transition:stroke .15s,stroke-width .15s,opacity .2s}'
  +'.x2-c.v2 .x2-n:hover,.x2-c.v2 .x2-n:focus-visible{box-shadow:0 6px 18px rgba(61,90,152,.3)}'
  +'#x2Tip{position:fixed;z-index:980;max-width:300px;background:#fff;color:#000;border:1px solid #3d5a98;border-radius:10px;padding:9px 12px;font-size:14px;line-height:1.5;box-shadow:0 8px 24px rgba(15,33,51,.25);pointer-events:none;display:none;word-break:keep-all}#x2Tip.on{display:block}#x2Tip b{display:block;font-size:14.5px}'
  +'.axa-drawer.x2b{--ink:#000;--ink2:#000;--ink3:#000;--line:#cfd8e3;--bg:#fff;--soft:#f4f7fa;color:#000}.axa-drawer.x2b .axa-dbody h4{font-size:17px;margin-bottom:8px}.axa-drawer.x2b .axa-dbody p,.axa-drawer.x2b .axa-steps li{font-size:16px}.axa-drawer.x2b .axa-gl{font-size:15px}.axa-drawer.x2b .axa-item{font-size:15px;font-weight:600}.axa-drawer.x2b .axa-trow .tt{font-size:16px}.axa-drawer.x2b .axa-trow .go,.axa-drawer.x2b .axa-stats span{font-size:14px}.axa-drawer.x2b .axa-trow .axa-chip{font-size:14px}'
  +'@media(prefers-reduced-motion:reduce){.x2-c .fl{animation:none;opacity:0}}';
  var ver=2;try{ver=localStorage.getItem('ax_arch_ver')==='1'?1:2;}catch(e){}
  function place(id){var n=N[id];return ver===2?P2[id]:[n[3],n[4],n[7],n[8]||NH];}
  function setSize(){W=ver===2?2128:1976;H=ver===2?1126:884;}
  var z=1,px=0,py=0,mode=true;
  try{mode=localStorage.getItem('ax_arch_v2')!=='0';}catch(e){}
  function h(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function tprog(code){try{var t=TASKS.filter(function(x){return x.id===code;})[0];return t?taskProgress(t):null;}catch(e){return null;}}
  function pct(id){var n=N[id];if(n[6]!=='wbs')return n[6];var v=n[2].map(tprog).filter(function(x){return x!=null;});return v.length?Math.round(v.reduce(function(a,b){return a+b;},0)/v.length):null;}
  function badge(id){var n=N[id],p=pct(id);return(n[5]==='done'?'✓ ':'')+ST[n[5]][0]+(p==null||n[5]==='later'||(ver===2&&n[5]==='done')?'':' '+p+'%');}
  function areaOf(id){var n=N[id],best=null;G.forEach(function(g){if(n[3]>=g[1]&&n[4]>=g[2]&&n[3]<g[1]+g[3]&&n[4]<g[2]+g[4]&&(!best||g[3]*g[4]<best[3]*best[4]))best=g;});return best?best[0]:'현업';}
  function title(code){try{var t=TASKS.filter(function(x){return x.id===code;})[0];return t?t.title:'';}catch(e){return'';}}
  function build(){
    setSize();var v2=ver===2;
    var out='',svg='',lab='',cnt={done:0,prog:0,chk:0,later:0},tot=0;
    (v2?G2:G).forEach(function(g){out+='<div class="x2-g '+g[5]+'" style="left:'+g[1]+'px;top:'+g[2]+'px;width:'+g[3]+'px;height:'+g[4]+'px"><b>'+h(g[0])+'</b></div>';});
    E.forEach(function(e,i){var g=v2?E2[i]:[e[0],e[2],e[3]],at=' data-i="'+i+'" data-lp="'+(e[6]||'')+'"';var d=g[0].map(function(p,i){return(i?'L':'M')+p[0]+' '+p[1];}).join(' ');var dot=e[4]==='dot';
      svg+='<path class="ln"'+at+' d="'+d+'" fill="none" stroke="'+(dot?'#8494a5':'#43586e')+'" stroke-width="2"'+(dot?' stroke-dasharray="5 5"':'')+' marker-end="url(#x2a)"'+(e[5]?' marker-start="url(#x2b)"':'')+'/>'+(v2?'<path class="fl"'+at+' d="'+d+'" fill="none"/><path class="hit" data-i="'+i+'" d="'+d+'" fill="none"/>':'');
      if(e[1])lab+='<span class="lab"'+at+' style="left:'+g[1]+'px;top:'+g[2]+'px">'+h(e[1])+'</span>';});
    out+='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><marker id="x2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#43586e"/></marker><marker id="x2ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--hl)"/></marker><marker id="x2bh" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M10 0L0 5L10 10z" style="fill:var(--hl)"/></marker><marker id="x2b" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M10 0L0 5L10 10z" fill="#43586e"/></marker></defs>'+svg+'</svg>';
    Object.keys(N).forEach(function(id){var n=N[id];tot++;cnt[n[5]]++;var c0=n[2].length,k=v2||c0,q=place(id);
      out+='<'+(k?'button type="button"':'div')+' class="x2-n '+(n[9]?'tall ':'')+n[5]+(k?' k':'')+'" data-id="'+id+'"'+(k&&!v2?' data-code="'+n[2][0]+'"':'')+(v2?' aria-describedby="x2Tip"':' title="'+h(n[0]+' : '+badge(id))+'"')+' style="left:'+q[0]+'px;top:'+q[1]+'px;width:'+q[2]+'px;height:'+q[3]+'px"><strong>'+h(n[0])+'</strong><small>'+h(n[1])+'</small>'+(n[9]?'<span class="li">'+n[9].map(function(t){return'<b>'+h(t)+'</b>';}).join('')+'</span>':'')
        +(c0?'<span class="cs">'+n[2].map(function(c){return'<u data-code="'+c+'" style="background:'+({1:'#3d5a98',2:'#0e7c77',3:'#a8620f'})[c[0]]+'">'+c+'</u>';}).join('')+'</span>':'')
        +(n[5]==='later'&&id!=='magent'?'':'<em style="background:'+ST[n[5]][1]+'">'+badge(id)+'</em>')+'</'+(k?'button':'div')+'>';});
    return {c:out+lab,cnt:cnt,tot:tot};
  }
  function mount(){
    var v=document.getElementById('v-arch');if(!v||!v.querySelector('.axa-wrap')||v.querySelector('.x2-wrap'))return; /* ax_arch.js 가 화면을 그린 뒤 한 번만 붙인다 */
    var b=build(),w=document.createElement('div');w.className='x2-wrap';
    w.innerHTML='<div class="x2-head"><h2 class="x2-t">AI-HOS 아키텍처</h2><span class="x2-sub x2-t">통합 기획안 v2.0 기준 · 상태 '+ASOF+'</span><div class="x2-lg">'
      +Object.keys(ST).map(function(k){return'<span><i style="background:'+ST[k][1]+'"></i>'+ST[k][0]+' '+b.cnt[k]+'</span>';}).join('')+'</div>'
      +'<div class="x2-btns"><span class="x2-ver x2-t"><button type="button" data-ver="1">ver1</button><button type="button" data-ver="2">ver2</button></span><button type="button" data-a="in" class="x2-t" aria-label="확대">＋</button><button type="button" data-a="out" class="x2-t" aria-label="축소">－</button><button type="button" data-a="fit" class="x2-t">맞춤</button><button type="button" data-a="fs" class="x2-t" title="전체화면 (F)"></button><button type="button" data-a="old"></button></div></div>'
      +'<div class="x2-bar"><div><span class="x2-k">월별</span>'+MONTHS.map(function(m){return'<button type="button" data-m="'+m+'">'+m+'월<span>'+Object.keys(MO).filter(function(i){return MO[i]===m;}).length+'개</span></button>';}).join('')+'<button type="button" data-a="all">전체 보기</button></div>'
      +'<div><span class="x2-k">순환</span>'+LKEYS.map(function(k){var L=OLD.LOOPS[k];return'<button type="button" data-loop="'+k+'" style="--lc:'+L.c+'">'+h(L.ko)+'<span>'+h(L.en)+'</span></button>';}).join('')+'</div></div>'
      +'<div class="x2-main"><div class="x2-vp"><div class="x2-c">'+b.c+'</div></div></div>';
    v.insertBefore(w,v.firstChild);
    var vp=w.querySelector('.x2-vp'),c=w.querySelector('.x2-c'),drag=null,moved=false;
    var sel={m:null,l:null,b:null,e:null};
    function put(){c.style.transform='translate('+px+'px,'+py+'px) scale('+z+')';}
    function fit(){if(!vp.clientWidth)return;if(!isFs())vp.style.height=Math.max(440,window.innerHeight-(vp.getBoundingClientRect().top+window.scrollY)-18)+'px';var r=vp.getBoundingClientRect();z=Math.min((r.width-20)/W,(r.height-20)/H);px=(r.width-W*z)/2;py=(r.height-H*z)/2;
      /* ver2 에서 박스를 고르면 크기를 줄이지 않고 그 박스가 보이는 자리로 옮긴다 */
      if(ver===2&&sel.b){var q=P2[sel.b];z=Math.min((w.parentNode.clientWidth-44)/W,(r.height-20)/H);px=Math.min(10,Math.max(r.width-W*z-10,r.width/2-(q[0]+q[2]/2)*z));py=(r.height-H*z)/2;}
      put();}
    function zoom(f,x,y){var r=vp.getBoundingClientRect();x=x==null?r.width/2:x-r.left;y=y==null?r.height/2:y-r.top;var nz=Math.max(.3,Math.min(2.5,z*f));px=x-(x-px)*nz/z;py=y-(y-py)*nz/z;z=nz;put();}
    /* 진척률: 세부과제를 불러오거나 고치면 다시 계산 */
    function refresh(){Object.keys(N).forEach(function(id){if(N[id][6]!=='wbs')return;var el=c.querySelector('[data-id="'+id+'"]');el.querySelector('em').textContent=badge(id);if(ver===1)el.title=N[id][0]+' : '+badge(id);});}
    /* 월별·순환 강조 */
    function near(b,ei){var n={},es={};E2.forEach(function(e,i){var a=e[3].split(' '),z=e[4].split(' ');if(ei!=null?i===ei:a.indexOf(b)>=0||z.indexOf(b)>=0){es[i]=1;(ei!=null?a.concat(z):a.indexOf(b)>=0?z:a).forEach(function(x){n[x]=1;});}});if(b)n[b]=1;return{n:n,e:es};}
    function paint(hb,he){
      /* ver2: 박스나 화살표를 가리키거나 고르면 이어진 것만 강조 */
      if(ver===2&&sel.m==null&&sel.l==null){var b=hb||(he==null?sel.b:null),ei=he!=null?he:(hb?null:sel.e),any=!!b||ei!=null,q=any?near(b,ei):null;c.style.setProperty('--hl','#2f6fe0');
        c.querySelectorAll('.x2-n').forEach(function(el){var y=any&&q.n[el.getAttribute('data-id')];el.classList.toggle('now',!!y);el.classList.toggle('off',any&&!y);});
        c.querySelectorAll('.ln,.fl,.lab').forEach(function(el){var y=any&&q.e[el.getAttribute('data-i')];el.classList.toggle('now',!!y);el.classList.toggle('off',any&&!y);});
        w.querySelectorAll('[data-m],[data-loop]').forEach(function(x){x.classList.remove('sel');});return;}
      var on=sel.m!=null||sel.l!=null;c.style.setProperty('--hl',sel.l?OLD.LOOPS[sel.l].c:'#3d5a98');
      c.querySelectorAll('.x2-n').forEach(function(el){var id=el.getAttribute('data-id'),now=sel.l?LP[sel.l].n.indexOf(id)>=0:MO[id]===sel.m,past=sel.m!=null&&MO[id]<sel.m;el.classList.toggle('now',on&&now);el.classList.toggle('off',on&&!now&&!past);});
      c.querySelectorAll('path[data-lp],.lab').forEach(function(el){var now=sel.l&&el.getAttribute('data-lp').split(' ').indexOf(sel.l)>=0;el.classList.toggle('now',!!now);el.classList.toggle('off',!!sel.l&&!now);});
      w.querySelectorAll('[data-m]').forEach(function(b){b.classList.toggle('sel',+b.getAttribute('data-m')===sel.m);});
      w.querySelectorAll('[data-loop]').forEach(function(b){b.classList.toggle('sel',b.getAttribute('data-loop')===sel.l);});
    }
    /* 사이드 패널: 모양은 ax_arch.js 의 .axa-drawer 스타일을 쓴다 */
    var dr=document.createElement('aside');dr.className='axa-drawer';dr.id='x2Drawer';dr.setAttribute('aria-hidden','true');document.body.appendChild(dr);
    dr.addEventListener('click',function(e){var t=e.target.closest('[data-code]');if(t){window.openTask(t.getAttribute('data-code'));return;}
      if(e.target.closest('.axa-dx')){clearSel();return;}
      var f=e.target.closest('[data-focus]');if(f){var el=c.querySelector('[data-id="'+f.getAttribute('data-focus')+'"]');el.classList.add('pulse');setTimeout(function(){el.classList.remove('pulse');},900);}});
    function panel(html){dr.classList.toggle('x2b',ver===2);dr.innerHTML=html?'<button type="button" class="axa-dx" aria-label="닫기">×</button>'+html:'';dr.classList.toggle('open',!!html);dr.setAttribute('aria-hidden',html?'false':'true');document.body.classList.toggle('axa-dr-on',!!html);}
    function phead(kind,color,t,st){return'<div class="axa-dhead"><div class="axa-dk" style="--k:'+color+'">'+kind+'</div><h3>'+t+'</h3><div class="axa-stats">'+st.map(function(x){return'<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>';}).join('')+'</div></div>';}
    function items(ids){return'<div class="axa-items">'+ids.map(function(id){return'<button type="button" class="axa-item" data-focus="'+id+'">'+h(N[id][0])+' · '+badge(id).replace('✓ ','')+'</button>';}).join('')+'</div>';}
    function tasks(ids){var s={};ids.forEach(function(id){N[id][2].forEach(function(x){s[x]=1;});});return Object.keys(s).sort();}
    function rows(cs){if(!cs.length)return'<section><h4>관련 과제</h4><p>연결된 과제가 없어요.</p></section>';return'<section><h4>관련 과제</h4><div class="axa-trows">'+cs.map(function(x){return'<button type="button" class="axa-trow" data-code="'+x+'"><span class="axa-chip g'+x[0]+'">'+x+'</span><span class="tt">'+h(title(x))+'</span><span class="go">상세 ›</span></button>';}).join('')+'</div></section>';}
    function openMonth(m){var ids=Object.keys(MO),due=ids.filter(function(i){return MO[i]===m;}),cum=ids.filter(function(i){return MO[i]<=m;}),g={},cs=tasks(due);
      due.forEach(function(i){var a=areaOf(i);(g[a]=g[a]||[]).push(i);});
      panel(phead('월별 목표','#3d5a98','2026년 '+m+'월 목표',[['이번 달',due.length+'개'],['누적',cum.length+' / '+ids.length],['관련 과제',cs.length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+MONTHNOTE[m]+'</p></section><section><h4>이번 달 목표</h4>'+Object.keys(g).map(function(a){return'<div class="axa-grow"><div class="axa-gl">'+h(a)+'</div>'+items(g[a])+'</div>';}).join('')+'</section>'+rows(cs)+'</div>');}
    function openLoop(k){var L=OLD.LOOPS[k],ids=LP[k].n,cs=tasks(ids);
      panel(phead('순환',L.c,'<span style="color:'+L.c+'">'+h(L.en)+'</span> · '+h(L.ko),[['단계',LP[k].f.length+'개'],['참여 박스',ids.length+'개'],['관련 과제',cs.length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+h(L.desc)+'</p></section><section><h4>순환 흐름</h4><ol class="axa-steps" style="--k:'+L.c+'">'+LP[k].f.map(function(x){return'<li>'+h(x)+'</li>';}).join('')+'</ol></section><section class="axa-rule" style="--k:'+L.c+'"><h4>핵심 통제</h4><p>'+h(L.note)+'</p></section><section><h4>참여 박스</h4>'+items(ids)+'</section>'+rows(cs)+'</div>');}
    function openBox(id){var n=N[id],ids=[],ar=[];
      Object.keys(near(id).e).forEach(function(i){var a=E2[i][3],b=E2[i][4],o=a.split(' ').indexOf(id)>=0?b:a,to=AREA[o]?ar:ids;if(to.indexOf(o)<0)to.push(o);});
      panel(phead('박스',ST[n[5]][1],h(n[0]),[['상태',badge(id).replace('✓ ','')],['목표 시점',MO[id]?MO[id]+'월':'2027년~'],['관련 과제',n[2].length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+h(n[1])+'</p></section><section><h4>상태 근거</h4><p>'+h(WHY[id])+'</p></section>'+(MO[id]?'<section><h4>'+MO[id]+'월 목표</h4><p>'+MONTHNOTE[MO[id]]+'</p></section>':'')
        +(ids.length?'<section><h4>이어진 박스</h4>'+items(ids)+'</section>':'')+(ar.length?'<section><h4>이어진 영역</h4><p>'+ar.map(function(o){return AREA[o];}).join(', ')+'</p></section>':'')+rows(n[2])+'</div>');}
    function pickBox(id){if(sel.b===id)return clearSel();sel.m=sel.l=sel.e=null;sel.b=id;paint();openBox(id);fit();}
    function clearSel(){sel.m=sel.l=sel.b=sel.e=null;paint();panel('');if(mode)fit();}
    function pickMonth(m){if(sel.m===m)return clearSel();sel.m=m;sel.l=sel.b=sel.e=null;paint();openMonth(m);}
    function pickLoop(k){if(sel.l===k)return clearSel();sel.l=k;sel.m=sel.b=sel.e=null;paint();openLoop(k);}
    /* ver2 툴팁: 마우스를 올리거나 키보드로 고르면 상태와 근거를 보여 준다 */
    var tip=document.createElement('div');tip.id='x2Tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
    function names(s){return AREA[s]||s.split(' ').map(function(x){return h(N[x][0]);}).join(', ');}
    function tipAt(html,x,y){tip.innerHTML=html;tip.classList.add('on');var r=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(x+14,innerWidth-r.width-8))+'px';tip.style.top=(y+18+r.height>innerHeight-8?Math.max(8,y-r.height-12):y+18)+'px';}
    function hideTip(){tip.classList.remove('on');}
    function boxTip(id){return'<b>'+h(N[id][0])+'</b>상태 : '+badge(id).replace('✓ ','')+'<br>근거 : '+h(WHY[id]);}
    var hov=null;
    vp.addEventListener('pointermove',function(e){if(ver!==2)return;if(drag&&moved){hideTip();return;}
      var n=e.target.closest('.x2-n'),p=n?null:e.target.closest('.hit,.lab'),k=n?'b'+n.getAttribute('data-id'):p?'e'+p.getAttribute('data-i'):null;
      if(k!==hov){hov=k;paint(n?k.slice(1):null,p?+k.slice(1):null);}
      if(n)tipAt(boxTip(k.slice(1)),e.clientX,e.clientY);
      else if(p){var i=+k.slice(1);tipAt('<b>'+(E[i][1]?h(E[i][1]):'연결')+'</b>'+names(E2[i][3])+(E[i][5]?' ↔ ':' → ')+names(E2[i][4]),e.clientX,e.clientY);}
      else hideTip();});
    vp.addEventListener('pointerleave',function(){if(ver!==2)return;hov=null;hideTip();paint();});
    vp.addEventListener('focusin',function(e){var n=e.target.closest('.x2-n');if(ver!==2||!n||!n.matches(':focus-visible'))return;var r=n.getBoundingClientRect();paint(n.getAttribute('data-id'));tipAt(boxTip(n.getAttribute('data-id')),r.left,r.bottom);});
    vp.addEventListener('focusout',function(){if(ver!==2)return;hideTip();paint();});
    function setVer(n){clearSel();hideTip();hov=null;ver=n;try{localStorage.setItem('ax_arch_ver',String(n));}catch(e){}
      c.innerHTML=build().c;c.style.width=W+'px';c.style.height=H+'px';c.classList.toggle('v2',ver===2);
      w.querySelectorAll('[data-ver]').forEach(function(x){var y=+x.getAttribute('data-ver')===ver;x.classList.toggle('sel',y);x.setAttribute('aria-pressed',y);});fit();}
    /* 전체화면 */
    function isFs(){return w.classList.contains('fs');}
    function setFs(on){w.classList.toggle('fs',on);document.body.classList.toggle('axa-fs-on',on);w.querySelector('[data-a=fs]').textContent=on?'전체화면 종료':'전체화면';
      try{if(on&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(function(){});if(!on&&document.fullscreenElement)document.exitFullscreen().catch(function(){});}catch(e){}
      setTimeout(fit,80);}
    document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&isFs())setFs(false);});
    /* 개정판이 보일 때는 F·Esc 를 여기서 처리하고 ax_arch.js 로 넘기지 않는다 */
    document.addEventListener('keydown',function(e){if(!mode||!v.classList.contains('active')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;
      var ov=document.getElementById('overlay');if(ov&&ov.classList.contains('open'))return;
      if((e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();setFs(!isFs());}
      else if(e.key==='Escape'){e.stopImmediatePropagation();if(dr.classList.contains('open')||sel.e!=null)clearSel();else if(isFs())setFs(false);}},true);
    document.addEventListener('click',function(e){var t=e.target.closest('#tabbar .tab');if(t&&t.getAttribute('data-t')!=='arch'){if(isFs())setFs(false);clearSel();}},true);
    window.addEventListener('resize',function(){if(mode)fit();});
    var rt=window.renderTasks;if(typeof rt==='function')window.renderTasks=function(){var r=rt.apply(this,arguments);refresh();return r;};
    function show(){v.classList.toggle('x2',mode);w.querySelector('[data-a=old]').textContent=mode?'이전 구조도 보기':'개정 구조도 보기';if(mode)fit();else if(window.axArch&&window.axArch.fit)try{window.axArch.fit();}catch(e){}}
    w.addEventListener('click',function(e){var a=e.target.closest('[data-a]');if(a){a=a.getAttribute('data-a');if(a==='in')zoom(1.2);else if(a==='out')zoom(1/1.2);else if(a==='fit')fit();else if(a==='fs')setFs(!isFs());else if(a==='all')clearSel();else{clearSel();mode=!mode;try{localStorage.setItem('ax_arch_v2',mode?'1':'0');}catch(x){}show();}return;}
      var b=e.target.closest('[data-m],[data-loop]');if(b){if(b.hasAttribute('data-m'))pickMonth(+b.getAttribute('data-m'));else pickLoop(b.getAttribute('data-loop'));return;}
      var u=e.target.closest('[data-ver]');if(u){setVer(+u.getAttribute('data-ver'));return;}
      if(ver===2&&!moved&&!e.target.closest('[data-code]')){var n=e.target.closest('.x2-n'),p=n?null:e.target.closest('.hit,.lab');
        if(n){hideTip();pickBox(n.getAttribute('data-id'));}
        else if(p){var i=+p.getAttribute('data-i'),same=sel.e===i;clearSel();if(!same){sel.e=i;paint();}}
        else if(e.target.closest('.x2-vp')&&(sel.b||sel.e!=null))clearSel();
        return;}
      var t=e.target.closest('[data-code]');if(t&&!moved&&typeof window.openTask==='function')window.openTask(t.getAttribute('data-code'));});
    vp.addEventListener('pointerdown',function(e){drag=[e.clientX-px,e.clientY-py,e.clientX,e.clientY];moved=false;});
    window.addEventListener('pointermove',function(e){if(!drag)return;if(!moved&&Math.abs(e.clientX-drag[2])+Math.abs(e.clientY-drag[3])<5)return;moved=true;vp.classList.add('drag');px=e.clientX-drag[0];py=e.clientY-drag[1];put();});
    window.addEventListener('pointerup',function(){drag=null;vp.classList.remove('drag');});
    vp.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1,e.clientX,e.clientY);},{passive:false});
    if(window.ResizeObserver)new ResizeObserver(function(){if(mode)fit();}).observe(vp);
    setVer(ver);setFs(false);refresh();show();return true;
  }
  function start(){var s=document.createElement('style');s.id='x2Css';s.textContent=css;document.head.appendChild(s);if(mount())return;
    var ob=new MutationObserver(function(){if(mount())ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
