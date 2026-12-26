/* 쉬운 단어장·외국인 단어장. 자료 words.json(낱말·쉬운 뜻·일곱 나라 말·그림·시험에 나온 횟수), 소리 w/01~17.mp3(갈래마다 한 파일) */
(function(){'use strict';
if(window.W27)return;
var KEY='cbt_w27',root=null,D=null,W=[],view='',cat=0,deck=[],di=0,open1=false,qz=null,au=null,stopAt=0,auto=null,top0={},q0='',back0='home';
var LG=[['ko','우리말만','ko'],['tl','Filipino','fil'],['vi','Tiếng Việt','vi'],['zh','中文','zh-CN'],['en','English','en'],['ru','Русский','ru'],['mn','Монгол','mn'],['ja','日本語','ja']];
var KN={tl:'필리핀어',vi:'베트남어',zh:'중국어',en:'영어',ru:'러시아어',mn:'몽골어',ja:'일본어'};
/* 단추 이름도 그 나라 말로 함께 */
var UI={today:['오늘의 단어',"Mga salita ngayon",'Từ vựng hôm nay','今天的单词',"Today's words",'Слова на сегодня','Өнөөдрийн үгс','今日の単語'],
 learn:['외우기','Kabisaduhin','Học thuộc','背单词','Memorize','Учить','Цээжлэх','覚える'],quiz:['문제 풀기','Pagsusulit','Làm bài tập','做练习','Quiz','Проверка','Дасгал','問題を解く'],
 hear:['차례로 듣기','Pakinggan lahat','Nghe lần lượt','依次播放','Listen to all','Слушать по порядку','Дараалан сонсох','順番に聞く'],show:['뜻 보기','Ipakita ang kahulugan','Xem nghĩa','看意思','Show the meaning','Показать значение','Утгыг харах','意味を見る'],
 know:['알아요','Alam ko','Tôi biết','我会','I know it','Знаю','Мэднэ','わかる'],dont:['몰라요','Hindi ko alam','Chưa biết','我不会',"I don't know",'Не знаю','Мэдэхгүй','わからない'],
 again:['모르는 단어만 다시','Ulitin ang hindi alam','Ôn từ chưa biết','复习不会的单词','Review unknown words','Повторить незнакомые','Мэдэхгүй үгээ давтах','わからない単語だけ'],
 find:['단어 찾기','Maghanap ng salita','Tìm từ','查单词','Find a word','Найти слово','Үг хайх','単語を探す'],exam:['시험에서는','Sa pagsusulit','Trong bài thi','考试中','In the exam','На экзамене','Шалгалтад','試験では'],
 next:['다음','Susunod','Tiếp theo','下一个','Next','Дальше','Дараах','次へ'],pick:['뜻이 맞는 단어를 고르세요','Piliin ang tamang salita','Chọn từ đúng nghĩa','选择意思相符的单词','Choose the word that matches','Выберите подходящее слово','Утгад тохирох үгийг сонго','意味に合う単語を選んでください'],
 pick2:['이 말의 뜻을 고르세요','Piliin ang tamang kahulugan','Chọn nghĩa đúng','选择正确的意思','Choose the correct meaning','Выберите правильное значение','Зөв утгыг сонго','正しい意味を選んでください'],
 lead:['시험에 나오는 말을 쉬운 말과 그림으로 풀었습니다.','Mga salitang lumalabas sa pagsusulit, may madaling paliwanag at larawan.','Các từ có trong bài thi, giải thích dễ hiểu kèm hình.','考试中出现的词语，配有简单解释和图片。','Words from the exam with easy explanations and pictures.','Слова из экзамена с простыми объяснениями и картинками.','Шалгалтад гардаг үгсийг энгийн тайлбар, зурагтай.','試験に出る言葉をやさしい説明と絵で。'],
 first:['여기부터 외우세요','Simulan dito','Bắt đầu từ đây','从这里开始','Start here','Начните отсюда','Эндээс эхэл','ここから始めましょう']};
function base(){return window.W27_BASE||'./w27/'}
function pic(g){return /^il_/.test(g)?(window.W27_IL||base()+'img/')+g+'.png':(window.W27_EX||base()+'img/')+g+'.png'}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
var S;function fill(){S=load();S.k=S.k||{};S.kt=S.kt||{};S.fs=S.fs||0;S.q=S.q||{}}fill();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var FS=[1,1.16,1.34],FN=['글자 보통','글자 크게','글자 아주 크게'];
function li(){for(var i=0;i<LG.length;i++)if(LG[i][0]===S.lg)return i;return 0}
function tr(x){var i=li();return i?x.t[i-1]:''}
function U(k){return UI[k][0]}
function U2(k){var i=li();return i?'<small lang="'+LG[i][2]+'">'+esc(UI[k][i])+'</small>':''}
function T(x,c){var i=li();return i?'<span class="w7-t'+(c?' '+c:'')+'" lang="'+LG[i][2]+'">'+esc(x.t[i-1])+'</span>':''}
function $(q){return root.querySelector(q)}
function mk(){if(root)return;root=document.createElement('div');root.id='w27';root.className='w7-off';root.setAttribute('role','dialog');root.setAttribute('aria-label','단어장');document.body.appendChild(root);
 root.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||!root.contains(b))return;var a=b.getAttribute('data-a');if(ACT[a]){e.stopPropagation();ACT[a](b.getAttribute('data-v'),b)}});
 root.addEventListener('input',function(e){if(e.target.id==='w7find'){q0=e.target.value;found()}})}
