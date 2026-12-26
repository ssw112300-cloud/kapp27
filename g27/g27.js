/* 듣고 답하기(보기 없는 문답)와 시험 직전 벼락치기.
   글 qa.json, 소리 a/Q01~Q15·QA~QF·QM.mp3 — 한 문항이 물음 → 4초 → 답 → 까닭으로 이어져 있다. 항목의 자리 p=[시작, 물음 시작, 물음 끝, 답 시작, 답 끝, 까닭 시작, 까닭 끝].
   누르며 하기: 물음을 듣고 「답 보기」. 차례로 듣기: 손대지 않아도 4초 뒤에 답이 나오고 다음으로 넘어간다. */
(function(){'use strict';
if(window.G27)return;
var KEY='cbt_g27',root=null,D=null,Q={},G=[],view='',W='qa',R=null,au=null,pl=false,to=-1,seekTo=-1,raf=0,wl=null,syn=false,topY=0,SH='';
function base(){return window.G27_BASE||'./g27/'}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var S;function fill(){try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){S={}}S.k=S.k||{};S.h=S.h||{};S.c=S.c||{};S.fs=S.fs||0;S.rt=S.rt||1;if(S.f===undefined)S.f=1}fill();
function save(k){S.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(typeof window.G27_onsave==='function')try{window.G27_onsave(k||'now')}catch(e){}}
var FS=[1,1.18,1.38],FN=['글자 보통','글자 크게','글자 아주 크게'],RT=[1,1.2,.85],RN={'1':'보통 빠르기','1.2':'조금 빠르게','0.85':'천천히'};
function $(q){return root.querySelector(q)}
function mk(){if(root)return;root=document.createElement('div');root.id='g27';root.className='g7-off';root.setAttribute('role','dialog');root.setAttribute('aria-label','듣고 답하기');document.body.appendChild(root);
 root.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||!root.contains(b)||b.disabled)return;var a=b.getAttribute('data-a');if(ACT[a]){e.stopPropagation();ACT[a](b.getAttribute('data-v'),b)}})}
