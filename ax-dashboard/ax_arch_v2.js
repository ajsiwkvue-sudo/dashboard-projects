/* ax_arch_v2.js — AI-HOS 구조도
 * 불러오기: ax_port.js 가 ax_arch.js 다음에 불러온다. 월별 목표, 순환 설명, 사이드 패널 모양은 ax_arch.js 의 것을 이어 쓴다.
 * 갱신: N 의 넷째 값(상태)과 다섯째 값(진척률 %)을 바꾼다. 상태 근거는 WHY 에서 바꾼다.
 *   상태   : done=구축 완료(베타 포함) prog=진행 중 chk=확인 필요 later=2027년 이후
 *   진척률 : 0~100, 'wbs'=연결된 과제의 세부과제 진척률 평균을 그대로 사용, [세부과제 id, …]=그 세부과제들의 평균, null=아직 정하지 않음(숫자 표시 안 함)
 *   배치   : 박스는 P, 묶음은 G, 연결은 E
 * 이 파일은 누구나 볼 수 있으므로 내부 협의 내용이나 보안 점검 메모를 적지 않는다. */
(function(){
  'use strict';
  var ASOF='2026-12-23',W=2128,H=1036,NH=60;
  /* 2-2 세부과제 : 지식 소스(원내 문서) 조사·목록화, KB 시범 구축(RAG 연계). 번호나 이름이 바뀌어도 이어지도록 id 로 찾는다 */
  var KBSRC='bb7b7de3-0071-429c-bf5a-9e8993e5f211',KBRAG='49b8aac0-cd12-413a-8414-36a8aaf9cb0f';
  /* id: [이름, 설명, 과제, 상태, 진척률, 목록] */
  var N={
    users:['현업 Key Player','과제 발굴·AI 리더십',['3-1','3-2'],'done',100],
    gov1:['전략·이행관리','AX 추진전략·로드맵',['1-1'],'prog','wbs'],
    gov2:['표준·윤리·안전','AI 지침·가이드라인',['1-2'],'prog','wbs'],
    gov3:['KPI·성과·보상','12개 지표·보상체계',['1-3','3-4'],'prog','wbs'],
    gov4:['검증·테스트베드','FM 실증·모델 승인',['2-4'],'done',100],
    ocs:['OCS·EMR 화면','진료·기록 화면',['2-3'],'done',100],
    source:['원천 데이터','화면과 연결된 원본',['2-2'],'done',100,['EMR 진료기록','OCS 처방','검사 결과','영상 판독결과']],
    mcp_write:['Write-back','승인 후 단계적 반영',['2-3'],'prog',null],
    hub:['Connector Hub','수집·연계',['2-2'],'done',100],
    binder:['데이터 바인더','표준화·의미 연결',['2-2'],'done',100],
    catalog:['데이터 카탈로그','조회 도구 60종',['2-2'],'done',100],
    mcp_read:['MCP 호출 도구','EMR·판독결과 조회',['2-3'],'done',100],
    kb:['Enterprise KB','지침·규정·SOP',['2-2'],'prog',[KBSRC,KBRAG]],
    ext:['외부 근거','임상 근거 자료',['2-3'],'prog',null],
    happroval:['Human Approval','의료진 검토·승인',['2-3'],'prog',null],
    output:['아웃풋','의료진 검토용 초안',['2-3'],'done',100],
    gw:['Launch Gateway','활성창·환자 전달',['2-3'],'done',100],
    mwp:['COPILOT(가칭)','대화·스킬 화면',['2-3'],'done',100],
    pctx:['Clinical Context','환자·화면 문맥 동기화',['2-3'],'done',100],
    rt_valid:['Validator','출력 전 정확·안전 검증',['2-3'],'done',100],
    rt_policy:['Policy·IAM','사용자·환자별 권한',['1-2','2-3'],'done',100],
    phi:['PHI·Egress 통제','환자정보 외부 전송 차단',['1-2'],'done',100],
    skill:['Skill 저장소','원본·버전·공유 범위',['2-3'],'done',100],
    audit:['Audit 로그','조회·실행·출력 기록',['1-2','2-4'],'done',100],
    adapter:['Runtime Adapter','Hermes 교체 대비 분리',['2-3'],'chk',null],
    rt_router:['Router·Planner','요청 해석·도구 선택',['2-3'],'done',100],
    magent:['멀티에이전트','역할 분담 실행',['2-3'],'later',0],
    ihub:['i-HUB','Agent·Skill·Tool·Model·RAG 통합 관리',['2-3'],'done',100],
    cab:['Builder (CAB)','i-HUB 에 등록할 기능을 만드는 도구',['2-3'],'done',100],
    agent:['Memory','업무 기억·환자정보 제외',['2-2'],'done',100],
    pref:['PREF','업무 선호·승인 후 반영',['2-2'],'done',100],
    rag:['RAG','과별 원내 문서 검색',['2-2'],'prog',[KBRAG]],
    rt_flow:['Workflow·State','순서·재시도·예약',['2-3'],'prog',null],
    OE:['운영지능 (OE)','사용 기록 분석',[],'later',0],
    ooe:['업무 최적화 엔진','개선안 제시',[],'later',0],
    opt_wait:['대기시간','외래·검사',[],'later',0],
    opt_res:['자원배분','인력·장비',[],'later',0],
    opt_bed:['병상·일정','배정·회전',[],'later',0],
    opt_proc:['프로세스','병목',[],'later',0],
    llm:['On-prem LLM','원내 모델·교체 가능',['2-1','1-4'],'done',100],
    gpu:['GPU 서버','H200 NVL 2대',['2-1'],'done',100],
    pipe:['학습 파이프라인','비식별·정답 데이터',[],'later',0],
    lora:['LoRA','필요할 때만 착수',[],'later',0],
    registry:['Model Registry','평가·버전·승인',[],'later',0]
  };
  var ST={done:['구축 완료','#12925f'],prog:['진행 중','#b9660f'],chk:['확인 필요','#7a4bb5'],later:['2027년 이후','#6c7d8e']};
  /* 열 시작 위치: 원천 | 연계·MCP | COPILOT Runtime | 개별화·업무 최적화 | 모델·인프라. 박스 배치 P: id → [x, y, 너비, 높이] */
  var A=14,B=290,C=574,D=1562,F=1886,P={};
  function put(ids,x,y,w,dx,dy,ht){ids.split(' ').forEach(function(id,i){P[id]=[x+dx*i,y+dy*i,w,ht||NH];});}
  put('users',A,42,224,0,0);put('gov1 gov2 gov3 gov4',B+20,42,416,456,0);
  put('ocs',A+12,226,190,0,0);put('source',A+12,340,190,0,0,625);
  put('mcp_write hub binder catalog mcp_read kb ext',B+14,226,194,0,114);
  put('happroval output gw mwp',C+24,226,204,228,0);
  put('pctx rt_valid rt_policy',C+46,395,254,290,0);put('phi skill audit',C+46,498,254,290,0);
  put('adapter rt_router magent',C+46,693,254,290,0);put('ihub cab',C+46,888,397,437,0);
  put('agent pref rag',D+14,226,240,0,88);put('rt_flow',D+14,586,240,0,0);
  put('OE ooe',D+18,706,232,0,75,56);put('opt_wait opt_res',D+18,856,108,124,0,56);put('opt_bed opt_proc',D+18,921,108,124,0,56);
  put('llm gpu',F+8,226,212,0,114);put('pipe lora registry',F+14,607,200,0,128);
  /* 묶음: [이름, x, y, w, h, 종류] */
  var G=[
    ['거버넌스 · AI 운영위원회',B,7,1824,116,'gov'],
    ['① 원천 시스템',A,178,214,818,''],
    ['② 연계 · MCP 도구',B,178,222,818,''],
    ['③ COPILOT(가칭) · Agent Runtime',C,178,926,818,'main'],
    ['④ 개별화 도구',D,178,268,309,''],
    ['④ Workflow Optimizer',D,542,268,454,''],
    ['⑤ 모델 · 인프라',F,178,228,309,''],
    ['2027년 이후 · 모델 학습',F,542,228,454,'later'],
    ['Control Plane · 병원 소유',C+24,351,878,235,'cp'],
    ['Hermes Runtime · 교체 가능',C+24,649,878,134,'rt'],
    ['i-HUB · 기능 통합 관리',C+24,846,878,128,''],
    ['2027년 이후',D+8,675,252,309,'later']
  ];
  /* 여러 박스를 한꺼번에 잇는 연결의 영역 이름 */
  var CP='pctx rt_valid rt_policy phi skill audit',RT='adapter rt_router magent',GV='gov1 gov2 gov3 gov4',
    AREA={};AREA[CP]='Control Plane';AREA[RT]='Hermes Runtime';AREA[GV]='거버넌스';AREA['agent pref rag']='개별화 도구';AREA['opt_wait opt_res opt_bed opt_proc']='최적화 항목';
  /* 연결: [점들, 라벨, 라벨 x, 라벨 y, 출발 박스, 도착 박스, 선 종류, 양방향, 순환] */
  var E=[
    [[[A+224,72],[B,72]],'제안',264,53,'users',GV],
    [[[A+107,286],[A+107,340]],'연결',A+148,314,'ocs','source','',1,'data'],
    [[[A+170,226],[A+170,151],[C+540,151],[C+540,226]],'화면·환자 정보',B+111,151,'ocs','gw'],
    [[[B+14,256],[A+202,256]],'기록 반영',260,237,'mcp_write','ocs','',0,'data'],
    [[[A+202,370],[B+14,370]],'수집',260,351,'source','hub','',0,'data'],
    [[[B+111,400],[B+111,454]],'',0,0,'hub','binder','',0,'data'],
    [[[B+111,514],[B+111,568]],'',0,0,'binder','catalog','',0,'data'],
    [[[B+111,628],[B+111,682]],'',0,0,'catalog','mcp_read','',0,'data'],
    [[[C+24,256],[B+208,256]],'승인',548,237,'happroval','mcp_write','',0,'data'],
    [[[B+222,478],[C+24,478]],'허용 도구',555,461,'mcp_read',CP,'',1,'data'],
    [[[B+208,598],[C-22,598],[C-22,910],[C+46,910]],'등록',C-22,735,'catalog','ihub'],
    [[[B+208,826],[535,826],[535,1017],[D-20,1017],[D-20,432],[D+14,432]],'원내 문서',C+463,1017,'kb','rag','dot',0,'data perso'],
    [[[C+252,256],[C+228,256]],'',0,0,'output','happroval','',0,'data'],
    [[[C+684,256],[C+708,256]],'',0,0,'gw','mwp'],
    [[[C+760,286],[C+760,351]],'요청',C+728,318,'mwp',CP,'',0,'data perso'],
    [[[C+344,395],[C+344,286]],'검증 통과',C+296,318,'rt_valid','output','',0,'data'],
    [[[C+463,586],[C+463,649]],'실행',C+500,618,CP,RT,'',1],
    [[[C+463,846],[C+463,783]],'등록 기능 제공',C+528,814,'ihub',RT],
    [[[C+300,723],[C+336,723]],'',0,0,'adapter','rt_router'],
    [[[C+590,723],[C+626,723]],'',0,0,'rt_router','magent','dot'],
    [[[C+483,918],[C+443,918]],'',0,0,'cab','ihub'],
    [[[C+700,123],[C+700,178]],'지침·기준',C+752,151,GV,CP,'dot'],
    [[[C+902,377],[D,377]],'개별화',1519,360,CP,'agent pref rag','',1,'perso'],
    [[[C+902,717],[D,717]],'업무 흐름',1519,700,RT,'rt_flow','',1,'opt'],
    [[[C+850,226],[C+850,151],[F+150,151],[F+150,226]],'추론 요청·응답',D+134,151,'mwp','llm','',1,'perso model'],
    [[[F+108,340],[F+108,286]],'',0,0,'gpu','llm'],
    [[[F+190,102],[F+190,226]],'모델 승인',F+190,151,'gov4','llm','dot'],
    [[[D+134,762],[D+134,781]],'',0,0,'OE','ooe','dot',0,'opt'],
    [[[D+134,837],[D+134,856]],'',0,0,'ooe','opt_wait opt_res opt_bed opt_proc','dot',0,'opt'],
    [[[F+114,667],[F+114,735]],'',0,0,'pipe','lora','dot',0,'model'],
    [[[F+114,795],[F+114,863]],'',0,0,'lora','registry','dot',0,'model']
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
  Object.keys(N).forEach(function(id){if(N[id][3]!=='later')MO[id]=MO_NEW[id]||OLD.DONE[id]||12;});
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
  var css='.x2-wrap{margin:8px 12px;border:1px solid #cfd8e3;border-radius:14px;overflow:hidden;background:#eef2f7;color:#1b2b3a;position:relative}'
  +'.x2-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:9px 14px;background:#fff;border-bottom:1px solid #d9e1ea}'
  +'.x2-head h2{font-size:1.08rem;margin:0;font-weight:800;color:#1b2b3a}.x2-sub{font-size:.74rem;color:#5a6b7c}'
  +'.x2-lg{display:flex;flex-wrap:wrap;gap:12px;font-size:.78rem;font-weight:700}.x2-lg span{display:inline-flex;align-items:center;gap:5px}.x2-lg i{width:11px;height:11px;border-radius:3px}'
  +'.x2-btns{margin-left:auto;display:flex;gap:6px}.x2-btns button{border:1px solid #c3cedb;background:#fff;color:#1b2b3a;border-radius:8px;padding:6px 10px;font:700 .76rem inherit;font-family:inherit;font-size:.76rem;cursor:pointer}.x2-btns button:hover{border-color:#3d5a98;color:#3d5a98}'
  +'.x2-vp{position:relative;overflow:hidden;height:calc(100vh - 140px);min-height:440px;cursor:grab;touch-action:none}.x2-vp.drag{cursor:grabbing}'
  +'.x2-c{position:absolute;left:0;top:0;transform-origin:0 0;width:'+W+'px;height:'+H+'px}.x2-c svg{position:absolute;inset:0;overflow:visible}'
  +'.x2-g{position:absolute;border-radius:14px;border:1.5px solid #c5d0dd;background:#f8fafc}.x2-g>b{position:absolute;left:16px;top:8px;font-size:calc(15.5px*var(--f,1));color:#33465a}'
  +'.x2-g.main{border:2px solid #7f94bd;background:#f5f8fe}.x2-n .li{position:absolute;left:12px;right:12px;top:84px;bottom:40px;display:flex;flex-direction:column;justify-content:space-around}.x2-n .li b{display:flex;align-items:center;justify-content:center;height:58px;background:#fff;border:1px solid #9fd8bd;border-radius:8px;font-size:calc(14px*var(--f,1));color:#1b2b3a}'
  +'.x2-g.cp{border:2.5px solid #3d5a98;background:#eaf0fb}.x2-g.cp>b{color:#2a437c}.x2-g.rt{border-style:dashed;border-color:#8a98a8}.x2-g.later{border-style:dashed;background:#e6ebf1}.x2-g.later>b{color:#66778a}'
  +'.x2-n{position:absolute;height:'+NH+'px;border-radius:10px;border:1.5px solid #c3cedb;background:#fff;padding:8px 10px;text-align:left;color:#1b2b3a;font-family:inherit;box-sizing:border-box;cursor:default}'
  +'.x2-n.k{cursor:pointer}.x2-n.k:hover,.x2-n.k:focus-visible{box-shadow:0 4px 14px rgba(61,90,152,.25);outline:2px solid #3d5a98}'
  +'.x2-n strong{display:block;font-size:calc(16.5px*var(--f,1));line-height:1.25;font-weight:800;white-space:nowrap}.x2-n small{display:block;font-size:calc(13px*var(--f,1));line-height:1.35;color:#4c5e70;white-space:nowrap;margin-top:1px}'
  +'.x2-n em{position:absolute;right:8px;bottom:-13px;font-style:normal;font-size:calc(12px*var(--f,1));font-weight:800;line-height:1;color:#fff;padding:4px 7px;border-radius:9px;white-space:nowrap}'
  +'.x2-n.tall{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start}.x2-n .cs{position:absolute;right:7px;top:8px;display:flex;gap:3px}.x2-n .cs u{text-decoration:none;font-size:calc(11.5px*var(--f,1));font-weight:800;color:#fff;border-radius:5px;padding:2px 5px;line-height:1.2}'
  +'.x2-n.done{border:2.5px solid #12925f;background:#dcf6e8}.x2-n.prog{border:1.5px dashed #d98324;background:#fff5e5}.x2-n.chk{border:1.5px dashed #7a4bb5;background:#f3ecfb}.x2-n.later{background:#f1f4f7;border-color:#b9c3cd}'
  +'.x2-n.later strong,.x2-n.later small{color:#6b7b8b}.x2-c .lab{position:absolute;transform:translate(-50%,-50%);background:#fff;border:1px solid #d3dce6;border-radius:6px;font-size:calc(12px*var(--f,1));font-weight:700;color:#33465a;padding:1px 6px;white-space:nowrap}';
  css+='.x2-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:7px 14px;background:#fff;border-bottom:1px solid #d9e1ea}.x2-bar>div{display:flex;flex-wrap:wrap;align-items:center;gap:6px}'
  +'.x2-bar button{border:1px solid #c3cedb;background:#fff;color:#1b2b3a;border-radius:8px;padding:5px 10px;font-family:inherit;font-weight:700;font-size:.78rem;cursor:pointer;white-space:nowrap}.x2-bar button span{font-weight:600;font-size:.7rem;color:#5a6b7c;margin-left:4px}.x2-bar button:hover{border-color:#3d5a98}'
  +'.x2-bar button[data-loop]{border-left:4px solid var(--lc)}.x2-bar button.sel{background:var(--lc,#3d5a98);border-color:var(--lc,#3d5a98);color:#fff}.x2-bar button.sel span{color:#fff}.x2-bar .x2-k{font-size:.76rem;font-weight:700;color:#5a6b7c}'
  +'.x2-n,.x2-c path,.x2-c .lab{transition:opacity .2s}.x2-c .off{opacity:.13}.x2-c .now{outline:3px solid var(--hl);outline-offset:1px}.x2-c path.now{stroke:var(--hl);stroke-width:3.5;outline:0}.x2-c .lab.now{outline:0;border-color:var(--hl);color:var(--hl)}.x2-c .now.pulse{outline-width:7px}'
  +'.x2-wrap.fs{position:fixed;inset:0;z-index:900;margin:0;border-radius:0;border:0;display:flex;flex-direction:column}.x2-wrap.fs .x2-main{flex:1;min-height:0}.x2-wrap.fs .x2-vp{height:100%!important}'
  +'@media(min-width:900px){body.axa-dr-on .x2-wrap{margin-right:412px}body.axa-dr-on .x2-wrap.fs{margin-right:0;right:400px}}';
  /* 월별: 그 달에 추가되는 박스는 남색 테두리 하나와 볼록하게 올라온 음영, 'n월 추가' 표시, 이전 달까지 된 박스는 한 단계 옅게 */
  css+='.x2-n .mt{display:none;position:absolute;left:-4px;bottom:-22px;font-style:normal;font-size:calc(13px*var(--f,1));font-weight:800;line-height:1;color:#fff;background:#1e3a8a;padding:5px 8px;border-radius:10px;white-space:nowrap}'
  +'.x2-c.v2 .x2-n.add{outline:0;z-index:2;border:3px solid #1e3a8a;background-image:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,0) 48%,rgba(15,23,42,.08));box-shadow:inset 0 2px 1px #fff,inset 0 -3px 5px rgba(15,23,42,.12),0 2px 4px rgba(15,23,42,.18),0 8px 16px rgba(15,23,42,.2);transform:translateY(-3px);animation:x2add .4s ease-out}.x2-n.add .mt{display:block}'
  +'.x2-n.past{opacity:.5}.x2-n.past:hover,.x2-n.past:focus-visible{opacity:1}@keyframes x2add{0%{transform:none;box-shadow:inset 0 0 0 #fff,inset 0 0 0 rgba(15,23,42,0),0 0 0 rgba(15,23,42,0),0 0 0 rgba(15,23,42,0)}70%{transform:translateY(-4px) scale(1.015)}100%{transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.x2-c.v2 .x2-n.add{animation:none}}';
  /* 움직이는 화살표, 눌렀을 때 연결 강조, 사이드 패널 글자 */
  css+='.x2-c .hit{stroke:transparent;stroke-width:18;pointer-events:stroke;cursor:pointer}.x2-c .mv{stroke-dasharray:9 6;animation:x2mv .9s linear infinite}.x2-c .mv.dot{stroke-dasharray:3 7;animation-duration:1.2s}@keyframes x2mv{to{stroke-dashoffset:-30}}'
  +'.x2-c.v2 .off{opacity:.16}.x2-c.v2 path.now{stroke-width:3.5}.x2-c.v2 path.ln.now{marker-end:url(#x2ah)}.x2-c.v2 path.ln.now[marker-start]{marker-start:url(#x2bh)}body.axa-dr-on #agentFab{visibility:hidden}.x2-c.v2 path.ln{transition:stroke .15s,stroke-width .15s,opacity .2s}'
  +'.x2-c.v2 .x2-n:hover,.x2-c.v2 .x2-n:focus-visible{box-shadow:0 6px 18px rgba(61,90,152,.3)}'
  +'.axa-drawer.x2b{--ink:#000;--ink2:#000;--ink3:#000;--line:#cfd8e3;--bg:#fff;--soft:#f4f7fa;color:#000}.axa-drawer.x2b .axa-dbody h4{font-size:17px;margin-bottom:8px}.axa-drawer.x2b .axa-dbody p,.axa-drawer.x2b .axa-steps li{font-size:16px}.axa-drawer.x2b .axa-gl{font-size:15px}.axa-drawer.x2b .axa-item{font-size:15px;font-weight:600}.axa-drawer.x2b .axa-trow .tt{font-size:16px}.axa-drawer.x2b .axa-trow .go,.axa-drawer.x2b .axa-stats span{font-size:14px}.axa-drawer.x2b .axa-trow .axa-chip{font-size:14px}'
  +'.axa-drawer.x2b .axa-items{flex-direction:column;gap:6px}.axa-drawer.x2b .axa-item,.x2-ttl{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;word-break:keep-all}.x2-pill{flex:none;font-style:normal;font-size:13px;font-weight:800;line-height:1;color:#fff;padding:5px 8px;border-radius:9px;white-space:nowrap}'
  +'.axa-drawer.x2b .x2-ttl{margin-right:-40px}.axa-drawer.x2b .axa-stats{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr}'
  +'@media(prefers-reduced-motion:reduce){.x2-c .mv{animation:none}}';
  css+='.x2-out details{border:1px solid var(--line);border-radius:9px;margin-bottom:6px;overflow:hidden}.x2-out summary{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--soft);cursor:pointer;font-size:15px;font-weight:700;list-style:none}.x2-out summary::-webkit-details-marker{display:none}.x2-out summary:after{content:"▾";margin-left:auto;font-size:13px;transition:transform .15s}.x2-out details:not([open]) summary:after{transform:rotate(-90deg)}'
  +'.x2-out ul{list-style:none;margin:0;padding:0}.x2-out li{display:flex;align-items:center;gap:8px;padding:7px 10px;border-top:1px solid #e6ebf1}.x2-out li>span{flex:1;min-width:0;font-size:15px;font-weight:600;line-height:1.4}.x2-out li small{display:block;font-size:13px;font-weight:400;color:#4c5e70}'
  +'.x2-out li button{flex:none;border:1px solid #3d5a98;background:#fff;color:#2a437c;border-radius:7px;padding:5px 9px;font:700 13px var(--font,"Noto Sans KR");cursor:pointer}.x2-out li button:hover{background:#eaf0fb}.x2-out li button.ic{padding:5px 7px;line-height:0}.x2-out li svg{width:17px;height:17px}.x2-out summary:focus-visible,.x2-out li button:focus-visible{outline:2px solid #3d5a98;outline-offset:-2px}';
  var z=1,px=0,py=0;
  function h(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function tprog(code){try{var t=TASKS.filter(function(x){return x.id===code;})[0];return t?taskProgress(t):null;}catch(e){return null;}}
  function rprog(id,code){try{var r=(schedCache[code]||[]).filter(function(x){return x.id===id;})[0];return r?donePct(r):null;}catch(e){return null;}}
  function linked(id){return N[id][4]==='wbs'||Array.isArray(N[id][4]);}
  function pct(id){var n=N[id];if(!linked(id))return n[4];var v=(n[4]==='wbs'?n[2].map(tprog):n[4].map(function(r){return rprog(r,n[2][0]);})).filter(function(x){return x!=null;});return v.length?Math.round(v.reduce(function(a,b){return a+b;},0)/v.length):null;}
  function badge(id){var n=N[id],p=pct(id);return(n[3]==='done'?'✓ ':'')+ST[n[3]][0]+(p==null||n[3]==='later'||n[3]==='done'?'':' '+p+'%');}
  function areaOf(id){var q=P[id],best=null;G.forEach(function(g){if(q[0]>=g[1]&&q[1]>=g[2]&&q[0]<g[1]+g[3]&&q[1]<g[2]+g[4]&&(!best||g[3]*g[4]<best[3]*best[4]))best=g;});return best?best[0]:'현업';}
  function title(code){try{var t=TASKS.filter(function(x){return x.id===code;})[0];return t?t.title:'';}catch(e){return'';}}
  function build(){
    var out='',svg='',lab='',cnt={done:0,prog:0,chk:0,later:0};
    G.forEach(function(g){out+='<div class="x2-g '+g[5]+'" style="left:'+g[1]+'px;top:'+g[2]+'px;width:'+g[3]+'px;height:'+g[4]+'px"><b>'+h(g[0])+'</b></div>';});
    E.forEach(function(e,i){var at=' data-i="'+i+'" data-lp="'+(e[8]||'')+'"';var d=e[0].map(function(p,i){return(i?'L':'M')+p[0]+' '+p[1];}).join(' ');var dot=e[6]==='dot';
      svg+='<path class="ln mv'+(dot?' dot':'')+'"'+at+' d="'+d+'" fill="none" stroke="'+(dot?'#8494a5':'#43586e')+'" stroke-width="2" marker-end="url(#x2a)"'+(e[7]?' marker-start="url(#x2b)"':'')+'/><path class="hit" data-i="'+i+'" d="'+d+'" fill="none"/>';
      if(e[1])lab+='<span class="lab"'+at+' style="left:'+e[2]+'px;top:'+e[3]+'px">'+h(e[1])+'</span>';});
    out+='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><marker id="x2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#43586e"/></marker><marker id="x2ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--hl)"/></marker><marker id="x2bh" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M10 0L0 5L10 10z" style="fill:var(--hl)"/></marker><marker id="x2b" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M10 0L0 5L10 10z" fill="#43586e"/></marker></defs>'+svg+'</svg>';
    Object.keys(N).forEach(function(id){var n=N[id],q=P[id];cnt[n[3]]++;
      out+='<button type="button" class="x2-n '+(n[5]?'tall ':'')+n[3]+' k" data-id="'+id+'" style="left:'+q[0]+'px;top:'+q[1]+'px;width:'+q[2]+'px;height:'+q[3]+'px"><strong>'+h(n[0])+'</strong><small>'+h(n[1])+'</small>'+(n[5]?'<span class="li">'+n[5].map(function(t){return'<b>'+h(t)+'</b>';}).join('')+'</span>':'')
        +(n[2].length?'<span class="cs">'+n[2].map(function(c){return'<u data-code="'+c+'" style="background:'+({1:'#3d5a98',2:'#0e7c77',3:'#a8620f'})[c[0]]+'">'+c+'</u>';}).join('')+'</span>':'')
        +(n[3]==='later'&&id!=='magent'?'':'<em style="background:'+ST[n[3]][1]+'">'+badge(id)+'</em>')+(MO[id]?'<i class="mt">'+MO[id]+'월 추가</i>':'')+'</button>';});
    return {c:out+lab,cnt:cnt};
  }
  function mount(){
    var v=document.getElementById('v-arch');if(!v||!v.querySelector('.axa-wrap')||v.querySelector('.x2-wrap'))return; /* ax_arch.js 가 화면을 그린 뒤 한 번만 붙인다 */
    var b=build(),w=document.createElement('div');w.className='x2-wrap';
    w.innerHTML='<div class="x2-head"><h2>AI-HOS 아키텍처</h2><span class="x2-sub">상태 '+ASOF+'</span><div class="x2-lg">'
      +Object.keys(ST).map(function(k){return'<span><i style="background:'+ST[k][1]+'"></i>'+ST[k][0]+' '+b.cnt[k]+'</span>';}).join('')+'</div>'
      +'<div class="x2-btns"><button type="button" data-a="in" aria-label="확대">＋</button><button type="button" data-a="out" aria-label="축소">－</button><button type="button" data-a="fit">맞춤</button><button type="button" data-a="fs" title="전체화면 (F)"></button></div></div>'
      +'<div class="x2-bar"><div><span class="x2-k">월별</span>'+MONTHS.map(function(m){return'<button type="button" data-m="'+m+'">'+m+'월<span>'+Object.keys(MO).filter(function(i){return MO[i]===m;}).length+'개</span></button>';}).join('')+'<button type="button" data-a="all">전체 보기</button></div>'
      +'<div><span class="x2-k">순환</span>'+LKEYS.map(function(k){var L=OLD.LOOPS[k];return'<button type="button" data-loop="'+k+'" style="--lc:'+L.c+'">'+h(L.ko)+'<span>'+h(L.en)+'</span></button>';}).join('')+'</div></div>'
      +'<div class="x2-main"><div class="x2-vp"><div class="x2-c v2">'+b.c+'</div></div></div>';
    v.insertBefore(w,v.firstChild);
    var vp=w.querySelector('.x2-vp'),c=w.querySelector('.x2-c'),drag=null,moved=false;
    var sel={m:null,l:null,b:null,e:null};
    function put(){c.style.transform='translate('+px+'px,'+py+'px) scale('+z+')';}
    /* 그림이 커서 축소되므로, 1976×884 크기 그림에서 보이던 글자 크기가 되도록 --f 로 키운다. 최대 1.1배. 그래도 모자라면 좁은 화면에서만 영역을 아래로 늘리고, 넓은 화면은 한 화면에 맞춘다 */
    function fit(){if(!vp.clientWidth)return;var one=matchMedia('(min-width:1240px) and (min-height:700px)').matches,sb=document.getElementById('nhStat');
      if(!isFs())vp.style.height=Math.max(one?320:440,window.innerHeight-(vp.getBoundingClientRect().top+window.scrollY)-(one?(sb?sb.offsetHeight:0)+10:18))+'px';
      var r=vp.getBoundingClientRect(),vw=r.width,vh=r.height,full=sel.b?w.parentNode.clientWidth-24:vw,f=1;z=Math.min((full-20)/W,(vh-20)/H);
      var z1=Math.min((full-20)/1976,(vh-20)/884);if(!one)z=Math.min((full-20)/W,Math.max(z,z1/1.1));f=Math.min(1.1,z1/z);if(!one&&!isFs()&&H*z+20>vh){vh=Math.ceil(H*z+20);vp.style.height=vh+'px';}
      c.style.setProperty('--f',f.toFixed(4));px=(vw-W*z)/2;py=Math.max(0,(vh-H*z)/2);
      /* 박스를 고르면 크기를 줄이지 않고 그 박스가 보이는 자리로 옮긴다 */
      if(sel.b){var q=P[sel.b];px=Math.min(10,Math.max(vw-W*z-10,vw/2-(q[0]+q[2]/2)*z));}
      put();}
    function zoom(f,x,y){var r=vp.getBoundingClientRect();x=x==null?r.width/2:x-r.left;y=y==null?r.height/2:y-r.top;var nz=Math.max(.3,Math.min(2.5,z*f));px=x-(x-px)*nz/z;py=y-(y-py)*nz/z;z=nz;put();}
    /* 진척률: 세부과제를 불러오거나 고치면 다시 계산 */
    function refresh(){Object.keys(N).forEach(function(id){if(!linked(id))return;c.querySelector('[data-id="'+id+'"] em').textContent=badge(id);});}
    /* 월별·순환 강조 */
    function near(b,ei){var n={},es={};E.forEach(function(e,i){var a=e[4].split(' '),z=e[5].split(' ');if(ei!=null?i===ei:a.indexOf(b)>=0||z.indexOf(b)>=0){es[i]=1;(ei!=null?a.concat(z):a.indexOf(b)>=0?z:a).forEach(function(x){n[x]=1;});}});if(b)n[b]=1;return{n:n,e:es};}
    function paint(){
      c.querySelectorAll('.x2-n').forEach(function(el){var mo=MO[el.getAttribute('data-id')];el.classList.toggle('add',sel.m!=null&&mo===sel.m);el.classList.toggle('past',sel.m!=null&&mo<sel.m);});
      /* 박스나 화살표를 누르면 이어진 것만 강조 */
      if(sel.m==null&&sel.l==null){var b=sel.b,ei=sel.e,any=!!b||ei!=null,q=any?near(b,ei):null;c.style.setProperty('--hl','#2f6fe0');
        c.querySelectorAll('.x2-n').forEach(function(el){var y=any&&q.n[el.getAttribute('data-id')];el.classList.toggle('now',!!y);el.classList.toggle('off',any&&!y);});
        c.querySelectorAll('.ln,.lab').forEach(function(el){var y=any&&q.e[el.getAttribute('data-i')];el.classList.toggle('now',!!y);el.classList.toggle('off',any&&!y);});
        w.querySelectorAll('[data-m],[data-loop]').forEach(function(x){x.classList.remove('sel');});return;}
      var on=sel.m!=null||sel.l!=null;c.style.setProperty('--hl',sel.l?OLD.LOOPS[sel.l].c:'#3d5a98');
      c.querySelectorAll('.x2-n').forEach(function(el){var id=el.getAttribute('data-id'),now=sel.l?LP[sel.l].n.indexOf(id)>=0:MO[id]===sel.m,past=sel.m!=null&&MO[id]<sel.m;el.classList.toggle('now',on&&now);el.classList.toggle('off',on&&!now&&!past);});
      c.querySelectorAll('path[data-lp],.lab').forEach(function(el){var now=sel.l&&el.getAttribute('data-lp').split(' ').indexOf(sel.l)>=0;el.classList.toggle('now',!!now);el.classList.toggle('off',!!sel.l&&!now);});
      w.querySelectorAll('[data-m]').forEach(function(b){b.classList.toggle('sel',+b.getAttribute('data-m')===sel.m);});
      w.querySelectorAll('[data-loop]').forEach(function(b){b.classList.toggle('sel',b.getAttribute('data-loop')===sel.l);});
    }
    /* 사이드 패널: 모양은 ax_arch.js 의 .axa-drawer 스타일을 쓴다 */
    var dr=document.createElement('aside');dr.className='axa-drawer x2b';dr.id='x2Drawer';dr.setAttribute('aria-hidden','true');document.body.appendChild(dr);
    dr.addEventListener('click',function(e){var t=e.target.closest('[data-code]');if(t){window.openTask(t.getAttribute('data-code'));return;}
      if(e.target.closest('.axa-dx')){clearSel();return;}
      var u=e.target.closest('[data-out]');if(u){window.axOutputs.open(u.getAttribute('data-k'),u.getAttribute('data-out'));return;}
      var f=e.target.closest('[data-focus]');if(f){var el=c.querySelector('[data-id="'+f.getAttribute('data-focus')+'"]');el.classList.add('pulse');setTimeout(function(){el.classList.remove('pulse');},900);}});
    function panel(html){dr.innerHTML=html?'<button type="button" class="axa-dx" aria-label="닫기">×</button>'+html:'';dr.classList.toggle('open',!!html);dr.setAttribute('aria-hidden',html?'false':'true');document.body.classList.toggle('axa-dr-on',!!html);}
    function phead(kind,color,t,st){return'<div class="axa-dhead"><div class="axa-dk" style="--k:'+color+'">'+kind+'</div><h3>'+t+'</h3><div class="axa-stats">'+st.map(function(x){return'<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>';}).join('')+'</div></div>';}
    function pill(id){return'<em class="x2-pill" style="background:'+ST[N[id][3]][1]+'">'+badge(id)+'</em>';} /* 구조도와 같은 상태 배지 */
    function items(ids){return'<div class="axa-items">'+ids.map(function(id){return'<button type="button" class="axa-item" data-focus="'+id+'">'+'<span>'+h(N[id][0])+'</span>'+pill(id)+'</button>';}).join('')+'</div>';}
    function tasks(ids){var s={};ids.forEach(function(id){N[id][2].forEach(function(x){s[x]=1;});});return Object.keys(s).sort();}
    function rows(cs){if(!cs.length)return'<section><h4>관련 과제</h4><p>연결된 과제가 없어요.</p></section>';return'<section><h4>관련 과제</h4><div class="axa-trows">'+cs.map(function(x){return'<button type="button" class="axa-trow" data-code="'+x+'"><span class="axa-chip g'+x[0]+'">'+x+'</span><span class="tt">'+h(title(x))+'</span><span class="go">상세 ›</span></button>';}).join('')+'</div></section>';}
    /* 산출물: 연결된 전략과제의 산출물을 과제별로 나누지 않고 한 목록으로. 이름과 첨부는 산출물 탭과 같은 목록(axOutputs)을 읽는다 */
    function outBody(cs,open){var A=window.axOutputs;if(!A||!A.list)return'<h4>산출물</h4><p>불러오는 중이에요.</p>';
      var many=cs.length>1,all=[];cs.forEach(function(x){A.list(x).forEach(function(r){all.push([x,r]);});});
      var part=function(id,t,l){return l.length?'<details data-t="'+id+'"'+(open(id)?' open':'')+'><summary>'+t+' '+l.length+'개</summary><ul>'+l.map(function(q){var r=q[1],sub=[many?q[0]:'',r.sub].filter(Boolean).join(' · ');return'<li><span>'+h(r.text)+(sub?'<small>'+h(sub)+'</small>':'')+'</span>'+(r.file?'<button type="button" data-out="open" data-k="'+h(r.key)+'" title="'+h(r.file)+'" aria-label="'+h(r.text)+' 파일 보기">보기</button><button type="button" class="ic" data-out="down" data-k="'+h(r.key)+'" title="다운로드" aria-label="'+h(r.text)+' 다운로드"><svg aria-hidden="true"><use href="#i-down"/></svg></button>':'')+(r.link?'<button type="button" data-out="openlink" data-k="'+h(r.key)+'" title="'+h(r.link)+'" aria-label="'+h(r.text)+' 링크 열기">링크</button>':'')+'</li>';}).join('')+'</ul></details>':'';};
      var b=part('goal','기대 산출물',all.filter(function(q){return q[1].kind==='goal';}))+part('sched','세부과제 산출물',all.filter(function(q){return q[1].kind!=='goal';}));
      return'<h4>산출물</h4>'+(b||'<p>등록된 산출물이 없어요.</p>');}
    function outs(cs){return cs.length?'<section class="x2-out" data-cs="'+cs.join(' ')+'">'+outBody(cs,function(){return cs.length<3;})+'</section>':'';} /* 월별·순환처럼 과제가 많으면 접어 둔다 */
    document.addEventListener('ax-outputs',function(){var s=dr.querySelector('.x2-out');if(!s)return;var cs=s.getAttribute('data-cs').split(' '),was={},ds=s.querySelectorAll('details'),ac=document.activeElement,k=s.contains(ac)&&ac.getAttribute('data-k'),o=k&&ac.getAttribute('data-out');
      ds.forEach(function(d){was[d.getAttribute('data-t')]=d.open;});var html=outBody(cs,function(x){return x in was?was[x]:cs.length<3;});
      s.innerHTML=html;if(k)s.querySelectorAll('button').forEach(function(b){if(b.getAttribute('data-k')===k&&b.getAttribute('data-out')===o)b.focus();});});
    function openMonth(m){var ids=Object.keys(MO),due=ids.filter(function(i){return MO[i]===m;}),cum=ids.filter(function(i){return MO[i]<=m;}),g={},cs=tasks(due);
      due.forEach(function(i){var a=areaOf(i);(g[a]=g[a]||[]).push(i);});
      panel(phead('월별 목표','#3d5a98','2026년 '+m+'월 목표',[['이번 달',due.length+'개'],['누적',cum.length+' / '+ids.length],['관련 과제',cs.length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+MONTHNOTE[m]+'</p></section><section><h4>이번 달 목표</h4>'+Object.keys(g).map(function(a){return'<div class="axa-grow"><div class="axa-gl">'+h(a)+'</div>'+items(g[a])+'</div>';}).join('')+'</section>'+rows(cs)+outs(cs)+'</div>');}
    function openLoop(k){var L=OLD.LOOPS[k],ids=LP[k].n,cs=tasks(ids);
      panel(phead('순환',L.c,'<span style="color:'+L.c+'">'+h(L.en)+'</span> · '+h(L.ko),[['단계',LP[k].f.length+'개'],['참여 박스',ids.length+'개'],['관련 과제',cs.length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+h(L.desc)+'</p></section><section><h4>순환 흐름</h4><ol class="axa-steps" style="--k:'+L.c+'">'+LP[k].f.map(function(x){return'<li>'+h(x)+'</li>';}).join('')+'</ol></section><section class="axa-rule" style="--k:'+L.c+'"><h4>핵심 통제</h4><p>'+h(L.note)+'</p></section><section><h4>참여 박스</h4>'+items(ids)+'</section>'+rows(cs)+outs(cs)+'</div>');}
    function openBox(id){var n=N[id],ids=[],ar=[];
      Object.keys(near(id).e).forEach(function(i){var a=E[i][4],b=E[i][5],o=a.split(' ').indexOf(id)>=0?b:a,to=AREA[o]?ar:ids;if(to.indexOf(o)<0)to.push(o);});
      panel(phead('박스',ST[n[3]][1],'<span class="x2-ttl"><span>'+h(n[0])+'</span>'+pill(id)+'</span>',[['목표 시점',MO[id]?MO[id]+'월':'2027년~'],['관련 과제',n[2].length+'개']])
        +'<div class="axa-dbody"><section><h4>개요</h4><p>'+h(n[1])+'</p></section><section><h4>상태 근거</h4><p>'+h(WHY[id])+'</p></section>'+(MO[id]?'<section><h4>'+MO[id]+'월 목표</h4><p>'+MONTHNOTE[MO[id]]+'</p></section>':'')
        +(ids.length?'<section><h4>이어진 박스</h4>'+items(ids)+'</section>':'')+(ar.length?'<section><h4>이어진 영역</h4><p>'+ar.map(function(o){return AREA[o];}).join(', ')+'</p></section>':'')+rows(n[2])+outs(n[2])+'</div>');}
    function pickBox(id){if(sel.b===id)return clearSel();sel.m=sel.l=sel.e=null;sel.b=id;paint();openBox(id);fit();}
    function clearSel(){sel.m=sel.l=sel.b=sel.e=null;paint();panel('');fit();}
    function pickMonth(m){if(sel.m===m)return clearSel();sel.m=m;sel.l=sel.b=sel.e=null;paint();openMonth(m);}
    function pickLoop(k){if(sel.l===k)return clearSel();sel.l=k;sel.m=sel.b=sel.e=null;paint();openLoop(k);}
    /* 전체화면 */
    function isFs(){return w.classList.contains('fs');}
    function setFs(on){w.classList.toggle('fs',on);document.body.classList.toggle('axa-fs-on',on);w.querySelector('[data-a=fs]').textContent=on?'전체화면 종료':'전체화면';
      try{if(on&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(function(){});if(!on&&document.fullscreenElement)document.exitFullscreen().catch(function(){});}catch(e){}
      setTimeout(fit,80);}
    document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&isFs())setFs(false);});
    /* F·Esc 를 여기서 처리하고 ax_arch.js 로 넘기지 않는다 */
    document.addEventListener('keydown',function(e){if(!v.classList.contains('active')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;
      var ov=document.getElementById('overlay');if(ov&&ov.classList.contains('open'))return;
      if((e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();setFs(!isFs());}
      else if(e.key==='Escape'){e.stopImmediatePropagation();if(dr.classList.contains('open')||sel.e!=null)clearSel();else if(isFs())setFs(false);}},true);
    document.addEventListener('click',function(e){var t=e.target.closest('#tabbar .tab');if(t&&t.getAttribute('data-t')!=='arch'){if(isFs())setFs(false);clearSel();}},true);
    window.addEventListener('resize',fit);
    var rt=window.renderTasks;if(typeof rt==='function')window.renderTasks=function(){var r=rt.apply(this,arguments);refresh();return r;};
    w.addEventListener('click',function(e){var a=e.target.closest('[data-a]');if(a){a=a.getAttribute('data-a');if(a==='in')zoom(1.2);else if(a==='out')zoom(1/1.2);else if(a==='fit')fit();else if(a==='fs')setFs(!isFs());else clearSel();return;}
      var b=e.target.closest('[data-m],[data-loop]');if(b){if(b.hasAttribute('data-m'))pickMonth(+b.getAttribute('data-m'));else pickLoop(b.getAttribute('data-loop'));return;}
      if(!moved&&!e.target.closest('[data-code]')){var n=e.target.closest('.x2-n'),p=n?null:e.target.closest('.hit,.lab');
        if(n)pickBox(n.getAttribute('data-id'));
        else if(p){var i=+p.getAttribute('data-i'),same=sel.e===i;clearSel();if(!same){sel.e=i;paint();}}
        else if(e.target.closest('.x2-vp')&&(sel.b||sel.e!=null))clearSel();
        return;}
      var t=e.target.closest('[data-code]');if(t&&!moved&&typeof window.openTask==='function')window.openTask(t.getAttribute('data-code'));});
    vp.addEventListener('pointerdown',function(e){drag=[e.clientX-px,e.clientY-py,e.clientX,e.clientY];moved=false;});
    window.addEventListener('pointermove',function(e){if(!drag)return;if(!moved&&Math.abs(e.clientX-drag[2])+Math.abs(e.clientY-drag[3])<5)return;moved=true;vp.classList.add('drag');px=e.clientX-drag[0];py=e.clientY-drag[1];put();});
    window.addEventListener('pointerup',function(){drag=null;vp.classList.remove('drag');});
    vp.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1,e.clientX,e.clientY);},{passive:false});
    if(window.ResizeObserver)new ResizeObserver(fit).observe(vp);
    v.classList.add('x2');setFs(false);refresh();fit();return true;
  }
  function start(){var s=document.createElement('style');s.id='x2Css';s.textContent=css;document.head.appendChild(s);if(mount())return;
    var ob=new MutationObserver(function(){if(mount())ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