/* 어느 휴대전화에서나 같은 모양: 화면 너비를 390으로 보고 모든 크기를 같은 비율로 */
function size(){var w=window.innerWidth,h=window.innerHeight,u=w>=900?1.12:Math.min(w,h<w?h*1.25:w,540)/390;u=Math.max(.78,Math.min(1.4,u));root.style.setProperty('--u',u.toFixed(4));root.style.setProperty('--z',FS[S.fs])}
function bar(l,a,t,more){return '<div class="w7-top"><button class="w7-tb" data-a="'+a+'">'+l+'</button><div class="w7-where">'+t+'</div>'+(more||'')+'<button class="w7-tb" data-a="fs" aria-label="'+FN[S.fs]+'">가+</button></div>'}
function lgb(){var i=li();return '<button class="w7-tb w7-lgb" data-a="lang" aria-label="언어 바꾸기">'+(i?esc(LG[i][1]):'언어')+'</button>'}
function put(h,keep){stopAll();root.innerHTML=h;var s=$('.w7-stage');if(s)s.scrollTop=keep||0}
function of(c){return W.filter(function(x){return x.c===c})}
function kn(x){return S.k[x.w]}
function setk(x,v){S.k[x.w]=v;S.kt[x.w]=Math.floor(Date.now()/6e4);save();if(typeof window.W27_onsave==='function')try{window.W27_onsave()}catch(e){}}
/* ── 언어 고르기 ── */
function lang(){view='lang';put(bar('◀ '+(S.lg?'뒤로':'닫기'),S.lg?'home':'back','언어 · Language')+'<div class="w7-stage"><div class="w7-in"><h2 class="w7-h">어느 나라 말로 함께 볼까요?</h2><p class="w7-lead" lang="en">Choose your language.</p><div class="w7-lgs">'+LG.map(function(l,i){return '<button data-a="setl" data-v="'+l[0]+'"'+(S.lg===l[0]?' class="w7-on"':'')+'><strong lang="'+l[2]+'">'+esc(l[1])+'</strong><small>'+(i?KN[l[0]]:'쉬운 말로 풀어 드립니다')+'</small></button>'}).join('')+'</div></div></div>')}
/* ── 첫 화면 ── */
function order(){var i=li(),fr=i?[1]:[],late=i?[]:[1,2,4,5];return W.slice().sort(function(a,b){function g(x){return fr.indexOf(x.c)>=0?0:late.indexOf(x.c)>=0?2:1}var d=g(a)-g(b);return d||(g(a)===0?a.i-b.i:b.n-a.n||a.i-b.i)})}
function today(){var n=new Date(),d=n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate();if(!S.td||S.td.d!==d||S.td.l!==(S.lg||'ko')){var un=W.filter(function(x){return kn(x)===2}).slice(0,6),nw=order().filter(function(x){return !kn(x)}).slice(0,20-un.length);S.td={d:d,l:S.lg||'ko',w:un.concat(nw).map(function(x){return x.w}),ok:0};save()}
 return S.td.w.map(function(w){return W.filter(function(x){return x.w===w})[0]}).filter(Boolean)}