function size(){var w=window.innerWidth,h=window.innerHeight,u=w>=900?1:Math.min(w,h<w?h*1.25:w,540)/390;u=Math.max(.78,Math.min(1.4,u));root.style.setProperty('--u',u.toFixed(4));root.style.setProperty('--fs',((w>=900?24:21)*FS[S.fs]*u).toFixed(2)+'px')}
function today(){var d=new Date(Date.now()-108e5);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function mins(s){return Math.max(1,Math.round(s/60))+'분'}
function msg(t){var o=$('.g7-msg');if(o)o.remove();var d=document.createElement('div');d.className='g7-msg';d.setAttribute('role','status');d.textContent=t;root.appendChild(d);setTimeout(function(){d.remove()},3600)}
function put(h){root.innerHTML=h;var s=$('.g7-stage');if(s)s.scrollTop=0}
function bar(l,a,t){return '<div class="g7-top"><button class="g7-tb" data-a="'+a+'">'+l+'</button><div class="g7-where">'+t+'</div><button class="g7-tb" data-a="fs" aria-label="글자 크기 바꾸기">가+</button></div>'}
var CK='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 25l10 11L40 9"/></svg>';
/* ── 자료 ── */
function get(){return D?Promise.resolve():fetch(base()+'qa.json'+(window.G27_V?'?v='+window.G27_V:''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){D=d;Q={};G=d.g.map(function(g){return {c:g[0],t:g[1],l:[]}});d.q.forEach(function(a){var x={id:a[0],c:a[1],g:a[2],q:a[3],a:a[4],y:a[5],l:a[6],k:a[7],p:a[8]};Q[x.id]=x;G[x.g].l.push(x.id)})})}
function st(id){return (S.k[id]||[0])[0]}
function cn(c){return c+'장 '+D.n[c]}
function pick(l){return S.f?l.filter(function(i){return Q[i].k>0}):l.slice()}
function unk(){return D.q.map(function(a){return a[0]}).filter(function(i){return st(i)===1})}
function cset(k){return D.s.filter(function(s){return s.id===k})[0]}
/* 묶음: g번호(과목 안의 묶음), u(모르는 것), QA~QF(전날), QM(아침) */
function setOf(k){var s;if(k==='u')return {t:'모르는 것 다시',l:unk()};if(k.charAt(0)==='g'){s=G[+k.slice(1)];return s?{t:s.t,l:pick(s.l),c:s.c}:null}s=cset(k);return s?{t:s.t,l:s.i.slice(),s:s}:null}
function P(i){var s=R.set.s;return s?s.p[s.i.indexOf(i)]:Q[i].p}
function file(i){var s=R.set.s,c=Q[i].c;return s?s.id:'Q'+(c<10?'0':'')+c}
function secs(k){var o=setOf(k);if(!o)return 0;if(o.s)return o.s.d;return o.l.reduce(function(a,i){var p=Q[i].p;return a+p[6]-p[1]+1.5},0)}
function known(l){return l.filter(function(i){return st(i)===2}).length}
function gDone(k){var o=setOf(k);return o.l.length>0&&o.l.every(function(i){return st(i)>0||(S.h[k]||0)>0})}
/* ── 첫 쪽: 듣고 답하기 ── */
function homeQ(keep){view='home';W='qa';var all=D.q.map(function(a){return a[0]}),l=pick(all),n=known(l),u=unk(),at=S.at&&setOf(S.at.s)&&S.at.i>0?S.at:null,h=bar('◀ 닫기','back','듣고 답하기')+'<div class="g7-stage"><div class="g7-in"><div class="g7-board">'+
 (n?'<p>'+l.length+'개 가운데 <b>'+n+'개</b>를 아십니다.</p><div class="g7-gauge"><i style="width:'+n/l.length*100+'%"></i></div>':'<h2>물음을 듣고<br>답을 떠올려 보세요</h2><p>보기가 없습니다. 스스로 떠올린 것이 오래 남습니다.</p>')+
 '<p class="g7-sm">'+(S.a?'지금은 <b>차례로 듣기</b>입니다. 손대지 않아도 답이 나오고 다음으로 넘어갑니다.':'지금은 <b>누르며 하기</b>입니다. 답을 떠올린 다음 ‘답 보기’를 누르세요.')+'</p><button class="g7-lk" data-a="mode">'+(S.a?'누르며 하기로 바꾸기':'손 안 대고 차례로 듣기로 바꾸기')+'</button></div>';
 if(at){var o=setOf(at.s);h+='<button class="g7-cont" data-a="cont">▶ 이어서 하기<small>'+esc((o.c?o.c+'장 ':'')+o.t)+' · '+(at.i+1)+'번째부터</small></button>'}
 if(u.length)h+='<button class="g7-wide" data-a="go" data-v="u">모르는 것만 다시 하기<small>'+u.length+'개</small></button>';
 h+='<div class="g7-tabs"><button class="g7-tab'+(S.f?' g7-on':'')+'" data-a="flt" data-v="1" aria-pressed="'+!!S.f+'">자주 나온 것<small>'+all.filter(function(i){return Q[i].k>0}).length+'개</small></button><button class="g7-tab'+(S.f?'':' g7-on')+'" data-a="flt" data-v="0" aria-pressed="'+!S.f+'">모두<small>'+all.length+'개</small></button></div>';
 var c=0;G.forEach(function(g,i){var k='g'+i,l=pick(g.l);if(!l.length)return;if(g.c!==c){h+=(c?'</div>':'')+'<h3 class="g7-hh" data-c="'+g.c+'">'+esc(cn(g.c))+'</h3><div class="g7-list">';c=g.c}
  var n=known(l),d=gDone(k),w=l.filter(function(i){return st(i)===1}).length;h+='<div class="g7-do'+(d?' g7-dn':'')+'"><span class="g7-ck">'+CK+'</span><button class="g7-row" data-a="go" data-v="'+k+'"><strong>'+esc(g.t)+'</strong><small>'+l.length+'개 · '+mins(secs(k))+(n||w?' · 아는 것 '+n+(w?', 모르는 것 '+w:''):'')+'</small></button></div>'});
 put(h+'</div></div></div>');if(keep)$('.g7-stage').scrollTop=topY}
/* ── 시험 직전 벼락치기 ── */
var N1=[['장기요양을 신청하고 등급이 나오기까지','30일 안'],['같은 등급을 또 받았을 때 유효기간','1등급 5년, 2~4등급 4년, 5등급 2년'],['장기요양 본인부담금','집 15%, 시설 20%'],['학대 신고','1577-1389'],['폐렴구균 / 대상포진 예방접종','65세 / 60세부터'],['독감 / 파상풍 예방접종','해마다 / 10년마다'],['당뇨병이 있는 분의 운동','밥 먹고 30분에서 1시간 뒤'],['자세 바꾸기','침대 2시간, 의자 1시간마다'],['다 드신 뒤 앉아 계시기','입으로 30분, 콧줄은 1시간'],['귀약을 넣고 누워 있기','5분'],['이동변기와 휠체어 놓는 각도','30도에서 45도'],['지팡이 짚는 자리','발 앞 15, 옆 15센티미터'],['목욕물 / 욕실','35도쯤 / 22도에서 26도'],['속까지 익히기','고기 75도, 생선과 조개 85도'],['손 씻기','30초 이상'],['바닥의 피 닦기','락스 1, 물 9'],['덴 곳 식히기','흐르는 물 15분 이상'],['가슴 누르기','1분에 100~120번, 5센티미터'],['사전연명의료의향서','19세부터, 본인이 직접']];
var N2=[['건강한 쪽 먼저','옷 벗을 때, 계단 올라갈 때, 욕조에 들어갈 때'],['마비된 쪽 먼저','옷 입을 때, 계단 내려갈 때'],['건강한 쪽에 놓기','휠체어, 이동변기'],['건강한 손으로 잡기','지팡이, 난간, 휠체어 팔걸이'],['음식을 넣는 입','건강한 쪽'],['다 드신 뒤 살필 뺨','마비된 쪽'],['내가 건강한 쪽에 설 때','누운 분을 일으켜 앉힐 때'],['내가 마비된 쪽에 설 때','세울 때, 함께 걸을 때'],['지팡이 차례','언제나 지팡이가 맨 먼저']];
var N3=['물음을 <b>끝까지</b> 읽습니다. 마비된 쪽이 <b>오른쪽인지 왼쪽인지</b> 꼭 봅니다.','보기 다섯 개를 <b>모두</b> 읽고 고릅니다.','어르신께 <b>여쭙고, 스스로 하시게 하고, 살피고, 알리는</b> 보기가 정답일 때가 많습니다.','<b>큰 소리로, 혼자, 한꺼번에, 빨리</b>가 들어간 보기는 의심합니다.','모르는 문제는 <b>하나를 고르고 표시한 뒤</b> 넘어갑니다. 빈칸으로 두지 않습니다.','답은 <b>까닭이 생각났을 때만</b> 고칩니다.','떨리면 <b>숨을 길게 세 번</b> 내쉽니다. 필기도 실기도 열 문제 가운데 네 문제는 틀려도 합격입니다.'];
var BAG=[['id','신분증','주민등록증, 운전면허증, 여권 가운데 하나. 사진으로 찍어 둔 것은 안 됩니다.'],['tk','응시표','미리 뽑아서 신분증과 함께 넣어 둡니다.'],['gl','안경, 보청기','쓰시는 분은 꼭 챙깁니다.'],['rd','가는 길과 걸리는 시간','오전 시험은 9시 30분, 오후 시험은 1시까지 자리에 앉아야 합니다.'],['sl','일찍 자기','새로운 것은 보지 않고 푹 주무십니다.']];
function isC(k){return (S.c[k]||0)>=today()-2}
function lecS(id){try{return window.G27_lecInfo?window.G27_lecInfo(id):null}catch(e){return null}}
function lecD(id){var x=lecS(id);return isC(id)||!!(x&&x.d&&x.d>Date.now()-2592e5)}
function step(k,t,s,a,done){return '<div class="g7-do'+(done?' g7-dn':'')+'"><button class="g7-ck" data-a="chk" data-v="'+k+'" aria-pressed="'+!!done+'" aria-label="'+esc(t)+' 체크">'+CK+'</button><button class="g7-row" data-a="'+a+'" data-v="'+k+'"><strong>'+t+'</strong><small>'+s+'</small></button></div>'}
function homeL(keep){view='home';W='last';var dd=null;try{dd=window.G27_dday?window.G27_dday():null}catch(e){}if(!S.lt||S.lt[1]<today()-3||(dd===0||dd===1)&&S.lt[1]!==today()){S.lt=[dd===0?'day':'eve',today()];save()}var ev=S.lt[0]==='eve',u=unk().length,h=bar('◀ 닫기','back','시험 직전 벼락치기')+'<div class="g7-stage"><div class="g7-in"><div class="g7-tabs"><button class="g7-tab'+(ev?' g7-on':'')+'" data-a="lt" data-v="eve" aria-pressed="'+ev+'">시험 전날<small>두 시간쯤</small></button><button class="g7-tab'+(ev?'':' g7-on')+'" data-a="lt" data-v="day" aria-pressed="'+!ev+'">시험 날 아침<small>20분쯤</small></button></div>',ls=[],ok=0;
 var L=function(id,t){var x=lecS(id);return [id,t,x&&x.s?'강의 '+mins(x.s):'강의','lec',lecD(id)]};
 if(ev){ls=[L('J38','총정리 듣기, 이론'),L('J39','총정리 듣기, 실기')];D.s.forEach(function(s,i){if(s.id!=='QM')ls.push([s.id,'꼭 나오는 문답 '+'①②③④⑤⑥'.charAt(i)+' '+esc(s.t),s.i.length+'개 · '+mins(s.d),'go',isC(s.id)])});if(u)ls.push(['u','모르는 것 다시 하기',u+'개','go',isC('u')]);ls.push(L('S03','시험 보는 법 듣기'))}
 else{var m=cset('QM');ls=[['QM','시험 날 아침 문답',m.i.length+'개 · '+mins(m.d),'go',isC('QM')],['n1','꼭 외울 숫자 한 장','보고, 가리고, 다시 봅니다','sh',isC('n1')],['n2','마비된 분 문제 한 장','시험마다 네다섯 문제가 나옵니다','sh',isC('n2')],['n3','시험장에서 기억할 것','일곱 줄','sh',isC('n3')]]}
 ls.forEach(function(x){if(x[4])ok++});var nx=ls.filter(function(x){return !x[4]})[0];
 h+='<div class="g7-board"><h2>'+(ev?'새로운 것은 보지 않습니다.<br>아는 것을 단단하게 합니다.':'가는 길에, 시험장에서<br>한 번만 더 봅니다.')+'</h2><p>'+ls.length+'가지 가운데 <b>'+ok+'가지</b>를 하셨습니다.</p><div class="g7-gauge"><i style="width:'+ok/ls.length*100+'%"></i></div></div>';
 var at=S.at&&S.at.i>0&&cset(S.at.s)&&(ev?S.at.s!=='QM':S.at.s==='QM')?S.at:null;if(at)h+='<button class="g7-cont" data-a="cont">▶ 이어서 하기<small>'+esc(setOf(at.s).t)+' · '+(at.i+1)+'번째부터</small></button>';
 if(nx&&!(at&&nx[0]===at.s))h+='<button class="'+(at?'g7-wide':'g7-cont')+'" data-a="'+nx[3]+'" data-v="'+nx[0]+'">▶ '+(ok?'다음 것 하기':'시작하기')+'<small>'+nx[1]+'</small></button>';else if(!nx)h+='<div class="g7-end"><div class="g7-stamp">참<br>잘했어요</div><p>'+(ev?'오늘 할 것을 모두 하셨습니다. 이제 푹 주무세요.':'모두 보셨습니다. 배운 대로 고르시면 됩니다. 응원합니다.')+'</p></div>';
 h+='<div class="g7-list g7-gap">'+ls.map(function(x){return step(x[0],x[1],x[2],x[3],x[4])}).join('')+'</div>';
 if(ev)h+='<h3 class="g7-hh">챙길 것</h3><div class="g7-list">'+BAG.map(function(b){return step('b_'+b[0],b[1],b[2],'chk',isC('b_'+b[0]))}).join('')+'</div>';
 put(h+'</div></div>');if(keep)$('.g7-stage').scrollTop=topY}
function home(keep){R=null;return W==='last'?homeL(keep):homeQ(keep)}
/* 과목 자리로 바로 가기 */
function jump(c){var e=c&&view==='home'&&$('[data-c="'+c+'"]'),s=$('.g7-stage');if(e)s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-6}
function sheet(k){stop();view='sheet';SH=k;var a=k==='n1'?N1:N2,h=bar('◀ 뒤로','home',k==='n1'?'꼭 외울 숫자':k==='n2'?'마비된 분 문제':'시험장에서')+'<div class="g7-stage"><div class="g7-in"><div class="g7-note">';
 if(k==='n3')h+='<h2>시험장에서 기억할 것</h2>'+N3.map(function(x){return '<p>'+x+'</p>'}).join('');else h+='<h2>'+(k==='n1'?'꼭 외울 숫자':'마비된 분 문제는 이 한 장으로 풉니다')+'</h2>'+a.map(function(x,i){return '<button class="g7-pr" data-a="hd" data-v="'+i+'"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></button>'}).join('');
 put(h+'</div>'+(k==='n3'?'':'<button class="g7-wide" data-a="hda">모두 가리고 맞혀 보기</button>')+'<button class="g7-wide g7-main" data-a="shok">다 봤습니다</button></div></div>')}
/* ── 묻고 답하기 ── */
function run(k,i){var o=setOf(k);if(!o||!o.l.length){msg('여기에는 물음이 없습니다.');return}if(view==='home')topY=$('.g7-stage').scrollTop;stop();R={s:k,set:o,l:o.l,i:Math.min(i||0,o.l.length-1),sh:false,dn:{}};view='run';syn=false;card();if(S.a)from(P(R.l[R.i])[i?1:0]);else ask();media()}
function cur(){return R.l[R.i]}
function pos(){S.at={s:R.s,i:R.i};save('pos')}
function card(stay){var id=cur(),x=Q[id],n=R.l.length,sh=R.sh,v=R.dn[id]||0;
 var h=bar('◀ 목록','home',(R.i+1)+' / '+n)+'<div class="g7-prog"><i style="width:'+((R.i+(sh?1:.4))/n*100)+'%"></i></div><div class="g7-stage"><div class="g7-in"><div class="g7-paper"><span class="g7-tag">'+esc(R.set.s||R.s==='u'?cn(x.c):x.c+'장 · '+R.set.t)+(x.k?' · 자주 나옴':'')+'</span><p class="g7-q">'+esc(x.q)+'</p>'+
 (sh?'<div class="g7-a"><p class="g7-big">'+esc(x.a)+'</p><p>'+esc(x.y)+'</p></div>':S.a?'<div class="g7-th"><p>답을 떠올려 보세요</p><div class="g7-tm"><i></i></div></div>':'<div class="g7-th"><p>답을 소리 내어 말해 보세요</p></div>')+'</div>'+
 (S.a?'<button class="g7-wide'+(st(id)===1?' g7-un':'')+'" data-a="un" aria-pressed="'+(st(id)===1)+'">'+(st(id)===1?'모르는 것에 담았습니다 ✓':'모르는 것에 담기')+'</button>':'<button class="g7-lk g7-dk" data-a="rep">🔊 다시 듣기</button>')+
 '<div class="g7-two2"><button class="g7-lk g7-dk" data-a="mode">'+(S.a?'누르며 하기':'손 안 대고 차례로 듣기')+'</button><button class="g7-lk g7-dk" data-a="rt">'+RN[S.rt]+'</button></div></div></div>'+
 (S.a?'<div class="g7-bar"><button class="g7-b" data-a="prev"'+(R.i?'':' disabled')+'>◀ 이전</button><button class="g7-b g7-main" data-a="play">'+(pl?'❚❚ 멈춤':'▶ 이어 듣기')+'</button><button class="g7-b" data-a="next">'+(R.i<n-1?'다음 ▶':'끝내기')+'</button></div>':
 sh?'<div class="g7-bar g7-b2"><button class="g7-b g7-no" data-a="mk" data-v="1">몰랐어요</button><button class="g7-b g7-ok" data-a="mk" data-v="2">알았어요</button></div>':'<div class="g7-bar g7-b1"><button class="g7-b" data-a="prev"'+(R.i?'':' disabled')+' aria-label="이전 물음">◀</button><button class="g7-b g7-main" data-a="show">답 보기</button></div>');
 var y=stay&&$('.g7-stage')?$('.g7-stage').scrollTop:0;put(h);if(stay)$('.g7-stage').scrollTop=y;if(sh){var e=$('.g7-a'),s=$('.g7-stage'),r=e.getBoundingClientRect(),z=s.getBoundingClientRect();if(r.bottom>z.bottom-8)s.scrollTop+=r.bottom-z.bottom+20}pos()}
function ask(){var p=P(cur());R.sh=false;card();seg(p[1],p[2]+.2,'q')}
function show(){var p=P(cur());R.sh=true;card(true);if(!S.a)seg(p[3],p[6]+.25,'a')}
function nxt(){if(R.i>=R.l.length-1)return fin();R.i++;R.sh=false;if(S.a){card();from(P(cur())[1])}else ask()}
function fin(){stop();var k=R.s,n=R.l.length,ok=R.l.filter(function(i){return st(i)===2}).length,no=R.l.filter(function(i){return st(i)===1}),gi=k.charAt(0)==='g'?+k.slice(1):-1,nx=null,j;if(k!=='u')S.h[k]=Date.now();S.c[k]=today();S.at=null;save();view='end';
 if(W==='last'&&k!=='QM'){for(j=D.s.map(function(s){return s.id}).indexOf(k)+1;j>0&&j<D.s.length;j++)if(D.s[j].id!=='QM'&&!isC(D.s[j].id)){nx=D.s[j].id;break}}else if(gi>=0)for(j=gi+1;j<G.length;j++)if(pick(G[j].l).length){nx='g'+j;break}
 var o=nx&&setOf(nx),h=bar('◀ 목록','home','끝')+'<div class="g7-stage"><div class="g7-in g7-end"><div class="g7-stamp">참<br>잘했어요</div><h2>'+n+'개를 모두 보셨습니다</h2>'+(ok+no.length?'<p>아는 것이 <b>'+ok+'개</b>, 모르는 것이 <b>'+no.length+'개</b>입니다.</p>':'')+
 (no.length?'<button class="g7-wide'+(S.a?'':' g7-main')+'" data-a="redo">모르는 '+no.length+'개 다시 하기</button>':'')+(o?'<button class="g7-wide'+(no.length&&!S.a?'':' g7-main')+'" data-a="go" data-v="'+nx+'">다음 묶음 하기 ▶<small>'+esc((o.c?o.c+'장 ':'')+o.t)+' · '+o.l.length+'개</small></button>':'')+
 (gi>=0&&window.G27_sub?'<button class="g7-wide" data-a="sub" data-v="'+G[gi].c+'">'+G[gi].c+'장 문제로 확인하기</button>':'')+'<button class="g7-wide" data-a="home">'+(o||no.length?'그만하기':'목록으로')+'</button></div></div>';fin.no=no;fin.k=k;put(h)}
/* ── 소리 ── */
function A(){if(!au){au=new Audio();au.preload='auto';au.setAttribute('playsinline','');au.addEventListener('timeupdate',tick);au.addEventListener('ended',function(){if(pl&&view==='run'){if(S.a)nxt();else halt()}});au.addEventListener('error',function(){var f=au._id;au._id='';if(pl&&f)talk()});
 au.addEventListener('pause',function(){if(pl&&S.a&&view==='run'&&!au.ended&&seekTo<0&&au._id===file(cur())){pl=false;awake(false);btn()}});au.addEventListener('play',function(){if(!pl&&S.a&&view==='run'&&seekTo<0&&au._id===file(cur())){pl=true;to=-1;awake(true);btn();loop()}})}return au}
function load(f){var a=A();if(a._id!==f){a._id=f;a.src=(window.G27_AUDIO||base()+'a/')+f+'.mp3?v='+(D.f[f]||[0,''])[1];a.load()}return a}
function start(t,end){if(syn)return talk();var a=load(file(cur()));pl=true;to=end;a.defaultPlaybackRate=a.playbackRate=S.rt;seekTo=t;var set=function(){if(seekTo<0)return;var x=seekTo;seekTo=-1;try{if(Math.abs(a.currentTime-x)>.12)a.currentTime=Math.max(0,x-.04)}catch(e){}};if(a.readyState>0)set();else a.addEventListener('loadedmetadata',set,{once:true});
 var p=a.play();if(p&&p.catch)p.catch(function(e){if(!e||e.name==='AbortError'||view!=='run')return;if(e.name==='NotAllowedError'){pl=false;awake(false);btn();return}talk()});loop();btn()}
function seg(a,b){start(a,b)}
function from(t){start(t,-1);awake(true)}
function halt(){pl=false;to=-1;if(au&&!au.paused)au.pause();cancelAnimationFrame(raf)}
function stop(){halt();if(window.speechSynthesis&&syn)try{speechSynthesis.cancel()}catch(e){}awake(false)}
function loop(){cancelAnimationFrame(raf);var f=function(){if(!pl)return;tick();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function btn(){var b=root&&$('[data-a=play]');if(b)b.textContent=pl?'❚❚ 멈춤':'▶ 이어 듣기'}
function tick(){if(!R||!pl||view!=='run'||!au||au.seeking||seekTo>=0||syn||au._id!==file(cur()))return;var t=au.currentTime,p=P(cur()),n,np;
 if(to>=0){if(t>=to)halt();return}
 if(!R.sh){var e=$('.g7-tm i');if(e)e.style.width=Math.max(0,Math.min(100,(t-p[2])/(p[3]-p[2])*100))+'%';if(t>=p[3]-.1)show()}
 if(t>=p[6]+.3){n=R.l[R.i+1];if(!n){if(t>=p[6]+.9||au.ended)fin();return}np=file(n)===au._id?P(n):null;if(np&&np[0]>=p[6]&&np[0]-p[6]<2.2){if(t>=np[0]-.06){R.i++;R.sh=false;card()}}else if(t>=p[6]+.9)nxt()}}
/* 소리 파일이 안 열리면 휴대전화의 읽어 주기로 */
function talk(){if(!window.speechSynthesis){pl=false;btn();msg('소리가 나지 않습니다. 화면을 읽으며 해 주세요.');return}syn=true;pl=true;btn();var x=Q[cur()],id=cur(),s=function(t,f){var u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=S.rt;u.onend=function(){if(pl&&view==='run'&&cur()===id&&f)f()};speechSynthesis.speak(u)};try{speechSynthesis.cancel()}catch(e){}
 if(!R.sh)s(x.q,function(){if(S.a)setTimeout(function(){if(pl&&view==='run'&&cur()===id&&!R.sh){R.sh=true;card(true);talk()}},4000);else{pl=false}});else s(x.a+' '+x.y,function(){if(S.a)setTimeout(function(){if(pl&&view==='run'&&cur()===id)nxt()},1200);else pl=false})}
function prime(){var a=A();if(a._ok)return;a._ok=1;try{var v=new DataView(new ArrayBuffer(444)),w=function(o,x){for(var i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,436,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,400,true);for(var i=44;i<444;i++)v.setUint8(i,128);a._id='';a.src=URL.createObjectURL(new Blob([v.buffer],{type:'audio/wav'}));var q=a.play();if(q&&q.catch)q.catch(function(){})}catch(e){}}
function awake(on){try{if(on&&navigator.wakeLock&&!wl)navigator.wakeLock.request('screen').then(function(w){wl=w;w.addEventListener('release',function(){wl=null})}).catch(function(){});if(!on&&wl){wl.release();wl=null}}catch(e){}}
function media(){try{if(!('mediaSession' in navigator))return;var m=navigator.mediaSession;m.metadata=new MediaMetadata({title:R.set.t,artist:'듣고 답하기'});m.setActionHandler('play',function(){if(view==='run'&&!pl)ACT.play()});m.setActionHandler('pause',function(){if(pl)ACT.play()});m.setActionHandler('nexttrack',function(){if(view==='run')ACT.next()});m.setActionHandler('previoustrack',function(){if(view==='run')ACT.prev()})}catch(e){}}
var ACT={back:function(){API.back()},home:function(){stop();home(true)},fs:function(){S.fs=(S.fs+1)%3;save();size();msg(['글자를 보통 크기로 했습니다.','글자를 크게 했습니다.','글자를 아주 크게 했습니다.'][S.fs])},
 mode:function(){S.a=S.a?0:1;save();if(view==='run'){halt();if(S.a){card(true);var p=P(cur());from(R.sh?p[3]:p[1]);msg('이제 손대지 않아도 넘어갑니다.')}else{card(true);msg('답을 떠올린 다음 ‘답 보기’를 누르세요.')}}else home()},
 flt:function(v){S.f=+v;S.at=null;save();topY=$('.g7-stage').scrollTop;home(true)},go:function(v){prime();run(v)},cont:function(){prime();run(S.at.s,S.at.i)},
 lt:function(v){S.lt=[v,today()];save();home()},chk:function(v){if(isC(v))delete S.c[v];else S.c[v]=today();topY=$('.g7-stage').scrollTop;save();home(true)},lec:function(v){topY=$('.g7-stage').scrollTop;if(window.G27_lec)window.G27_lec(v)},sh:function(v){sheet(v)},shok:function(){S.c[SH]=today();save();home()},
 hd:function(v,b){b.classList.toggle('g7-hid')},hda:function(v,b){var on=!$('.g7-pr.g7-hid');[].forEach.call(root.querySelectorAll('.g7-pr'),function(x){x.classList.toggle('g7-hid',on)});b.textContent=on?'모두 보기':'모두 가리고 맞혀 보기';if(on)$('.g7-stage').scrollTop=0},
 show:function(){if(!R.sh)show()},rep:function(){var p=P(cur());if(R.sh)seg(p[3],p[6]+.25);else seg(p[1],p[2]+.2)},mk:function(v){var id=cur();S.k[id]=[+v,Math.floor(Date.now()/6e4)];R.dn[id]=+v;save('k');nxt()},
 un:function(){var id=cur(),on=st(id)!==1;if(on)S.k[id]=[1,Math.floor(Date.now()/6e4)];else S.k[id]=[0,Math.floor(Date.now()/6e4)];save('k');card(true)},
 play:function(){if(pl){halt();if(syn)try{speechSynthesis.cancel()}catch(e){}awake(false);btn();return}if(syn)return talk();var p=P(cur()),t=au&&au._id===file(cur())?au.currentTime:-1,b=R.sh?p[3]:p[1];from(t>=b&&t<p[6]?t:b)},
 next:function(){halt();nxt()},prev:function(){if(!R.i)return;halt();R.i--;R.sh=false;if(S.a){card();from(P(cur())[1])}else ask()},
 rt:function(v,b){S.rt=RT[(RT.indexOf(S.rt)+1)%RT.length];save();b.textContent=RN[S.rt];if(au)au.defaultPlaybackRate=au.playbackRate=S.rt},
 redo:function(){var l=fin.no,k=fin.k,o=setOf(k);R={s:k,set:{t:o.t,c:o.c,s:o.s,l:l},l:l,i:0,sh:false,dn:{}};view='run';card();if(S.a)from(P(cur())[1]);else ask()},sub:function(v){API.close();window.G27_sub(+v)}};
document.addEventListener('keydown',function(e){if(!root||root.classList.contains('g7-off')||e.ctrlKey||e.metaKey||e.altKey||view!=='run'&&e.key!=='Escape')return;var k=e.key,b=e.target&&e.target.closest&&e.target.closest('button');if(k==='Escape'){API.back()}else if(k===' '&&!b){if(S.a)ACT.play();else if(!R.sh)show()}else if(k==='Enter'&&!b){if(!S.a&&!R.sh)show()}else if(k==='1'&&!S.a&&R.sh)ACT.mk(1);else if(k==='2'&&!S.a&&R.sh)ACT.mk(2);else if(k==='ArrowRight'){if(S.a)ACT.next();else if(!R.sh)show()}else if(k==='ArrowLeft')ACT.prev();else return;e.preventDefault();e.stopPropagation()},true);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&pl&&S.a){awake(true);tick();loop()}});
window.addEventListener('resize',function(){if(root)size()});
var API=window.G27={open:function(w,o){mk();size();root.classList.remove('g7-off');W=w||'qa';topY=0;var c=o&&+o.c,all=function(){if(c&&S.f&&!G.some(function(g){return g.c===c&&pick(g.l).length})){S.f=0;save()}};if(D){all();home();jump(c);return Promise.resolve()}view='wait';put(bar('◀ 닫기','back','불러오는 중'));return get().then(function(){if(view==='wait'&&API.isOpen()){all();home();jump(c)}}).catch(function(){put(bar('◀ 닫기','back','듣고 답하기')+'<div class="g7-stage"><div class="g7-in g7-lead">물음을 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주세요.</div></div>')})},
 isOpen:function(){return !!root&&!root.classList.contains('g7-off')},
 back:function(){if(!API.isOpen())return false;if(D&&/^(run|end|sheet)$/.test(view)){stop();home(true);return true}API.close();return true},
 close:function(){stop();if(root)root.classList.add('g7-off');view='';if(typeof window.G27_onclose==='function')window.G27_onclose()},
 redraw:function(){if(API.isOpen()&&view==='home'){topY=$('.g7-stage').scrollTop;home(true)}},
 user:function(id){var k='cbt_g27'+(id?'@'+id:'');if(k===KEY)return;if(API.isOpen()){stop();root.classList.add('g7-off');view=''}KEY=k;fill();R=null},
 load:function(){return get()},
 /* 앱 첫 화면에 보여 줄 것 */
 sum:function(){var k=Object.keys(S.k),n=k.filter(function(i){return S.k[i][0]===2}).length,u=k.filter(function(i){return S.k[i][0]===1}).length;return {n:n,u:u,at:!!(S.at&&S.at.i>0)}},
 data:function(){return {k:S.k,h:S.h,c:S.c,u:S.u||0}},
 merge:function(X){if(!X||!X.k)return false;var ch=false,i,a,b;for(i in X.k){a=S.k[i];b=X.k[i];if(b&&(!a||b[1]>a[1])){S.k[i]=b;ch=true}}['h','c'].forEach(function(m){for(i in X[m]||{})if((X[m][i]||0)>(S[m][i]||0)){S[m][i]=X[m][i];ch=true}});if(ch){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}API.redraw()}return ch},
 _s:function(){return {view:view,W:W,i:R&&R.i,sh:R&&R.sh,pl:pl,t:au?au.currentTime:0,S:S,id:R&&cur(),n:R&&R.l.length,syn:syn}}};
})();
