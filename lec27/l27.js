/* 2027 강의 화면(쪽집게·100점). 한 편 = 이어진 소리 한 파일(a/ID.mp3) + 글(ID.json). 소리의 시각에 맞춰 카드와 줄이 넘어간다.
   쪽집게는 「며칠 동안 보시겠어요?」를 먼저 묻고 하루에 볼 강의를 나누어 준다(S.pl). 보던 자리(S.p[id].c 카드, t 초, a 고른 답)는 2초마다 적어 두고 그 문장부터 이어진다. */
(function(){'use strict';
if(window.L27)return;
var KEY='cbt_l27',root=null,IDX=null,CO='j',LC='j',L=null,ci=0,view='',au=null,play=false,held=false,ans={},redo=null,syn=null,cache={},wl=null,els=[],raf=0,nowI=-1,seekTo=-1,scrollHome=0,svT=0,ask=null,sel=null,all=false,cd=0,one=false,peek=false,rv=null;
function base(){return window.L27_BASE||'./lec27/'}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
var S;function fill(){S=load();S.p=S.p||{};S.last=S.last||{};S.fs=S.fs||0;S.rt=S.rt||1;tidy()}fill();
/* k: 'pos'는 보는 동안 2초마다 적는 자리, 그 밖은 바로 알릴 것(끝까지 봄·며칠 볼지·표시) */
function save(k){S.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(typeof window.L27_onsave==='function')try{window.L27_onsave(k||'now')}catch(e){}}
function touch(id){var p=S.p[id]=S.p[id]||{};p.u=Date.now();if(S.pl)S.pl.u=p.u;return p}
var FS=[1,1.18,1.38],FN=['글자 보통','글자 크게','글자 아주 크게'],RT=[1,1.2,1.4,.85],RN={'1':'보통 빠르기','1.2':'조금 빠르게','1.4':'빠르게','0.85':'천천히'};
function $(q){return root.querySelector(q)}
function get(u){return fetch(base()+u+(window.L27_V?'?v='+window.L27_V:''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function mk(){if(root)return;root=document.createElement('div');root.id='l27';root.className='l7-off';root.setAttribute('role','dialog');root.setAttribute('aria-label','강의');document.body.appendChild(root);
 root.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||!root.contains(b))return;var a=b.getAttribute('data-a'),v=b.getAttribute('data-v');if(ACT[a]){e.stopPropagation();ACT[a](v,b)}})}
/* 어느 휴대전화에서나 같은 모양: 너비를 390으로 보고 모든 크기를 같은 비율로 */
function size(){var w=window.innerWidth,h=window.innerHeight,u=w>=900?1:Math.min(w,h<w?h*1.25:w,540)/390;u=Math.max(.78,Math.min(1.4,u));root.style.setProperty('--u',u.toFixed(4));root.style.setProperty('--fs',((w>=900?24:21)*FS[S.fs]*u).toFixed(2)+'px')}
/* ── 강의 하나하나 ── */
function course(id){return id.charAt(0).toLowerCase()}
function item(id){var C=IDX&&IDX[course(id)];return C?C.L.filter(function(x){return x.id===id})[0]:null}
function num(id){return +id.slice(1)}
function no(id){return course(id)==='s'?'':num(id)+'강'}
function nm(id){return (no(id)?no(id)+' ':'')+item(id).t.replace(/^\d+장 /,'')}
function ids(k){return IDX[k].L.map(function(x){return x.id})}
function mins(d){return Math.max(1,Math.round(d/60))+'분'}
function hm(s){var m=Math.max(1,Math.round(s/60)),h=Math.floor(m/60);return h?h+'시간'+(m%60?' '+m%60+'분':''):m+'분'}
function mmss(s){s=Math.floor(s);var m=Math.floor(s/60);return ((m?m+'분 ':'')+(s%60||!m?s%60+'초':'')).trim()}
function dur(id){var x=item(id),P=S.pl,i;if(x)return x.d;i=P&&P.L?P.L.indexOf(id):-1;return i<0?0:P.w[i]}
function total(a){return a.reduce(function(s,i){return s+dur(i)},0)}
/* 보다 만 강의면 본 데까지의 초, 아니면 0 */
function half(id){var p=S.p[id];if(!p||p.r===1||(!(p.t>8)&&!(p.c>0)))return 0;return Math.max(1,p.t||p.c*25)}
/* 다 본 표시는 강의마다 적어 둔 때(d)가 기준이고, 계획의 도장(dn)은 거기에 맞춘다. 표시를 지운 때는 x. 「처음부터 다시」 정한 계획(re)은 그 뒤에 본 것만 센다 */
function dayOf(t){var d=new Date(t-108e5);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function seen(p,P){return !!(p&&p.d&&!(P&&P.re&&p.d<=P.t0))}
function tidy(){var P=S.pl,ch=false;if(!P||!P.L)return ch;P.L.forEach(function(i){var p=S.p[i],on=seen(p,P);if(on&&P.dn[i]===undefined){var d=Math.max(P.s,dayOf(p.d)),q=P.q[d];P.dn[i]=d;if(q&&q.indexOf(i)<0)P.q[d]=P.L.filter(function(k){return k===i||q.indexOf(k)>=0});ch=true}else if(!on&&P.dn[i]!==undefined){delete P.dn[i];ch=true}});return ch}
function saw(id){var P=S.pl;if(P&&P.L&&P.L.indexOf(id)>=0)return P.dn[id]!==undefined;return !!(S.p[id]||{}).d}
function left(a){return a.reduce(function(s,i){return s+(saw(i)?0:Math.max(20,dur(i)-half(i)))},0)}
/* ── 며칠에 나누어 보기 ── */
function today(){return dayOf(Date.now())}   /* 하루는 새벽 3시에 바뀐다 */
function dname(n,s){var d=new Date(n*864e5),w='일월화수목금토'.charAt(d.getUTCDay());return s?(d.getUTCMonth()+1)+'/'+d.getUTCDate():(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 '+w+'요일'}
/* 차례를 지키면서 D일에 시간이 고르게 나눈다 */
function split(a,D){var n=a.length,k=Math.min(D,n),p=[0],f=[],b=[],g,i,j,c,o=[];if(!n||k<1)return [];a.forEach(function(x){p.push(p[p.length-1]+dur(x))});var av=p[n]/k;for(g=0;g<=k;g++){f.push([]);b.push([]);for(i=0;i<=n;i++)f[g].push(g||i?1e18:0)}
 for(g=1;g<=k;g++)for(i=g;i<=n;i++)for(j=g-1;j<i;j++){c=f[g-1][j]+Math.pow(p[i]-p[j]-av,2);if(c<f[g][i]-1e-6){f[g][i]=c;b[g][i]=j}}
 for(g=k,i=n;g>0;g--){j=b[g][i];o.unshift(a.slice(j,i));i=j}return o}
/* 오늘 볼 강의를 정한다: 오늘 이미 본 것 + 남은 것을 남은 날로 나눈 첫 몫 */
function quota(d){var P=S.pl,T=P.L.filter(function(i){return P.dn[i]===d}),U=P.L.filter(function(i){return P.dn[i]===undefined}),g=split(T.concat(U),P.s+P.n-d)[0]||[];return P.q[d]=P.L.filter(function(i){return T.indexOf(i)>=0||g.indexOf(i)>=0})}
/* 지금 어디까지 왔나: wait 내일부터, day 오늘 볼 것이 남음, done 오늘 것 끝, late 정한 날이 지남, fin 모두 봄 */
function st(){var P=S.pl;if(!P||!P.L||!P.L.length)return null;var d=today(),U=P.L.filter(function(i){return P.dn[i]===undefined}),last=P.s+P.n-1,o={P:P,d:d,un:U,last:last,tm:[]};
 if(!U.length){o.k='fin';return o}
 if(d<P.s){if(!Object.keys(P.dn).length){o.k='wait';o.q=split(U,P.n)[0];return o}d=o.d=P.s}
 if(d>last){o.k='late';return o}
 var q=P.q[d];if(!q){var cur=left(U)/(last-d+1);q=quota(d);P.nt=d>P.s&&P.av?(cur>P.av*1.07+20?['up',d,P.av]:cur<P.av*.9?['dn',d,P.av]:null):null;save()}
 if(d===last&&U.some(function(i){return q.indexOf(i)<0})){q=P.q[d]=P.L.filter(function(i){return q.indexOf(i)>=0||U.indexOf(i)>=0});save()}
 o.q=q;o.todo=q.filter(function(i){return P.dn[i]===undefined});o.rest=U.filter(function(i){return q.indexOf(i)<0});o.tm=split(o.rest,last-d);o.k=o.todo.length?'day':'done';return o}
function setDays(n){var o=st(),d=today(),P=S.pl,A=ids('j'),re=ask&&ask.re||o&&o.k==='fin';
 if(!o||re){var U=A.filter(function(i){return !(S.p[i]||{}).d}),l=re||!U.length?A:U;if(l===A)A.forEach(function(i){var p=S.p[i];if(p&&(re||p.d)){p.r=1;p.c=0;p.t=0;delete p.a}});n=Math.min(n,l.length);
  S.pl={s:d,n:n,L:l,w:l.map(dur),q:{},dn:{},av:total(l)/n,u:Date.now()};if(l===A){S.pl.re=1;S.pl.t0=Date.now()}}
 else{P.u=Date.now();P.nt=null;P.n=n;P.av=left(o.un)/n;P.q={};if(o.k!=='wait'){P.s=d;quota(d)}}
 ask=null;sel=null;save()}
/* 다 본 강의에 표시. w: 끝까지 보아서(손으로 표시한 것이 아니라) */
function mark1(id,w){var P=S.pl,d=today(),q;if(!P||P.L.indexOf(id)<0||P.dn[id]!==undefined)return;if(d<P.s&&!Object.keys(P.dn).length){P.s=d;P.q={}}d=Math.max(d,P.s);P.dn[id]=d;q=P.q[d];if(w&&q&&q.indexOf(id)<0)P.q[d]=P.L.filter(function(i){return i===id||q.indexOf(i)>=0})}
function names(a){if(!a.length)return '';var f=num(a[0]),l=num(a[a.length-1]);return a.length===1?f+'강':l-f===a.length-1?f+'강부터 '+l+'강까지':a.map(num).join(', ')+'강'}
function choices(T,n){return [1,2,3,5,7,10,14,20,30].filter(function(k){return k===1?T<7900:k<=n&&T/k<=7900&&T/k>=560}).slice(0,6)}
/* ── 첫 화면 ── */
var CK='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 20l9 10L34 6"/></svg>';
function row(x,g){var p=S.p[x.id]||{},s=saw(x.id),h=half(x.id),t=g?x.t.replace(/^\d+장 /,''):x.t;return '<div class="l7-do'+(s?' l7-dn':'')+'"><button class="l7-ck" data-a="ck" data-v="'+x.id+'" aria-pressed="'+s+'" aria-label="'+esc((no(x.id)||x.t)+' 봤어요 표시')+'">'+CK+'</button><button class="l7-row" data-a="les" data-v="'+x.id+'"><strong>'+(no(x.id)?no(x.id)+' ':'')+esc(t)+'</strong><small>'+(s&&!h?'봤어요 · ':'')+mins(x.d)+(h?' · <b>'+mmss(h)+'까지 보셨습니다</b>':'')+(s&&!h&&p.n?' · 문제 '+p.n+'개 중 '+p.ok+'개 맞힘':'')+'</small></button></div>'}
function rows(a){return '<div class="l7-list">'+a.map(function(i){return row(item(i))}).join('')+'</div>'}
function cand(){var la=S.last[CO],o=CO==='j'?st():null,A=ids(CO),l;if(o&&o.k==='day'){l=o.todo;return la&&l.indexOf(la)>=0&&half(la)?la:l.filter(half)[0]||l[0]}
 if(o&&o.k==='done')return o.rest.filter(half)[0]||o.rest[0];if(la&&half(la)&&!saw(la))return la;l=A.filter(function(i){return !saw(i)});return l.filter(function(i){return la&&A.indexOf(i)>A.indexOf(la)})[0]||l[0]}
function contBtn(id,t){var h=half(id),x=item(id);return '<button class="l7-cont" data-a="les" data-v="'+id+'">▶ '+(h?'이어서 보기':t)+'<small>'+esc(nm(id))+(h?'<br>'+mmss(h)+'까지 보셨습니다':' · '+mins(x.d))+'</small></button>'}
function askCard(o){var A=ids('j'),k=o?o.k:'new',re=ask&&ask.re||k==='fin',U=o&&!re?o.un:A.filter(function(i){return re||!(S.p[i]||{}).d}),T,h='',q='며칠 동안 보시겠어요?';if(!U.length)U=A;
 T=re?total(U):U.reduce(function(s,i){return s+Math.max(20,dur(i)-half(i))},0);
 if(k==='fin')h='<div class="l7-stamp l7-st2">참<br>잘했어요</div><h2>쪽집게 강의를 모두 보셨습니다</h2><p>한 번 더 보시면 훨씬 쉽고, 오래 남습니다. 모두 '+hm(T)+'입니다.</p>',q='한 번 더 보신다면 며칠 동안 보시겠어요?';
 else if(re)h='<h2>처음부터 다시 봅니다</h2><p>모두 '+U.length+'강, <b>'+hm(T)+'</b>입니다.</p>';
 else if(k==='late')h='<h2>정하신 '+o.P.n+'일이 지났습니다</h2><p>괜찮습니다. 이제 <b>'+U.length+'강, '+hm(T)+'</b>만 더 보시면 됩니다.</p>',q='며칠 더 보시겠어요?';
 else if(o)h='<h2>남은 강의는 '+U.length+'강, '+hm(T)+'입니다</h2>',q='오늘부터 며칠 동안 보시겠어요?';
 else h='<h2>쪽집게 강의는 모두 '+hm(T)+'입니다</h2>'+(U.length<A.length?'<p>이미 보신 '+(A.length-U.length)+'강은 뺐습니다.</p>':'');
 var n=Math.min(ask&&ask.n||7,U.length),C=choices(T,U.length);
 h='<div class="l7-board l7-ask">'+h+'<p class="l7-qq">'+q+'</p><div class="l7-opts">'+C.map(function(d){return '<button class="l7-opt" data-a="days" data-v="'+d+'"><strong>'+d+'일</strong><small>하루 '+hm(T/d)+'쯤</small></button>'}).join('')+'</div>';
 if(ask&&ask.cus)h+='<div class="l7-cus"><button data-a="pm" data-v="-1" aria-label="하루 줄이기"'+(n<=1?' disabled':'')+'>−</button><div role="status"><strong>'+n+'일</strong><small>하루 '+hm(T/n)+'쯤</small></div><button data-a="pm" data-v="1" aria-label="하루 늘리기"'+(n>=U.length?' disabled':'')+'>＋</button></div><button class="l7-opt l7-okb" data-a="days" data-v="'+n+'"><strong>'+n+'일로 정하기</strong></button>';
 else if(U.length>1)h+='<button class="l7-lk" data-a="cus" data-v="'+n+'">다른 날수로 정하기</button>';
 h+='</div>';ask=ask||{};ask.max=U.length;ask.n=n;
 if(k==='fin'&&typeof window.L27_exam==='function')h+='<button class="l7-cont" data-a="exam">▶ 모의고사 풀어 보기<small>배운 것을 시험처럼 풀어 봅니다</small></button>';
 if(ask.on)h+='<div class="l7-two"><button class="l7-wide" data-a="keep">지금 그대로 두기</button>'+(re?'':'<button class="l7-wide" data-a="again">처음부터 다시 보기</button>')+'</div>';
 return h}
function strip(o){var P=o.P,d=o.d,h='',ok=0,x,q,w,c,t;for(x=P.s;x<=o.last;x++){q=P.q[x]||[];w=P.L.filter(function(i){return P.dn[i]===x}).length;c=q.length&&q.every(function(i){return P.dn[i]<=x})?'ok':x>d||o.k==='wait'?'f':x===d&&o.k!=='late'&&o.k!=='fin'?'now':w?'some':'no';if(w)ok++;
  t=c==='ok'?CK:c==='now'?'오늘':c==='some'?'조금':c==='no'?'쉼':x-P.s+1;h+='<button class="l7-day l7-d'+c+(sel===x?' l7-sel':'')+'" data-a="dayi" data-v="'+x+'" aria-label="'+(x-P.s+1)+'일째 '+({ok:'다 봄',now:'오늘',some:'조금 봄',no:'쉼',f:'아직'})[c]+'"><i>'+t+'</i><small>'+dname(x,1)+'</small></button>'}
 var m='';if(sel!==null&&sel>=P.s&&sel<=o.last){x=sel;q=x>d||o.k==='wait'?(o.k==='wait'?split(o.un,P.n)[x-P.s]:o.tm[x-d-1])||[]:P.q[x]||[];w=P.L.filter(function(i){return P.dn[i]===x});m='<b>'+(x-P.s+1)+'일째</b> · '+dname(x)+'<br>'+(x>d||x===d&&o.k==='day'||o.k==='wait'?(q.length?names(q)+', '+hm(total(q)):'볼 강의가 없습니다. 쉬는 날입니다.'):w.length?names(w)+' 보셨습니다':'쉬셨습니다')}
 return '<div class="l7-card"><h3>'+P.n+'일 도장판<span>'+(ok?ok+'일 보셨습니다':'')+'</span></h3><div class="l7-days">'+h+'</div><p class="l7-dayt">'+(m||'날을 누르면 그날 볼 강의가 나옵니다.')+'</p></div>'}
function jHtml(){var o=st(),h='',c,P=o&&o.P,on=ask&&ask.on;
 if(!o||on||o.k==='late'||o.k==='fin'){h=askCard(o);if(on)return h;if(o){c=o.k==='late'?cand():null;if(c&&half(c))h+=contBtn(c,'');h+=strip(o)}}
 else if(o.k==='wait')h='<div class="l7-board"><p>'+P.n+'일 계획</p><h2>'+(P.s-o.d===1?'내일':dname(P.s))+'부터 시작합니다</h2><p>첫날인 '+dname(P.s)+'에는 '+names(o.q)+', <b>'+hm(total(o.q))+'</b> 보시면 됩니다.</p></div><button class="l7-cont" data-a="now">▶ 오늘 바로 시작하기</button>'+strip(o);
 else{var n=o.d-P.s+1,T=total(o.q),R=left(o.q),G=Math.max(0,T-R),nt=P.nt&&P.nt[1]===o.d?P.nt:null,D=o.last-o.d+1,k=1;
  if(o.k==='done'){h='<div class="l7-board"><p>'+P.n+'일 가운데 <b>'+n+'일째</b></p><div class="l7-stamp l7-st2">참<br>잘했어요</div><h2>오늘 볼 강의를 다 보셨습니다</h2><p>'+(o.tm.length?'내일은 '+names(o.tm[0])+', '+hm(total(o.tm[0]))+'입니다. 오늘은 푹 쉬세요.':'')+'</p></div>';c=cand();if(c)h+='<button class="l7-wide l7-ah" data-a="les" data-v="'+c+'">'+(half(c)?'▶ 이어서 보기':'내일 것 먼저 보기')+'<small>'+esc(nm(c))+'</small></button>'}
  else{h='<div class="l7-board"><p>'+P.n+'일 가운데 <b>'+n+'일째</b> · '+dname(o.d)+'</p><h2>오늘은 '+names(o.q)+',<br>'+hm(T)+' 보시면 됩니다</h2><div class="l7-gauge"><i style="width:'+Math.min(100,G/T*100).toFixed(1)+'%"></i></div><p>'+(G>30?hm(G)+' 보셨습니다. 이제 <b>'+hm(R)+'</b> 남았습니다.':'아래 파란 단추를 누르면 바로 시작합니다.')+'</p></div>';
   if(nt&&nt[0]==='up'){while(k<30&&left(o.un)/(D+k)>nt[2]*1.04)k++;h+='<div class="l7-card l7-nt"><p>못 보신 강의를 남은 날에 나누어 넣었습니다. 하루 '+hm(nt[2])+'에서 <b>'+hm(left(o.un)/D)+'</b>으로 늘었습니다.</p><button class="l7-wide" data-a="more" data-v="'+k+'">'+k+'일 늘려서 하루 '+hm(left(o.un)/(D+k))+'으로 하기</button></div>'}
   else if(nt)h+='<div class="l7-card l7-nt"><p>미리 보신 만큼 줄었습니다. 이제 하루 <b>'+hm(left(o.un)/D)+'</b>만 보시면 됩니다.</p></div>';
   h+=contBtn(cand(),o.todo.length===o.q.length?'오늘 강의 보기':'다음 강의 보기')}
  h+='<h3 class="l7-hh">'+(o.k==='done'?'오늘 보신 강의':'오늘 볼 강의')+'</h3>'+rows(o.q);
  if(n===1&&o.k==='day'&&!Object.keys(P.dn).length&&!o.q.some(half))h+='<button class="l7-lk l7-dk" data-a="tmr">오늘은 어려우니 내일부터 시작하기</button>';
  h+=strip(o)}
 if(o&&(o.k==='done'||o.k==='fin')){var rq=rvPick('',5);if(rq.length)h+='<button class="l7-cont" data-a="rvgo">▶ 지난 강의 떠올리기<small>'+rq.length+'문제 · '+Math.max(1,Math.round(rq.length*23/60))+'분쯤</small></button>'}
 if(o&&o.k!=='late'&&o.k!=='fin')h+='<button class="l7-wide" data-a="chg">며칠 볼지 바꾸기</button>';
 if(o)h+='<button class="l7-wide" data-a="all" aria-expanded="'+all+'">쪽집게 '+ids('j').length+'강 모두 '+(all?'접기 ▴':'펼치기 ▾')+'</button>';else h+='<h3 class="l7-hh">쪽집게 강의 '+ids('j').length+'강</h3>';
 if(!o||all)h+=(o?'<div class="l7-gap"></div>':'')+rows(ids('j'));
 if(IDX.s&&IDX.s.L.length)h+='<h3 class="l7-hh">공부가 막막할 때</h3>'+rows(ids('s'));
 return h}
function home(stay){stop();rv=null;clearInterval(cd);if(CO==='s')CO='j';view='home';L=null;redo=null;if(!stay)ask=null;var C=IDX[CO],h='<div class="l7-top"><button class="l7-tb" data-a="back">◀ 닫기</button><div class="l7-where">강의</div><button class="l7-tb" data-a="fs" aria-label="'+FN[S.fs]+'">가+</button></div><div class="l7-stage"><div class="l7-in">',ks=Object.keys(IDX).filter(function(k){return k!=='s'&&IDX[k].L.length}),c;
 if(ks.length>1)h+='<div class="l7-tabs">'+ks.map(function(k){return '<button class="l7-tab'+(k===CO?' l7-on':'')+'" data-a="co" data-v="'+k+'">'+esc(IDX[k].t)+'<small>'+esc(IDX[k].s)+'</small></button>'}).join('')+'</div>';
 if(CO==='j')h+=jHtml();else{c=cand();h+='<div class="l7-lead">'+C.i+'</div>'+(c?contBtn(c,S.last[CO]?'다음 강의 보기':'첫 강의부터 보기'):'');var g='';h+='<div class="l7-list">'+C.L.map(function(x){var G=x.sub||'',H=G&&G!==g?'<h3 class="l7-grp">'+esc(G)+'</h3>':'';g=G||g;return H+row(x,G)}).join('')+'</div>'}
 root.innerHTML=h+'</div></div>';root.classList.remove('l7-play');$('.l7-stage').scrollTop=scrollHome;c=cand();if(c)warm(c)}
function warm(id){if(id&&!cache[id])get(id+'.json').then(function(d){cache[id]=d}).catch(function(){})}
/* ── 지난 강의 떠올리기 ── 새 강의를 시작할 때 전에 본 강의의 짧은 문제를 다시 묻는다. S.p[강의].v[카드]=[맞힌 횟수, 다음에 물을 날, 틀렸으면 1, 마지막으로 물은 날] */
var RW=[1,3,7,15];
function rvPick(x,n){var d=today(),D=[],T=[],la='',lt=0,o=[],k={};if(!IDX.j)return o;IDX.j.L.forEach(function(L){var p=S.p[L.id];if(p&&p.d>lt&&L.id!==x){lt=p.d;la=L.id}});
 IDX.j.L.forEach(function(L){var p=S.p[L.id];if(L.id===x||!L.r||!p||!p.d)return;L.r.forEach(function(c){var v=(p.v||{})[c]||[0,dayOf(p.d)+1,0,0];if(v[3]===d)return;var e={id:L.id,c:c,s:v[0],due:v[1],w:v[2]||0,z:(num(L.id)*37+c*11+d*7)%23};if(e.due<=d)D.push(e);else if(dayOf(p.d)===d&&L.id!==la)T.push(e)})});
 var by=function(a,b){return b.w-a.w||a.due-b.due||a.z-b.z},add=function(A,m,l){A.sort(by).forEach(function(e){if(o.length<m&&(k[e.id]||0)<l&&o.indexOf(e)<0){o.push(e);k[e.id]=(k[e.id]||0)+1}})};
 add(D,n,1);add(D,n,2);add(T,Math.min(n,o.length+1),1);return o}
function rvN(){var d=today(),f=IDX.j.L.some(function(L){var p=S.p[L.id];return p&&p.d&&dayOf(p.d)===d||p&&p.v&&Object.keys(p.v).some(function(c){return p.v[c][3]===d})});return f?2:3}
function rvStart(id,o,q){var t=id;rv={to:id,o:o,q:q,k:0,ok:0,n:0};view='wait';root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="home">'+(one?'◀ 닫기':'◀ 목록')+'</button><div class="l7-where">불러오는 중</div></div>';prime();
 var R=rv;Promise.all(q.map(function(e){return cache[e.id]||get(e.id+'.json').then(function(d){cache[e.id]=d})})).then(function(){if(rv===R)rvShow()}).catch(function(){if(rv!==R)return;rv=null;if(t)lesson(t,{rv:1,quiet:o&&o.quiet});else home()})}
function rvShow(){var e=rv.q[rv.k];stop();L=cache[e.id];LC='j';ans={};ci=e.c;redo=[e.c];syn=null;held=false;peek=false;view='les';shell();render();media();from(L.cards[ci].s)}
function rvNext(){var e=rv.q[rv.k],a=ans[e.c],p=S.p[e.id],d=today(),v,s;stop();
 if(p){p.v=p.v||{};s=e.s;if(a===undefined)v=[s,e.due,e.w,d];else{if(a===-1)v=[s,Math.max(e.due,d+RW[Math.min(s,3)]),e.w,d];else if(a===right(L.cards[e.c])){rv.ok++;v=e.due>d?[s,e.due,0,d]:[s+1,s+1>3?99999:d+RW[s+1],0,d]}else v=[0,d+1,1,d];if(a!==-1)rv.n++}p.v[e.c]=v;p.u=Date.now();save()}
 if(++rv.k<rv.q.length)return rvShow();rvEnd()}
function rvEnd(){var r=rv,m=r.n?'지난 강의 '+r.n+'문제 가운데 '+r.ok+'문제를 기억하셨습니다.'+(r.ok<r.n?' 놓친 것은 내일 다시 여쭤보겠습니다.':''):'';rv=null;redo=null;if(r.to)lesson(r.to,{rv:1,quiet:r.o&&r.o.quiet});else home();if(m)msg(m,6500)}
function rvMix(a,b){if(!a||!b)return a||b||null;var o=Object.assign({},a),c;for(c in b){var x=o[c],y=b[c];if(!x||y[3]>x[3]||y[3]===x[3]&&(y[2]>x[2]||y[2]===x[2]&&y[0]>x[0]))o[c]=y}return o}
/* 다 본 강의의 문제를 내일부터 물을 차례에 넣는다. 강의에서 틀린 것이 먼저다 */
function rvIn(id){var x=item(id),p=S.p[id],d=today();if(!x||!x.r||!p)return;p.v=p.v||{};x.r.forEach(function(c){var a=ans[c],w=a!==undefined&&a!==-1&&a!==right(L.cards[c]);if(w)p.v[c]=[0,d+1,1,d];else if(!p.v[c])p.v[c]=[0,d+1,0,0]})}
/* ── 한 강 ── */
function lesson(id,o){o=o||{};if(!o.rv){rv=null;if(course(id)==='j'&&!one&&!o.top&&o.c===undefined&&!half(id)&&num(id)<38){var Q=rvPick(id,rvN());if(Q.length)return rvStart(id,o,Q)}}peek=o.c!==undefined;clearInterval(cd);if(view==='home')scrollHome=$('.l7-stage').scrollTop;stop();var h=o.top?0:half(id),g=function(d){var p=S.p[id]||{},t=0;L=d;LC=course(id);cache[id]=d;redo=null;syn=null;held=false;ans={};ci=0;if(h){ci=Math.min(p.c||0,d.cards.length-1);t=p.t||0;ans=JSON.parse(JSON.stringify(p.a||{}))}
  if(peek)ci=Math.min(o.c,d.cards.length-1);view='les';if(!peek){S.last[LC]=id;if(LC!=='s')S.co=LC;S.ti=[id,(LC==='f'?'100점 강의 ':'')+nm(id)];save()}shell();render(false,t);media();if(h)tip('보시던 곳부터 이어집니다.','처음부터 보기','top');if(!o.quiet)from(line(t))};
 if(cache[id])return g(cache[id]);prime();root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="home">'+(one?'◀ 닫기':'◀ 목록')+'</button><div class="l7-where">불러오는 중</div></div>';view='wait';
 get(id+'.json').then(function(d){if(view==='wait')g(d)}).catch(function(){if(view!=='wait')return;home();msg('강의를 불러오지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.')})}
/* 보던 문장의 처음 */
function line(t){var c=L.cards[ci],dn=ans[ci]!==undefined,b=dn&&c.r!==undefined?c.r:c.s,m=b;if(c.p!==undefined&&!dn||!(t>b&&t<c.e))return b;els.forEach(function(e){var s=+e.dataset.s;if(s>=b&&s<=t-.3&&s>m)m=s});return m}
/* 보던 자리 적어 두기 */
function keep(t){if(peek||redo||view!=='les'||!L)return;var p=S.p[L.id]=S.p[L.id]||{};p.c=ci;p.t=Math.round(t*10)/10;p.r=0;p.a=ans;p.u=Date.now();svT=p.u;save('pos')}
function here(){if(peek||redo||view!=='les'||!L||!au||au._id!==L.id||syn!==null||seekTo>=0)return;var c=L.cards[ci],t=au.currentTime;if(t>=c.s-.2&&t<=c.e+.4)keep(t)}
function shell(){root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="home">'+(one?'◀ 닫기':'◀ 목록')+'</button><div class="l7-where"></div><button class="l7-tb" data-a="rt">'+RN[S.rt]+'</button><button class="l7-tb" data-a="fs" aria-label="'+FN[S.fs]+'">가+</button></div><div class="l7-prog"><i></i></div><div class="l7-stage"><div class="l7-in" aria-live="off"></div></div><div class="l7-bar"><button class="l7-b" data-a="prev">◀ 이전</button><button class="l7-b l7-main" data-a="play"></button><button class="l7-b" data-a="next"></button></div>'}
function A2(a){return a?' data-s="'+a[0]+'" data-e="'+a[1]+'"':''}
var RING='<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M58 6C28 4 7 22 8 49c1 26 21 42 45 41 26-1 41-20 40-43C92 22 72 6 42 10"/></svg>',SLASH='<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M84 8 18 88"/></svg>',OO='<svg viewBox="0 0 100 100" aria-label="맞음"><path d="M50 12a38 38 0 1 0 .1 0"/></svg>',XX='<svg viewBox="0 0 100 100" aria-label="틀림"><path d="M18 18l64 64M82 18 18 82"/></svg>';
function pics(g){return g?'<div class="l7-pics">'+g.map(function(x){return '<figure'+(x[2]?' class="l7-bad"':'')+'><img src="'+base()+'img/'+x[0]+'" alt="'+esc(String(x[1]).replace(/<[^>]+>/g,''))+'">'+(x[1]?'<figcaption>'+(x[2]?'✕ ':'')+x[1]+'</figcaption>':'')+'</figure>'}).join('')+'</div>':''}
/* 100점 강의에는 쪽집게에서 이미 들은 카드(z)가 섞여 있다. 새것만 골라 들을 수 있게 한다. */
function skip(){var z=L.cards.filter(function(c){return c.z}),m=z.reduce(function(a,c){return a+c.e-c.s},0);return z.length?'<div class="l7-tabs l7-how"><button class="l7-tab'+(S.sk?'':' l7-on')+'" data-a="sk" data-v="0">모두 듣기<small>'+mins(L.d)+' · 복습까지 합니다</small></button><button class="l7-tab'+(S.sk?' l7-on':'')+'" data-a="sk" data-v="1">새것만 듣기<small>'+mins(L.d-m)+' · 쪽집게에서 배운 '+z.length+'장은 건너뜁니다</small></button></div>':''}
function html(c,i){return (c.z?'<span class="l7-tag l7-z">쪽집게에서 배운 것을 다시 봅니다</span>':'')+html0(c,i)}
function html0(c,i){var k=c.k,T=c.t?'<h2 class="l7-ln"'+A2(c.t[1])+'>'+c.t[0]+'</h2>':'',Y=c.y?'<div class="l7-why l7-ln"'+A2(c.y[1])+'><span>'+(c.y[2]?'꼭 기억하세요':'왜 그럴까요?')+'</span>'+c.y[0]+'</div>':'',P=pics(c.g);
 if(k==='표지')return '<div class="l7-board"><h2><span class="l7-no">'+esc(IDX[LC].t)+(no(L.id)?' '+no(L.id):'')+'</span>'+esc(L.t)+'</h2>'+P+c.l.map(function(x){return '<p class="l7-ln"'+A2(x[1])+'>'+x[0]+'</p>'}).join('')+'</div><div class="l7-tabs l7-how"><button class="l7-tab'+(S.ra?'':' l7-on')+'" data-a="how" data-v="0">풀면서 보기<small>문제에서 기다립니다</small></button><button class="l7-tab'+(S.ra?' l7-on':'')+'" data-a="how" data-v="1">듣기만 하기<small>답까지 저절로 나옵니다</small></button></div>'+skip();
 if(k==='끝')return '<div class="l7-board">'+T+P+c.l.map(function(x,j){return '<div class="l7-w l7-ln"'+A2(x[1])+'>'+x[0]+'</div>'}).join('')+'</div>';
 if(k==='말')return '<div class="l7-board">'+T+P+c.l.map(function(x){return '<div class="l7-w l7-ln"'+A2(x[2])+'><strong>'+x[0]+'</strong>'+x[1]+'</div>'}).join('')+(c.y?'<div class="l7-w l7-ln"'+A2(c.y[1])+'>'+c.y[0]+'</div>':'')+'</div>';
 if(k==='외')return '<div class="l7-note">'+T+P+c.l.map(function(x){return '<p class="l7-ln"'+A2(x[1])+'>'+x[0]+'</p>'}).join('')+Y+'</div>';
 if(k==='차')return '<div class="l7-note">'+T+P+c.l.map(function(x,j){return '<div class="l7-st l7-ln"'+A2(x[1])+'><i>'+(j+1)+'</i><span>'+x[0]+'</span></div>'}).join('')+Y+'</div>';
 if(k==='짝')return '<div class="l7-note">'+T+P+c.l.map(function(x){return '<div class="l7-pair l7-ln"'+A2(x[2])+'><strong>'+x[0]+'</strong><span>'+x[1]+'</span></div>'}).join('')+Y+'</div>';
 if(k==='틀'||k==='맞')return '<div class="l7-note">'+T+P+c.l.map(function(x){return '<div class="l7-mk l7-ln"'+A2(x[2])+'>'+(k==='틀'?XX:OO)+'<span><strong>'+x[0]+'</strong><small>'+x[1]+'</small></span></div>'}).join('')+Y+'</div>';
 var a=ans[i],dn=a!==undefined,op='',h='';
 if(k==='골'){op=c.l.map(function(x,j){return opt(j,x[0],x[1],a,dn,x[2])}).join('');h='<div class="l7-paper"><span class="l7-tag">'+(rv?no(L.id)+' ‘'+esc(L.t)+'’에서 배운 것':'골라 보세요')+'</span><p class="l7-q l7-ln"'+A2(c.t[1])+'>'+c.t[0]+'</p>'+P+'<div class="l7-ops'+(dn?' l7-done':'')+'">'+op+'</div>'+(dn?'<div class="l7-re">'+verdict(a,c.l.findIndex(function(x){return x[1]}),c.a)+'<p class="l7-ln"'+A2(c.y[1])+'>'+c.y[0]+'</p></div>':'')+'</div>';return h}
 var q=c.q.split('\n'),fig=!!c.gs;
 op=c.c.map(function(x,j){return opt(j,fig?'<img src="'+base()+'img/'+c.gs[j]+'" alt="그림 '+(j+1)+'">':esc(x[0]),j+1===c.n,a,dn,x[1],fig)}).join('');
 return '<div class="l7-paper"><span class="l7-tag">시험 문제'+(c.past?' · 기출에 '+c.past+'번 나온 내용':'')+'</span><p class="l7-q l7-ln"'+A2(c.qa)+'>'+q.map(function(x,j){return j&&/^•/.test(x)?'<em>'+esc(x)+'</em>':(j?'<br>':'')+esc(x)}).join('')+'</p>'+P+'<div class="l7-ops'+(fig?' l7-fig':'')+(dn?' l7-done':'')+'">'+op+'</div>'+(dn?'<div class="l7-re">'+verdict(a,c.n-1,c.a)+'<p class="l7-ln"'+A2(c.y[1])+'>'+c.y[0]+'</p><details><summary>보기를 하나씩 풀이해 드립니다 ▾</summary><ol>'+c.w.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol></details><span class="l7-tag">교재 '+esc(c.pg)+'</span></div>':'')+'</div>'}
function opt(j,x,ok,a,dn,t,fig){var c='l7-op l7-ln'+(dn?(ok?' l7-ok':' l7-no1'):'');return '<button class="'+c+'" data-a="pick" data-v="'+j+'"'+A2(t)+(dn?' aria-disabled="true"':'')+'><i>'+'①②③④⑤'[j]+(dn&&ok?RING:dn&&a===j?SLASH:'')+'</i><span>'+x+'</span></button>'}
function verdict(a,n,t){return '<p class="l7-big l7-ln"'+A2(t)+'>'+(a===-1?'정답은 '+'①②③④⑤'[n]+'번입니다.':a===n?'맞았습니다. 정답은 '+'①②③④⑤'[n]+'번입니다.':'괜찮습니다. 정답은 '+'①②③④⑤'[n]+'번입니다.')+'</p>'}
function right(c){return c.k==='골'?c.l.findIndex(function(x){return x[1]}):c.n-1}
function seq(){return redo||L.cards.map(function(_,i){return i}).filter(function(i){return !S.sk||!L.cards[i].z||i===ci})}
function render(stay,t){var c=L.cards[ci],q=seq(),pos=q.indexOf(ci);$('.l7-in').innerHTML=(rv?'<div class="l7-rvh"><strong>지난 강의 떠올리기</strong><span>'+(rv.to?'새 강의 전에 '+rv.q.length+'문제만 떠올려 봅니다.':'배운 것을 다시 떠올려 봅니다.')+'</span></div>':'')+html(c,ci)+(rv?'<button class="l7-lk l7-dk" data-a="rvskip">'+(rv.to?'건너뛰고 '+num(rv.to)+'강 보기':'그만하기')+'</button>':'')+(c.p===undefined&&ci?'<button class="l7-lk l7-dk" data-a="rep">이 쪽 처음부터 다시 듣기</button>':'');if(!stay)$('.l7-stage').scrollTop=0;
 var D=$('.l7-re details');if(D)D.addEventListener('toggle',function(){if(D.open&&play&&!held)ACT.play()});els=[].slice.call(root.querySelectorAll('.l7-ln[data-s]'));nowI=-1;$('.l7-prog i').style.width=(rv?(rv.k+1)/rv.q.length*100:(pos+1)/q.length*100)+'%';$('.l7-where').textContent=rv?'떠올리기 '+(rv.k+1)+'/'+rv.q.length:(no(L.id)||'공부법')+' '+(pos+1)+'/'+q.length;btn();keep(t>c.s&&t<c.e?t:stay&&au&&au._id===L.id&&au.currentTime>c.s&&au.currentTime<c.e?au.currentTime:c.s)}
function btn(){var c=L.cards[ci],q=c.p!==undefined&&ans[ci]===undefined,m=$('.l7-main'),n=$('[data-a=next]'),q2=seq();m.innerHTML=held?'문제 다시 듣기':play?(buf?'소리를 받는 중입니다':'❚❚ 멈춤'):ci===0&&!redo&&!(au&&au._id===L.id&&au.currentTime>2)?'▶ 강의 시작':'▶ 이어서 보기';n.innerHTML=q?'건너뛰기':!rv&&q2.indexOf(ci)===q2.length-1?'끝내기':'다음 ▶';n.classList.toggle('l7-go',!q&&!play&&ans[ci]!==undefined);$('[data-a=prev]').disabled=q2.indexOf(ci)<=0;root.classList.toggle('l7-play',play&&!held&&!buf)}
/* ── 소리 ── */
function A(){if(!au){au=new Audio();au.preload='auto';au.setAttribute('playsinline','');au.addEventListener('timeupdate',function(){if(!au.paused&&au.readyState>2&&seekTo<0)busy(false);tick()});au.addEventListener('waiting',function(){if(play&&!held)busy(true)});au.addEventListener('ended',function(){if(play&&view==='les')fin()});au.addEventListener('error',function(){if(au._id&&L&&au._id===L.id)lost()});
 /* 전화가 오거나 이어폰 단추를 누르면 소리가 밖에서 멈춘다: 단추와 자리를 맞춘다 */
 au.addEventListener('pause',function(){if(play&&!held&&!au.ended&&mine()){here();play=false;awake(false);btn();mark(1e9,true)}});
 au.addEventListener('play',function(){if(!play&&mine()){play=true;held=false;awake(true);btn();loop()}});
 au.addEventListener('playing',function(){au._ok=1;busy(false)})}return au}
/* 소리를 받는 중(0.7초가 넘으면 알린다) */
var buf=false,bufT=0;function busy(on){clearTimeout(bufT);if(!on){if(buf){buf=false;if(view==='les')btn()}return}bufT=setTimeout(function(){if(play&&!held&&view==='les'&&syn===null&&!buf){buf=true;btn()}},700)}
/* 인터넷이 약해서 소리를 못 받았다: 다음에 누르면 새로 받는다. 기계 목소리는 고르실 때만 */
function lost(){var w=play;au._id='';clearTimeout(bufT);buf=false;if(!w||view!=='les')return;play=false;held=false;awake(false);btn();mark(1e9,true);tip(navigator.onLine===false?'인터넷이 끊겨서 소리를 받지 못했습니다.':'인터넷이 약해서 소리를 받지 못했습니다.','다시 받기','again1',window.speechSynthesis?['기계 목소리로 듣기','tts']:null,60000)}
function mine(){return view==='les'&&L&&au._id===L.id&&syn===null&&seekTo<0}
/* 아이폰은 누른 바로 그때 소리를 한 번 내 두어야 나중에 저절로 틀 수 있다: 소리 없는 0.05초 */
function prime(){var a=A();if(a._ok)return;try{var v=new DataView(new ArrayBuffer(444)),w=function(o,x){for(var i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,436,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,400,true);for(var i=44;i<444;i++)v.setUint8(i,128);
 a._id='';a.src=URL.createObjectURL(new Blob([v.buffer],{type:'audio/wav'}));var q=a.play();if(q&&q.catch)q.catch(function(){})}catch(e){}}
function from(t){if(syn!==null||!L.v){talk();return}var a=A(),o=$('.l7-tip [data-a=again1]');if(o)o.parentNode.remove();play=true;held=false;busy(true);if(a._id!==L.id){a._id=L.id;a.src=(window.L27_AUDIO||base()+'a/')+L.id+'.mp3?v='+L.v;a.load()}a.defaultPlaybackRate=a.playbackRate=S.rt;seekTo=t;
 var set=function(){if(seekTo<0)return;var t0=seekTo;seekTo=-1;try{if(Math.abs(a.currentTime-t0)>.2)a.currentTime=t0}catch(e){}};if(a.readyState>0)set();else a.addEventListener('loadedmetadata',set,{once:true});
 var p=a.play();if(p&&p.catch)p.catch(function(e){if(!e||e.name==='AbortError')return;if(!L||a._id!==L.id||view!=='les')return;if(e.name==='NotAllowedError'){play=false;awake(false);btn();mark(1e9,true);return}lost()});awake(true);loop();btn()}
function stop(){if(play)here();clearTimeout(bufT);buf=false;play=false;held=false;if(au&&!au.paused)au.pause();if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}awake(false);cancelAnimationFrame(raf)}
function loop(){cancelAnimationFrame(raf);var f=function(){if(!play||held)return;tick();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function tick(){if(!L||!play||held||view!=='les'||syn!==null||!au||au.seeking||seekTo>=0||au._id!==L.id)return;var t=au.currentTime,c=L.cards[ci],q=seq(),pos=q.indexOf(ci),nx=pos<q.length-1?L.cards[q[pos+1]]:null;
 if(c.p!==undefined&&ans[ci]===undefined){if(!S.ra&&t>=c.p-.03){held=true;au.pause();keep(c.s);mark(1e9,true);btn();return}if(S.ra&&t>=c.r-.05){ans[ci]=-1;render(true)}}
 if(t>=c.e+.28){if(redo||(nx?q[pos+1]!==ci+1:ci<L.cards.length-1)){if(nx){ci=q[pos+1];render();from(nx.s)}else fin();return}if(nx&&t>=nx.s-.04){ci=q[pos+1];while(ci<L.cards.length-1&&t>=L.cards[ci+1].s&&!(S.sk&&L.cards[ci+1].z))ci++;render()}}
 if(Date.now()-svT>2000)here();mark(t)}
function mark(t,all){var n=-1;for(var i=0;i<els.length;i++){if(t>=+els[i].dataset.s-.08)n=i;else break}if(n===nowI&&!all)return;nowI=n;for(i=0;i<els.length;i++){els[i].classList.toggle('l7-was',i<n||all);els[i].classList.toggle('l7-now',i===n&&!all)}
 var e=els[n];if(e&&!all){var st=$('.l7-stage'),r=e.getBoundingClientRect(),s=st.getBoundingClientRect();if(r.bottom>s.bottom-14||r.top<s.top+6)st.scrollTo({top:st.scrollTop+r.top-s.top-Math.max(20,(s.height-r.height)/2.6),behavior:'smooth'})}}
/* 소리 파일이 없거나 안 열리면 휴대전화의 읽어 주기로 */
function talk(){if(!window.speechSynthesis){play=false;btn();msg('이 휴대전화에서는 소리가 나지 않습니다. 화면을 읽으며 넘겨 주세요.');return}syn=0;play=true;held=false;btn();step(0)}
function step(i){if(!play||view!=='les')return;var c=L.cards[ci],id=ci,q=c.p!==undefined&&ans[ci]===undefined;if(i>=els.length){if(q&&!S.ra){held=true;mark(1e9,true);btn();return}if(q){ans[ci]=-1;render(true);var k=els.findIndex(function(e){return +e.dataset.s>=c.r-.01});setTimeout(function(){if(ci===id)step(Math.max(0,k))},300);return}var s=seq(),p=s.indexOf(ci);if(p<s.length-1){ci=s[p+1];render();step(0)}else fin();return}
 mark(+els[i].dataset.s+.01);var u=new SpeechSynthesisUtterance((els[i].textContent||'').replace(/[▾①②③④⑤]/g,' ').trim());u.lang='ko-KR';u.rate=S.rt;u.onend=function(){if(ci===id&&play&&!held)step(i+1)};u.onerror=function(){};try{speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function awake(on){try{if(on&&navigator.wakeLock&&!wl)navigator.wakeLock.request('screen').then(function(w){wl=w;w.addEventListener('release',function(){wl=null})}).catch(function(){});if(!on&&wl){wl.release();wl=null}}catch(e){}}
function media(){try{if(!('mediaSession' in navigator))return;navigator.mediaSession.metadata=new MediaMetadata({title:(no(L.id)?no(L.id)+' ':'')+L.t,artist:IDX[LC].t});navigator.mediaSession.setActionHandler('play',function(){if(view==='les'&&!play)ACT.play()});navigator.mediaSession.setActionHandler('pause',function(){if(play)ACT.play()});navigator.mediaSession.setActionHandler('nexttrack',function(){if(view==='les')ACT.next()});navigator.mediaSession.setActionHandler('previoustrack',function(){if(view==='les')ACT.prev()})}catch(e){}}
function beep(ok){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var x=beep.c||(beep.c=new C()),t=x.currentTime;(ok?[[660,0],[880,.14]]:[[330,0]]).forEach(function(n){var o=x.createOscillator(),g=x.createGain();o.type='sine';o.frequency.value=n[0];g.gain.setValueAtTime(.0001,t+n[1]);g.gain.exponentialRampToValueAtTime(.16,t+n[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+n[1]+.26);o.connect(g).connect(x.destination);o.start(t+n[1]);o.stop(t+n[1]+.3)})}catch(e){}}
function fin(){if(rv)return rvNext();stop();view='end';var n=0,ok=0,w=[],h='',t='',b='',nx=null,auto=false,o,l,i,id=L.id;Object.keys(ans).forEach(function(k){if(ans[k]===-1)return;n++;if(ans[k]===right(L.cards[k]))ok++;else w.push(+k)});w.sort(function(a,b){return a-b});
 if(!redo&&!peek){var p=touch(id);delete p.x;p.d=Date.now();p.r=1;p.c=0;p.t=0;delete p.a;if(n){p.ok=ok;p.n=n}rvIn(id);mark1(id,true);save()}
 o=LC==='j'&&!one?st():null;
 if(o&&o.k==='day'){l=o.todo;i=o.P.L.indexOf(id);nx=l.filter(function(x){return o.P.L.indexOf(x)>i})[0]||l[0];auto=true;t='<p>오늘 볼 '+o.q.length+'강 가운데 <b>'+(o.q.length-l.length)+'강</b>을 보셨습니다.<br>이제 <b>'+hm(left(o.q))+'</b> 남았습니다.</p>'}
 else if(o&&o.k==='done'){nx=o.rest[0];t='<p><b>오늘 볼 강의를 다 보셨습니다.</b><br>'+(o.tm.length?'내일은 '+names(o.tm[0])+', '+hm(total(o.tm[0]))+'입니다. 오늘은 푹 쉬세요.':'')+'</p>'}
 else if(o&&o.k==='fin')t='<p><b>쪽집게 '+o.P.L.length+'강을 모두 보셨습니다.</b><br>정말 애쓰셨습니다.</p>';
 else if(LC!=='s'){l=ids(LC);nx=l[l.indexOf(id)+1]||null;auto=true}
 var big=o&&(o.k==='done'||o.k==='fin'),go=function(m,s){return nx?'<button class="l7-wide'+(m?' l7-main':'')+'" data-a="les" data-v="'+nx+'">'+s+' ▶<small>'+esc(nm(nx))+' · '+mins(dur(nx))+'</small></button>':''};
 auto=auto&&nx&&S.ra&&!redo;
 h='<div class="l7-stamp">'+(big?'참<br>잘했어요':'봤어요')+'</div><h2>'+(no(id)?no(id)+' ':'')+'‘'+esc(L.t)+'’\u2060'+(/[가-힣]$/.test(L.t)&&(L.t.charCodeAt(L.t.length-1)-44032)%28?'을':'를')+' 다 보셨습니다</h2>'+t+(n?'<p>문제 '+n+'개 가운데 '+ok+'개를 맞히셨습니다.</p>':'');
 if(auto)h+='<p class="l7-cd" role="status"></p>';
 b=big?'<button class="l7-wide l7-main" data-a="home">'+(o.k==='fin'?'첫 화면으로':'오늘은 여기까지')+'</button>'+go(false,'내일 것 먼저 보기'):go(true,'다음 강의 보기');
 h+=b+(w.length?'<button class="l7-wide" data-a="redo">틀린 문제 '+w.length+'개 다시 풀기</button>':'')+(big?'':'<button class="l7-wide'+(nx?'':' l7-main')+'" data-a="home">'+(nx?'그만 보기':'목록으로')+'</button>')+'<button class="l7-lk l7-dk" data-a="top0" data-v="'+id+'">이 강의 처음부터 다시 보기</button>';
 root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="home">'+(one?'◀ 닫기':'◀ 목록')+'</button><div class="l7-where">'+(no(id)||'강의')+' 끝</div><button class="l7-tb" data-a="fs">가+</button></div><div class="l7-stage"><div class="l7-in l7-end">'+h+'</div></div>';fin.w=w;scrollHome=0;if(nx)warm(nx);
 clearInterval(cd);if(auto){var z=6,f=function(){var e=$('.l7-cd');if(view!=='end'||!e)return clearInterval(cd);if(z<=0){clearInterval(cd);lesson(nx);return}e.innerHTML='<b>'+z+'초</b> 뒤에 다음 강의가 나옵니다. <button class="l7-lk l7-dk" data-a="noauto">넘어가지 않기</button>';z--};f();cd=setInterval(f,1000)}}
function tip(t,b,a,z,ms){msg(t,ms||9000);var o=$('.l7-msg');o.classList.add('l7-tip');if(z)o.classList.add('l7-tip2');o.innerHTML='<span>'+esc(t)+'</span><button data-a="'+a+'">'+esc(b)+'</button>'+(z?'<button data-a="'+z[1]+'">'+esc(z[0])+'</button>':'')}
function msg(t,ms){var o=$('.l7-msg');if(o)o.remove();var d=document.createElement('div');d.className='l7-msg';d.setAttribute('role','status');d.textContent=t;root.appendChild(d);setTimeout(function(){d.remove()},ms||4200)}
function go(i){var c=L.cards[i],on=play;held=false;if(syn!==null&&window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}ci=i;render();if(on){if(syn!==null)talk();else from(ans[i]!==undefined&&c.r!==undefined?c.r:c.s)}}
function redraw(top){if(top)scrollHome=0;else if(view==='home')scrollHome=$('.l7-stage').scrollTop;home(true)}
var ACT={rvskip:function(){var r=rv;stop();rv=null;redo=null;if(r&&r.to)lesson(r.to,{rv:1});else home()},rvgo:function(){var q=rvPick('',5);if(q.length)rvStart('',{},q);else redraw()},exam:function(){window.L27_exam()},how:function(v){S.ra=+v;render(true);save()},sk:function(v){S.sk=+v;save();render(true)},back:function(){API.back()},home:function(){if(one)API.close();else home()},co:function(v){CO=v;S.co=v;save();scrollHome=0;home()},
 days:function(v){setDays(+v);redraw(true);msg(v+'일로 정했습니다.')},cus:function(v){ask=ask||{};ask.cus=true;ask.n=+v;redraw()},pm:function(v){ask.n=Math.max(1,Math.min(ask.max,ask.n+(+v)));redraw()},
 chg:function(){ask={on:true};redraw(true)},keep:function(){ask=null;redraw(true)},again:function(){ask={on:true,re:true};redraw(true)},
 more:function(v){var o=st(),P=S.pl;if(o){P.u=Date.now();P.n+=+v;P.nt=null;P.av=left(o.un)/(P.s+P.n-o.d);quota(o.d);save();redraw(true);msg(v+'일 늘렸습니다.')}},tmr:function(){S.pl.u=Date.now();S.pl.s=today()+1;S.pl.q={};S.pl.nt=null;save();redraw(true)},now:function(){S.pl.u=Date.now();S.pl.s=today();S.pl.q={};save();redraw(true)},
 all:function(){all=!all;redraw()},dayi:function(v){sel=sel===+v?null:+v;redraw()},
 ck:function(v){var P=S.pl,p=touch(v),on=!saw(v);if(!on){if(P)delete P.dn[v];delete p.d;p.x=Date.now()}else{delete p.x;p.d=Date.now();p.r=1;p.c=0;p.t=0;delete p.a;mark1(v)}save();redraw();msg(on?'‘봤어요’로 표시했습니다. 다시 누르면 지워집니다.':'표시를 지웠습니다.')},
 les:function(v){lesson(v)},top0:function(v){lesson(v,{top:true})},top:function(){var o=$('.l7-msg');if(o)o.remove();ans={};held=false;ci=0;render();from(L.cards[0].s)},rep:function(){held=false;from(L.cards[ci].s)},again1:function(){var o=$('.l7-msg');if(o)o.remove();ACT.play()},tts:function(){var o=$('.l7-msg');if(o)o.remove();prime();talk()},noauto:function(){clearInterval(cd);var e=$('.l7-cd');if(e)e.remove()},
 fs:function(){S.fs=(S.fs+1)%3;save();size();msg(['글자를 보통 크기로 했습니다.','글자를 크게 했습니다.','글자를 아주 크게 했습니다.'][S.fs])},
 rt:function(v,b){S.rt=RT[(RT.indexOf(S.rt)+1)%RT.length];save();b.textContent=RN[S.rt];if(au)au.defaultPlaybackRate=au.playbackRate=S.rt},
 play:function(){var c=L.cards[ci];if(held){held=false;from(c.s);return}if(play){here();play=false;if(au)au.pause();if(window.speechSynthesis&&syn!==null)speechSynthesis.cancel();awake(false);btn();mark(1e9,true);return}
  if(syn!==null)return talk();var t=au&&au._id===L.id?au.currentTime:!peek&&(S.p[L.id]||{}).c===ci?S.p[L.id].t:-1;var b=ans[ci]!==undefined&&c.r!==undefined?c.r:c.s;from(t>=b&&t<c.e?t:b)},
 next:function(){var q=seq(),p=q.indexOf(ci);if(p<q.length-1)go(q[p+1]);else fin()},prev:function(){var q=seq(),p=q.indexOf(ci);if(p>0)go(q[p-1])},
 pick:function(v){if(ans[ci]!==undefined)return;var c=L.cards[ci],n=+v,on=play;ans[ci]=n;held=false;beep(n===right(c));render(true,c.r);var r=$('.l7-re');if(r){var st=$('.l7-stage'),a=r.getBoundingClientRect(),s=st.getBoundingClientRect();if(a.bottom>s.bottom)st.scrollTo({top:st.scrollTop+Math.min(a.top-s.top-s.height*.35,a.bottom-s.bottom+16),behavior:'smooth'})}
  if(on){if(syn!==null){var k=els.findIndex(function(e){return +e.dataset.s>=c.r-.01});play=true;speechSynthesis.cancel();btn();step(Math.max(0,k))}else setTimeout(function(){if(view==='les'&&L.cards[ci]===c)from(c.r)},420)}},
 redo:function(){redo=fin.w.slice();redo.forEach(function(i){delete ans[i]});view='les';ci=redo[0];shell();render()}};
document.addEventListener('keydown',function(e){if(!root||root.classList.contains('l7-off')||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(k==='Escape'){e.preventDefault();e.stopPropagation();API.back();return}if(view!=='les')return;if(k===' '&&!(e.target&&e.target.closest&&e.target.closest('button,summary'))){e.preventDefault();ACT.play()}else if(k==='ArrowRight')ACT.next();else if(k==='ArrowLeft')ACT.prev();else if(/^[1-5]$/.test(k)){var b=root.querySelectorAll('.l7-op')[+k-1];if(b&&ans[ci]===undefined)ACT.pick(+k-1)}},true);
document.addEventListener('visibilitychange',function(){if(document.hidden)here();else if(play){awake(true);tick();loop()}else if(view==='home'&&API.isOpen())redraw()});
window.addEventListener('pagehide',here);
window.addEventListener('online',function(){if(play&&buf&&view==='les'&&syn===null&&au){au._id='';from(line((S.p[L.id]||{}).t||0))}});   /* 인터넷이 돌아오면 받다 만 소리를 새로 받는다 */
window.addEventListener('resize',function(){if(root)size()});
var API=window.L27={open:function(co,then){one=false;mk();size();root.classList.remove('l7-off');ask=null;sel=null;all=false;scrollHome=0;CO=co||S.co||CO;var f=function(){if(!IDX[CO]||!IDX[CO].L.length)CO='j';if(then)then();else home()};if(IDX)return f();view='wait';root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="back">◀ 닫기</button><div class="l7-where">불러오는 중</div></div>';
  return get('index.json').then(function(d){IDX=d;if(view==='wait'&&API.isOpen())f()}).catch(function(){root.innerHTML='<div class="l7-top"><button class="l7-tb" data-a="back">◀ 닫기</button><div class="l7-where">강의</div></div><div class="l7-stage"><div class="l7-in l7-lead">강의를 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주세요.</div></div>'})},
 isOpen:function(){return !!root&&!root.classList.contains('l7-off')},
 /* 앱 첫 화면의 단추에서: 보던 강의를 바로 이어서 */
 resume:function(){prime();return API.open(S.co||'j',function(){var la=S.last[CO],c=la&&item(la)&&!saw(la)&&half(la)?la:cand();if(c&&half(c))lesson(c);else home()})},
 /* 앱 첫 화면에 한 줄로 보여 줄 것 */
 sum:function(){var o=st(),la=S.last[S.co||'j'],h=la&&!saw(la)?half(la):0,r=null;if(o)r=o.k==='day'?{t:'쪽집게 '+o.P.n+'일 가운데 '+(o.d-o.P.s+1)+'일째',s:'오늘 '+hm(left(o.q))+' 남았습니다'}:o.k==='done'?{t:'쪽집게 '+o.P.n+'일 가운데 '+(o.d-o.P.s+1)+'일째',s:'오늘 볼 강의를 다 보셨습니다'}:o.k==='late'?{t:'쪽집게 '+o.un.length+'강 남았습니다',s:'며칠 더 볼지 정해 주세요'}:o.k==='wait'?{t:'쪽집게 '+o.P.n+'일 계획',s:dname(o.P.s)+'부터 시작합니다'}:{t:'쪽집게 강의를 모두 보셨습니다',s:''};if(h){r=r||{t:'',s:''};r.id=la;r.at=mmss(h);r.ti=S.ti&&S.ti[0]===la?S.ti[1]:no(la)}if(r&&o)r.k=o.k;return r},
 /* 다른 화면에서 강의 하나만 열기: 닫으면 보던 화면으로 돌아간다 */
 at:function(id,c){prime();var p=API.open(course(id),function(){one=true;lesson(id,c===undefined?{}:{c:c,top:true})});one=true;return p},
 info:function(id){var p=S.p[id]||{};return {d:p.d||0,t:half(id)}},
 back:function(){if(!API.isOpen())return false;if(one){API.close();return true}if(view==='les'||view==='end'||view==='wait'&&IDX){home();return true}if(view==='home'&&ask&&ask.on){ask=null;redraw(true);return true}API.close();return true},
 close:function(){one=false;rv=null;stop();clearInterval(cd);if(root)root.classList.add('l7-off');view='';if(typeof window.L27_onclose==='function')window.L27_onclose()},
 /* 사람마다 따로: 로그인한 분의 이름표를 주면 그분 것만 꺼낸다 */
 user:function(id){var k='cbt_l27'+(id?'@'+id:'');if(k===KEY)return;if(API.isOpen()){stop();root.classList.add('l7-off');view=''}KEY=k;fill();rv=null;ask=null;sel=null;all=false;L=null},
 /* 서버에 적어 둘 것 / 다른 휴대전화에서 본 것 합치기: 강의마다 나중에 본 쪽을 따른다 */
 data:function(){return {p:S.p,pl:S.pl||null,last:S.last,co:S.co||'',u:S.u||0}},
 merge:function(R){if(!R||!R.p)return false;var ch=false,k,a,b,n,d,x,g,me=view==='les'&&L?L.id:'',X=S.pl,Y=R.pl;
  for(k in R.p){a=S.p[k]||null;b=R.p[k];if(!b)continue;n=Object.assign({},a&&(k===me||(a.u||0)>=(b.u||0))?a:b);   /* 보던 자리는 나중 것 */
   d=Math.max(a&&a.d||0,b.d||0);x=Math.max(a&&a.x||0,b.x||0);if(x)n.x=x;else delete n.x;if(d>x)n.d=d;else delete n.d;   /* 다 본 표시는 어느 쪽 것이든 남고, 그 뒤에 지웠을 때만 지운다 */
   g=rvMix(a&&a.v,b.v);if(g)n.v=g;
   if(!n.n){g=a&&a.n?a:b;if(g.n){n.n=g.n;n.ok=g.ok}}if(!a||JSON.stringify(a)!==JSON.stringify(n)){S.p[k]=n;ch=true}}
  if(Y&&Y.L&&(!X||((Y.t0||0)===(X.t0||0)?(Y.u||0)>(X.u||0):(Y.t0||0)>(X.t0||0)))){S.pl=Y;ch=true}
  if((R.u||0)>(S.u||0)){S.u=R.u;S.last=Object.assign({},S.last,R.last||{});if(R.co)S.co=R.co;ch=true}
  if(tidy())ch=true;if(ch){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(API.isOpen()&&view==='home')redraw()}return ch},
 /* 다 본 강의 수(첫 화면·관리자): k는 'J' 또는 'F' */
 cnt:function(k){var P=S.pl,n=0,i;for(i in S.p)if(i.charAt(0)===k&&seen(S.p[i],P&&P.L&&P.L.indexOf(i)>=0?P:null))n++;return n},
 radio:function(v){S.ra=v?1:0;save()},_s:function(){return{view:view,ci:ci,play:play,held:held,ans:ans,t:au?au.currentTime:0,S:S,redo:redo,syn:syn,id:L&&L.id,rv:rv}},_st:st,_split:split,_idx:function(){return IDX}};
})();