function home(keep){view='home';cat=0;q0='';var t=today(),kc=W.filter(function(x){return kn(x)===1}).length,uk=W.filter(function(x){return kn(x)===2}).length,i=li();
 var h=bar('◀ 닫기','back','단어장',lgb())+'<div class="w7-stage"><div class="w7-in"><p class="w7-lead">'+U('lead')+U2('lead')+'</p>'+
 '<button class="w7-go" data-a="day"><strong>▶ '+U('today')+' '+t.length+'개</strong>'+U2('today')+'<em>'+(S.td.ok?'오늘 것은 다 보았습니다. 한 번 더 볼까요?':'외운 단어 '+kc+'개 · 모두 '+W.length+'개')+'</em></button>'+
 (uk?'<button class="w7-wide" data-a="unk">'+U('again')+' <b>'+uk+'개</b>'+U2('again')+'</button>':'')+
 '<label class="w7-find"><span>'+U('find')+U2('find')+'</span><input id="w7find" type="search" autocomplete="off" placeholder="예) 욕창" value=""></label><div id="w7res"></div><div class="w7-list" id="w7cats">'+
 D.c.map(function(c){var l=of(c[0]),k=l.filter(function(x){return kn(x)===1}).length;return '<button class="w7-row" data-a="cat" data-v="'+c[0]+'"><span><strong>'+esc(c[1])+'</strong>'+(i&&c[0]===1?U2('first'):'')+'</span><em>'+(k===l.length?'<i>다 외움</i>':k+' / '+l.length)+'</em></button>'}).join('')+'</div></div></div>';put(h,keep)}
function item(x){var k=kn(x);return '<div class="w7-it" data-w="'+x.i+'">'+(x.g?'<img src="'+pic(x.g)+'" alt="" loading="lazy">':'')+'<div class="w7-b"><button class="w7-w" data-a="say" data-v="'+x.i+'"><strong>'+esc(x.w)+'</strong><i aria-label="듣기">'+SPK+'</i></button>'+T(x)+'<p class="w7-m">'+esc(x.m)+'</p>'+(x.e?'<p class="w7-e"><span>'+U('exam')+'</span> ‘'+hl(x)+'’</p>':'')+'</div><button class="w7-ck'+(k===1?' w7-on':'')+'" data-a="ck" data-v="'+x.i+'" aria-pressed="'+(k===1)+'">'+(k===1?'외웠어요':'외웠으면 누르기')+'</button></div>'}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h4l5 4.2V5.3L7 9.5H3z"/><path class="w7-ln" d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8M18.2 6a8.6 8.6 0 0 1 0 12"/></svg>';
function hl(x){var e=esc(x.e),p=x.w.split(/[,·]\s*/).map(function(s){return s.replace(/\(.*?\)/g,'').replace(/(하다|되다|다)$/,'').trim()}).filter(function(s){return s.length>1}).sort(function(a,b){return b.length-a.length});for(var i=0;i<p.length;i++)if(e.indexOf(p[i])>=0)return e.replace(p[i],'<b>'+p[i]+'</b>');return e}
var CH='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JU='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JO=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
/* 글자를 낱자로 풀기. f: 첫소리만 */
function jm(t,f){return t.replace(/[가-힣]/g,function(c){var n=c.charCodeAt(0)-44032;return CH[Math.floor(n/588)]+(f?'':JU[Math.floor(n%588/28)]+JO[n%28])})}
function found(){var r=$('#w7res'),c=$('#w7cats'),q=q0.trim().toLowerCase();c.hidden=!!q;if(!q){r.innerHTML='';return}var i=li(),z=function(s){return String(s).toLowerCase().replace(/[\s~]/g,'')},k=z(q),L=[],P=function(x){return x.w.split(/[,·]\s*/).map(z)};
 var rank=function(x){var w=z(x.w),p=P(x);if(p.indexOf(k)>=0)return 0;if(p.some(function(y){return y.indexOf(k)===0}))return 1;if(w.indexOf(k)>=0)return 2;if(i&&z(x.t[i-1]).indexOf(k)>=0)return z(x.t[i-1])===k?0:3;return z(x.m).indexOf(k)>=0?4:9};
 if(/^[ㄱ-ㅎ]+$/.test(k))L=W.filter(function(x){return P(x).some(function(y){return jm(y,true).indexOf(k)===0})});
 else{L=W.map(function(x){return [rank(x),x]}).filter(function(a){return a[0]<9}).sort(function(a,b){return a[0]-b[0]||a[1].i-b[1].i}).map(function(a){return a[1]});if(!L.length){k=jm(k);L=W.filter(function(x){return P(x).some(function(y){return jm(y).indexOf(k)===0})})}}
 L=L.slice(0,40);r.innerHTML=L.length?L.map(item).join(''):'<p class="w7-none">찾는 말이 없습니다. 더 짧게 넣어 보세요.</p>'}
/* ── 갈래 ── */
function topic(c,keep){view='cat';cat=c;var l=of(c),n=D.c.filter(function(x){return x[0]===c})[0][1];put(bar('◀ 단어장','home','',lgb())+'<div class="w7-stage"><div class="w7-in"><h2 class="w7-h w7-ht">'+esc(n)+' <small>'+l.length+'개</small></h2><div class="w7-acts"><button data-a="learn"><strong>'+U('learn')+'</strong>'+U2('learn')+'</button><button data-a="quiz"><strong>'+U('quiz')+'</strong>'+U2('quiz')+'</button><button data-a="hear"><strong>'+U('hear')+'</strong>'+U2('hear')+'</button></div>'+l.map(item).join('')+'</div></div>',keep)}
/* ── 외우기 카드 ── */
function study(l,from){if(!l.length)return;deck=l;di=0;open1=false;back0=from;view='st';card(true)}
function card(say){var x=deck[di];open1=open1&&view==='st';put(bar('◀ 그만','up',(di+1)+' / '+deck.length,lgb())+'<div class="w7-prog"><i style="width:'+((di+(open1?1:0))/deck.length*100)+'%"></i></div><div class="w7-stage"><div class="w7-in"><div class="w7-card">'+(x.g?'<img src="'+pic(x.g)+'" alt="">':'')+'<button class="w7-w" data-a="say" data-v="'+x.i+'"><strong>'+esc(x.w)+'</strong><i aria-label="듣기">'+SPK+'</i></button>'+(open1?T(x,'w7-tb2')+'<p class="w7-m">'+esc(x.m)+'</p>'+(x.e?'<p class="w7-e"><span>'+U('exam')+'</span> ‘'+hl(x)+'’</p>':''):'<p class="w7-hint">'+(li()?'':'무슨 뜻일까요? 먼저 소리 내어 말해 보세요.')+'</p>')+'</div></div></div><div class="w7-bar'+(open1?'':' w7-one')+'">'+(open1?'<button class="w7-no" data-a="dont"><strong>'+U('dont')+'</strong>'+U2('dont')+'</button><button class="w7-yes" data-a="know"><strong>'+U('know')+'</strong>'+U2('know')+'</button>':'<button class="w7-main" data-a="show"><strong>'+U('show')+'</strong>'+U2('show')+'</button>')+'</div>');if(say)sound(x,0)}
function mark(v){var x=deck[di];setk(x,v);open1=false;di++;if(di>=deck.length)return done();card(true)}
function done(){view='end';if(back0==='day'&&S.td){S.td.ok=1;save()}var no=deck.filter(function(x){return kn(x)===2}),n=deck.length-no.length;put(bar('◀ 단어장','home','다 보았습니다')+'<div class="w7-stage"><div class="w7-in w7-endp"><div class="w7-stamp">참<br>잘했어요</div><h2 class="w7-h">'+deck.length+'개 가운데 '+n+'개를 알고 계십니다</h2>'+(no.length?'<button class="w7-wide w7-main" data-a="redo">모르는 '+no.length+'개만 다시'+U2('again')+'</button>':'')+'<button class="w7-wide'+(no.length?'':' w7-main')+'" data-a="dq">문제로 확인하기'+U2('quiz')+'</button><button class="w7-wide" data-a="home">단어장으로</button></div></div>')}
/* ── 문제 ── */
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function mkq(l,from){var p=shuf(l).slice(0,10);if(!p.length)return;back0=from;qz={l:p.map(function(x,i){var same=shuf(W.filter(function(y){return y!==x&&y.c===x.c&&y.m!==x.m})),o=same.slice(0,3);if(o.length<3)o=o.concat(shuf(W.filter(function(y){return y.c!==x.c})).slice(0,3-o.length));return{x:x,o:shuf(o.concat([x])),r:i%2,a:-1}}),i:0};view='qz';ask()}
function ask(){var q=qz.l[qz.i],x=q.x,dn=q.a>=0,i=li(),face=q.r?'<button class="w7-w" data-a="say" data-v="'+x.i+'"><strong>'+esc(x.w)+'</strong><i aria-label="듣기">'+SPK+'</i></button>':(x.g?'<img src="'+pic(x.g)+'" alt="">':'')+'<p class="w7-m w7-mq">'+(i?T(x,'w7-tb2'):'')+esc(x.m)+'</p>';
 put(bar('◀ 그만','up',(qz.i+1)+' / '+qz.l.length)+'<div class="w7-prog"><i style="width:'+((qz.i+(dn?1:0))/qz.l.length*100)+'%"></i></div><div class="w7-stage"><div class="w7-in"><div class="w7-paper"><p class="w7-tag">'+U(q.r?'pick2':'pick')+U2(q.r?'pick2':'pick')+'</p>'+face+'<div class="w7-ops">'+q.o.map(function(y,j){var ok=y===x;return '<button class="w7-op'+(dn?(ok?' w7-ok':' w7-x'):'')+'" data-a="pick" data-v="'+j+'"'+(dn?' aria-disabled="true"':'')+'><i>'+'①②③④'[j]+(dn&&ok?RING:dn&&q.a===j?SL:'')+'</i><span>'+(q.r?(i?'<b lang="'+LG[i][2]+'">'+esc(y.t[i-1])+'</b>':'')+esc(y.m):esc(y.w))+'</span></button>'}).join('')+'</div>'+(dn?'<p class="w7-re">'+(q.o[q.a]===x?'맞았습니다.':'정답은 ‘'+esc(q.r?x.m:x.w)+'’입니다.')+'</p>':'')+'</div></div></div>'+(dn?'<div class="w7-bar w7-one"><button class="w7-main" data-a="qn"><strong>'+(qz.i<qz.l.length-1?U('next')+' ▶':'점수 보기')+'</strong>'+U2('next')+'</button></div>':''));if(q.r&&!dn)sound(x,0)}
var RING='<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M58 6C28 4 7 22 8 49c1 26 21 42 45 41 26-1 41-20 40-43C92 22 72 6 42 10"/></svg>',SL='<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M84 8 18 88"/></svg>';
function score(){var ok=qz.l.filter(function(q){return q.o[q.a]===q.x}),no=qz.l.filter(function(q){return q.o[q.a]!==q.x});view='end';deck=no.map(function(q){return q.x});put(bar('◀ 단어장','home','점수')+'<div class="w7-stage"><div class="w7-in w7-endp"><div class="w7-stamp">'+ok.length+'개<br>맞음</div><h2 class="w7-h">'+qz.l.length+'개 가운데 '+ok.length+'개를 맞혔습니다</h2>'+(no.length?'<p>틀린 단어는 ‘몰라요’에 모아 두었습니다.</p><button class="w7-wide w7-main" data-a="redo">틀린 '+no.length+'개 다시 외우기'+U2('again')+'</button>':'')+'<button class="w7-wide'+(no.length?'':' w7-main')+'" data-a="again">문제 더 풀기'+U2('quiz')+'</button><button class="w7-wide" data-a="home">단어장으로</button></div></div>')}
/* ── 소리 ── */
function A(){if(!au){au=new Audio();au.preload='auto';au.setAttribute('playsinline','');au.addEventListener('timeupdate',chk)}return au}
function chk(){if(stopAt&&au.currentTime>=stopAt){au.pause();stopAt=0;var f=au._f;au._f=null;if(f)f()}}
function sound(x,mean,f){if(mean&&x.nv){sound(x,0,function(){voice({w:x.m.replace(/[()]/g,', '),m:''},0,f)});return}var a=A(),c=x.c,u=(window.W27_AUDIO||base()+'w/')+(c<10?'0':'')+c+'.mp3?v='+D.v,s=x.a[0]-.04,e=(mean?x.a[3]:x.a[1])+.06;
 var go=function(){try{a.currentTime=Math.max(0,s)}catch(er){}stopAt=e;a._f=f||null;var p=a.play();if(p&&p.catch)p.catch(function(er){if(er&&er.name!=='AbortError'&&er.name!=='NotAllowedError')voice(x,mean,f)});tickA()};
 if(a._c!==c){a._c=c;a.src=u;a.load();a.addEventListener('loadedmetadata',go,{once:true});a.onerror=function(){a._c=0;voice(x,mean,f)}}else if(a.readyState>0)go();else a.addEventListener('loadedmetadata',go,{once:true})}
function tickA(){if(!stopAt||!au||au.paused)return;chk();requestAnimationFrame(tickA)}
function voice(x,mean,f){if(!window.speechSynthesis)return f&&f();var v=new SpeechSynthesisUtterance(x.w.replace(/~/g,'')+(mean?'. '+x.m:''));v.lang='ko-KR';v.rate=.88;v.onend=function(){f&&f()};try{speechSynthesis.cancel();speechSynthesis.speak(v)}catch(e){}}
function stopAll(){auto=null;stopAt=0;if(au){au._f=null;if(!au.paused)au.pause()}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}}
function hear(k){var l=of(cat);if(k>=l.length){auto=null;hb();return}auto=k;hb();var e=root.querySelector('.w7-it[data-w="'+l[k].i+'"]');root.querySelectorAll('.w7-it.w7-now').forEach(function(z){z.classList.remove('w7-now')});if(e){e.classList.add('w7-now');var st=$('.w7-stage'),r=e.getBoundingClientRect(),s=st.getBoundingClientRect();st.scrollTo({top:st.scrollTop+r.top-s.top-Math.max(10,(s.height-r.height)/3),behavior:'smooth'})}
 sound(l[k],1,function(){if(auto===k)setTimeout(function(){if(auto===k)hear(k+1)},650)})}
function hb(){var b=$('[data-a=hear] strong');if(b)b.textContent=auto===null?U('hear'):'❚❚ 멈춤'}
function msg(t){var o=$('.w7-msg');if(o)o.remove();var d=document.createElement('div');d.className='w7-msg';d.setAttribute('role','status');d.textContent=t;root.appendChild(d);setTimeout(function(){d.remove()},2600)}
var ACT={back:function(){API.back()},home:function(){home(top0.home)},lang:function(){back0=view;lang()},setl:function(v){S.lg=v;save();home()},
 fs:function(){S.fs=(S.fs+1)%3;save();size();msg(['글자를 보통 크기로 했습니다.','글자를 크게 했습니다.','글자를 아주 크게 했습니다.'][S.fs])},
 cat:function(v){top0.home=$('.w7-stage').scrollTop;topic(+v)},say:function(v,b){if(auto!==null){auto=null;hb()}sound(W[+v],1)},
 ck:function(v,b){var x=W[+v],k=kn(x)===1;setk(x,k?0:1);b.classList.toggle('w7-on',!k);b.setAttribute('aria-pressed',!k);b.textContent=k?'외웠으면 누르기':'외웠어요'},
 day:function(){top0.home=0;study(today(),'day')},unk:function(){study(W.filter(function(x){return kn(x)===2}).slice(0,30),'home')},
 learn:function(){var l=of(cat),n=l.filter(function(x){return kn(x)!==1});study((n.length?n:l).slice(0,20),'cat')},quiz:function(){mkq(of(cat),'cat')},hear:function(){if(auto!==null){stopAll();hb();return}hear(0)},
 show:function(){open1=true;card();sound(deck[di],1)},know:function(){mark(1)},dont:function(){mark(2)},redo:function(){study(deck.filter(function(x){return kn(x)===2}),back0)},
 dq:function(){mkq(deck,back0)},again:function(){mkq(back0==='cat'?of(cat):qz.l.map(function(q){return q.x}).concat(shuf(W).slice(0,10)),back0)},
 pick:function(v){var q=qz.l[qz.i];if(q.a>=0)return;q.a=+v;if(q.o[q.a]!==q.x)setk(q.x,2);ask();var r=$('.w7-re'),st=$('.w7-stage');if(r){var a=r.getBoundingClientRect(),s=st.getBoundingClientRect();if(a.bottom>s.bottom)st.scrollTo({top:st.scrollTop+a.bottom-s.bottom+16,behavior:'smooth'})}sound(q.x,q.r)},
 qn:function(){if(qz.i<qz.l.length-1){qz.i++;ask()}else score()},up:function(){API.back()}};
document.addEventListener('keydown',function(e){if(!root||root.classList.contains('w7-off')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();API.back();return}if(e.target&&e.target.tagName==='INPUT')return;if(view==='qz'&&/^[1-4]$/.test(e.key))ACT.pick(+e.key-1);else if(view==='qz'&&e.key==='Enter'&&qz.l[qz.i].a>=0){e.preventDefault();ACT.qn()}else if(view==='st'&&(e.key===' '||e.key==='Enter')&&!open1){e.preventDefault();ACT.show()}},true);
window.addEventListener('resize',function(){if(root)size()});
var API=window.W27={open:function(o){mk();size();root.classList.remove('w7-off');var go=function(){if(o&&o.day)return ACT.day();if(!S.lg)return lang();home()};if(D)return go();view='wait';root.innerHTML=bar('◀ 닫기','back','불러오는 중');
  return fetch(base()+'words.json'+(window.W27_V?'?v='+window.W27_V:''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){D=d;W=d.w;if(view==='wait')go()}).catch(function(){root.innerHTML=bar('◀ 닫기','back','단어장')+'<div class="w7-stage"><p class="w7-in w7-none">단어장을 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주세요.</p></div>'})},
 isOpen:function(){return !!root&&!root.classList.contains('w7-off')},
 back:function(){if(!API.isOpen())return false;if(view==='st'||view==='qz'||view==='end'){if(back0==='cat')topic(cat);else home();return true}if(view==='cat'||(view==='lang'&&S.lg)){home(top0.home);return true}API.close();return true},
 close:function(){stopAll();root.classList.add('w7-off');view='';if(typeof window.W27_onclose==='function')window.W27_onclose()},
 user:function(id){var k='cbt_w27'+(id?'@'+id:'');if(k===KEY)return;var g=S.lg;if(API.isOpen())API.close();KEY=k;fill();if(!S.lg&&g)S.lg=g},data:function(){return {k:S.k,t:S.kt}},
 merge:function(R){if(!R||!R.k)return false;var c=false,w,t=R.t||{};for(w in R.k)if(S.k[w]===undefined||(t[w]||0)>(S.kt[w]||0)){if(S.k[w]!==R.k[w])c=true;S.k[w]=R.k[w];S.kt[w]=t[w]||0}if(c)save();return c},
 stat:function(){return{k:S.k,td:S.td,lg:S.lg||''}},
 /* 길게 눌러 뜻 보기에 고른 나라 말을 함께 보여 주려고 앱을 열 때 자료를 조용히 받아 둔다 */
 load:function(){if(D||!S.lg||S.lg==='ko')return;fetch(base()+'words.json'+(window.W27_V?'?v='+window.W27_V:'')).then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&!D){D=d;W=d.w}}).catch(function(){})},_s:function(){return{view:view,cat:cat,di:di,open1:open1,qz:qz,deck:deck,S:S,auto:auto,t:au?au.currentTime:0,p:au?!au.paused:false}},tr:function(w){if(!D||!li())return null;for(var i=0;i<W.length;i++)if(W[i].w===w||W[i].w.replace(/~/g,'').trim()===w)return {t:tr(W[i]),l:LG[li()][2]};return null}};
})();
