/* 새 교재(2026년 개정판, 740쪽) 보기
   T27.open(158) 또는 T27.open('158:351,335,861,376') : 그 쪽을 연다. 뒤의 네 수는 답이 적힌 줄의 자리(천분율)라 노랗게 칠한다
   T27.home() : 차례 · 낱말 찾기. 휴대전화에서는 처음부터 글이 읽히게 글이 놓인 너비에 맞춰 키운다 */
(function(){
'use strict';
var B=window.T27_BASE||'./',V=window.T27_V||'0',IMG=window.T27_IMG||'./tb/',MAX=740,AR=853.227/668.976;
var root,st,pg,img,hl,S={view:'',p:1,box:null,f:1,z0:1,home:false},D=null,IDX=null,wD=null,wI=null,oc=0,q='',n1=30;
function $(s){return root.querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function load(){return wD||(wD=fetch(B+'tb.json?v='+V).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){D=j;return j}).catch(function(e){wD=null;throw e}))}
function loadI(){return wI||(wI=fetch(B+'idx.txt?v='+V).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){IDX=t.split('\n').map(function(l){var i=l.indexOf('\t');return [l.slice(0,i).toLowerCase(),l.slice(i+1)]});return IDX}).catch(function(e){wI=null;throw e}))}
/* 그 쪽이 들어 있는 장과 소제목 */
function sec(p){var c=null,t='';if(!D)return null;D.toc.forEach(function(x){if(x.p<=p){c=x;t=x.t;x.s.forEach(function(s){if(s.p<=p){t=s.t;s.i.forEach(function(i){if(i[1]<=p)t=i[0]})}})}});return c&&{c:c.c,ct:c.t,t:t}}
function make(){
 if(root)return;
 root=document.createElement('div');root.id='t27';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','새 교재 보기');
 root.innerHTML='<div class="t2-top"><button type="button" data-t="back">◀ 뒤로</button><b class="t2-ti"></b><button type="button" data-t="home">차례·찾기</button></div>'+
  '<div class="t2-st" tabindex="0"><div class="t2-pg"><img alt="" draggable="false"><i class="t2-hl" hidden></i></div></div><p class="t2-ld t2-ld0" hidden></p>'+
  '<div class="t2-home" hidden></div>'+
  '<div class="t2-ft"><button type="button" data-t="prev">◀ 앞 쪽</button><button type="button" class="t2-z" data-t="z-" aria-label="작게">가−</button><button type="button" class="t2-z" data-t="z+" aria-label="크게">가＋</button><button type="button" data-t="next">다음 쪽 ▶</button></div>';
 document.body.appendChild(root);st=$('.t2-st');pg=$('.t2-pg');img=$('img');hl=$('.t2-hl');
 root.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(b&&!b.disabled)act(b.dataset.t,b)});
 root.addEventListener('submit',function(e){e.preventDefault();var i=e.target.querySelector('input'),v=i.value.trim();i.blur();if(e.target.dataset.f==='p'){v=/^\d+$/.test(v)?+v:0;if(v>=1&&v<=MAX)go(v);else{var o=e.target.nextElementSibling;if(!o||o.className!=='t2-hi t2-no'){o=document.createElement('p');o.className='t2-hi t2-no';o.setAttribute('role','status');e.target.after(o)}o.textContent='1부터 '+MAX+'까지의 숫자를 넣어 주세요.'}}else find(v)});
 document.addEventListener('keydown',function(e){if(!isOpen()||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;var k=e.key,d=0;
  if(k==='Escape')back();else if(S.view==='page'&&(k==='ArrowRight'||k==='PageDown'))turn(1);else if(S.view==='page'&&(k==='ArrowLeft'||k==='PageUp'))turn(-1);else if(k==='+'||k==='=')zoom(1.2);else if(k==='-')zoom(1/1.2);else d=1;
  if(!d){e.preventDefault();e.stopPropagation()}},true);
 img.addEventListener('load',function(){pg.classList.add('in');$('.t2-ld0').hidden=true});
 img.addEventListener('error',function(){if(!img.getAttribute('src'))return;var l=$('.t2-ld0');l.hidden=false;l.className='t2-ld t2-ld0 bad';l.innerHTML='교재를 불러오지 못했습니다.<br>인터넷이 되는지 보고 다시 눌러 주세요.<button type="button" data-t="again">다시 불러오기</button>'});
 var w0=0;window.addEventListener('resize',function(){if(!isOpen()||S.view!=='page'||st.clientWidth===w0)return;w0=st.clientWidth;fit(true)});
 touch();
}
function isOpen(){return !!root&&!root.hidden}
/* 한 쪽 보기 */
function area(){var c=D&&D.col[S.p-1]||[100,900],a=c[0]/1000,b=c[1]/1000,x=S.box;if(x&&x.length>5){a=x[4]/1000;b=x[5]/1000;if(b-a<.42){var m=(a+b)/2;a=m-.21;b=m+.21}}else if(x){a=Math.min(a,x[0]/1000-.01);b=Math.max(b,x[2]/1000+.01)}a=Math.max(0,a);return [a,Math.min(1,b)]}
function fit(first){   // first: 자리를 새로 잡는다
 var W=st.clientWidth,H=st.clientHeight,a=area();if(!W)return;
 S.z0=W>=900?Math.min(W*.97,1000):Math.min(clamp(.985/(a[1]-a[0]),1,2.6)*W,Math.max(W,1150));var w=Math.round(clamp(S.z0*S.f,W*.6,W*6));S.w=w;pg.style.width=w+'px';pg.style.height=Math.round(w*AR)+'px';
 if(first){st.scrollLeft=(a[0]+a[1])/2*w-W/2;st.scrollTop=S.box?S.box[1]/1000*w*AR-H*.28:0}
}
function zoom(k,x,y,keep){var W=st.clientWidth,H=st.clientHeight;if(x===undefined){x=W/2;y=H/2}var ox=Math.max(0,(W-S.w)/2),cx=(st.scrollLeft+x-ox)/S.w,cy=(st.scrollTop+y)/S.w;S.f=clamp(S.f*k,W*.6/S.z0,W*6/S.z0);fit();ox=Math.max(0,(W-S.w)/2);st.scrollLeft=cx*S.w-x+ox;st.scrollTop=cy*S.w-y;if(!keep)put('cbt_tb27_f',S.f.toFixed(3))}
function title(){var x=sec(S.p);$('.t2-ti').innerHTML='새 교재 '+S.p+'쪽'+(x?'<small>'+x.c+'장 '+esc(x.t)+'</small>':'')}
function page(){
 S.view='page';root.classList.remove('hm');$('.t2-home').hidden=true;st.hidden=false;$('.t2-ft').hidden=false;$('[data-t="home"]').hidden=false;
 title();var l=$('.t2-ld0');pg.classList.remove('in');l.hidden=false;l.className='t2-ld t2-ld0';l.innerHTML='<i></i>';
 var u=IMG+'p'+('00'+S.p).slice(-3)+'.webp';img.alt='새 교재 '+S.p+'쪽';img.src=u;
 hl.hidden=!S.box;if(S.box){hl.style.left=S.box[0]/10+'%';hl.style.top=S.box[1]/10+'%';hl.style.width=(S.box[2]-S.box[0])/10+'%';hl.style.height=(S.box[3]-S.box[1])/10+'%'}
 $('[data-t="prev"]').disabled=S.p<=1;$('[data-t="next"]').disabled=S.p>=MAX;put('cbt_tb27_p',S.p);fit(true);
 if(!D)load().then(function(){if(S.view==='page'){title();fit(true)}}).catch(function(){});
 [1,-1].forEach(function(d){var p=S.p+d;if(p>=1&&p<=MAX){var i=new Image();i.src=IMG+'p'+('00'+p).slice(-3)+'.webp'}});
}
function go(p,box){S.p=clamp(p,1,MAX);S.box=box||null;page();try{st.focus({preventScroll:true})}catch(e){}}
function turn(d){if(S.p+d>=1&&S.p+d<=MAX)go(S.p+d)}
/* 차례 · 찾기 */
var CHIP=['욕창','식중독','경관영양','기저귀','지팡이','심폐소생술','장기요양등급','치매'];
function home(){
 S.view='home';root.classList.add('hm');st.hidden=true;$('.t2-ld0').hidden=true;$('.t2-ft').hidden=true;$('[data-t="home"]').hidden=true;var h=$('.t2-home');h.hidden=false;$('.t2-ti').textContent='새 교재 보기';
 if(!D){h.innerHTML='<p class="t2-ld"><i></i></p>';load().then(function(){if(S.view==='home')home()}).catch(function(){h.innerHTML='<p class="t2-ld bad">차례를 불러오지 못했습니다.<br>인터넷이 되는지 보고 다시 눌러 주세요.<button type="button" data-t="home2">다시 불러오기</button></p>'});return}
 var last=+get('cbt_tb27_p',0);
 h.innerHTML='<div class="t2-in"><form data-f="q"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="찾을 말 (예: 욕창)" aria-label="찾을 말" value="'+esc(q)+'"><button type="submit">찾기</button></form><div class="t2-rs">'+(q?'':chips())+'</div>'+
  '<form data-f="p"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="쪽 번호 (1~740)" aria-label="쪽 번호"><button type="submit">가기</button></form>'+
  (last>1?'<button type="button" class="t2-go" data-t="p'+last+'">▶ 보던 쪽 이어서 보기<small>'+last+'쪽 · '+esc(sec(last)?sec(last).t:'')+'</small></button>':'')+
  '<h3>차례</h3>'+D.toc.map(function(c){return '<div class="t2-c"><button type="button" data-t="c'+c.c+'" aria-expanded="'+(oc===c.c)+'"><b>'+c.c+'장</b><span>'+esc(c.t)+'</span><em>'+c.p+'쪽</em></button>'+(oc===c.c?'<div>'+c.s.map(function(s){return '<button type="button" class="s" data-t="p'+s.p+'"><span>'+esc(s.t)+'</span><em>'+s.p+'쪽</em></button>'+s.i.map(function(i){return '<button type="button" data-t="p'+i[1]+'"><span>'+esc(i[0])+'</span><em>'+i[1]+'쪽</em></button>'}).join('')}).join('')+'</div>':'')+'</div>'}).join('')+
  '<p class="t2-src">보건복지부 「요양보호사 양성 표준교재」 2026년 개정판입니다. 2027년 1월 시험부터 이 책에서 나옵니다. 책 전체를 받으시려면 <a href="https://www.mohw.go.kr/board.es?act=view&amp;bid=0019&amp;list_no=1491333&amp;mid=a10411010100" target="_blank" rel="noopener">보건복지부 누리집</a>에서 받으실 수 있습니다.</p></div>';
 if(q)draw();
}
function chips(){return '<p class="t2-hi">자주 찾는 말</p><div class="t2-ch">'+CHIP.map(function(c){return '<button type="button" data-t="q'+c+'">'+c+'</button>'}).join('')+'</div>'}
function find(v){q=v;n1=30;var i=$('.t2-home form[data-f="q"] input');if(i)i.value=v;if(!v){$('.t2-rs').innerHTML=chips();return}if(/^\d{1,3}$/.test(v)&&+v>=1&&+v<=MAX)return go(+v);draw()}
var JO=/(으로부터|에게서|으로는|에서는|에게는|까지는|이라고|이라는|라고|라는|으로|에서|에게|까지|부터|보다|처럼|이나|이란|이며|에는|에도|하였다|한다면|한다|된다|하는|하여|하지|하게|하고|하면|하며|하도록|하거나|하기|되는|되어|되지|되면|되고|되며|된|될|이다|입니다|합니다|을|를|은|는|이|가|의|에|와|과|도|만|로|한|할|함|됨)$/;
function toks(v){return v.toLowerCase().split(/[^가-힣a-z0-9℃%]+/).filter(Boolean)}
/* 그 말이 나오는 쪽: 두세 낱말로 된 말은 따로 세어 둔 것(D.x)에서, 나머지는 낱말 색인에서 */
function hits(w){
 var m={},X=D&&D.x&&D.x[w];if(X){X.split(' ').forEach(function(x){var a=x.split('x'),n=+(a[1]||1);m[a[0]]={n:n,s:n+4}});return m}
 IDX.forEach(function(l){if(l[0].indexOf(w)<0)return;l[1].split(' ').forEach(function(x){var a=x.split('x');var h=x.slice(-1)==='h',n=+(a[1]||'1').replace('h','')||1,p=parseInt(a[0],10),e=l[0]===w,o=m[p]||(m[p]={n:0,s:0});o.n+=n;o.s+=n*(e?1:.35)+(h?(e?6:2):0)})});return m}
function both(a,b){var o={};for(var p in a)if(b[p])o[p]={n:Math.min(a[p].n,b[p].n),s:Math.min(a[p].s,b[p].s)};return o}
function empty(o){for(var k in o)return false;return true}
/* 낱말 하나를 토씨를 떼거나, 붙여 쓴 것을 나누거나(식사돕기), 뒤를 줄여서 찾는다 → [찾은 낱말, 쪽] */
function near(w){
 var m=hits(w),b,i;if(!empty(m))return [w,m];if(/^\d+$/.test(w))return null;b=w.length>2?w.replace(JO,''):w;if(b!==w&&b.length>1&&!empty(m=hits(b)))return [b,m];
 for(i=2;i<=w.length-2;i++)if(!empty(m=both(hits(w.slice(0,i)),hits(w.slice(i)))))return [w.slice(0,i)+' '+w.slice(i),m];
 for(i=w.length-1;i>1;i--)if(!/^\d+$/.test(w.slice(0,i))&&!empty(m=hits(w.slice(0,i))))return [w.slice(0,i),m];return null}
/* 결과 목록. L.x: 꼭 같은 말이 아니라 비슷한 낱말로 찾았을 때 그 낱말들 */
function search(v){
 var w=toks(v),k=w.join(''),big=w.filter(function(x){return x.length>1}),m=k?hits(k):{},x=null,a,i,y;if(!k)return [];
 if(w.length>1&&big.length){a=big.map(hits).reduce(both);for(i in a)if(!m[i])m[i]=a[i];else m[i].s+=a[i].s}
 if(D)D.toc.forEach(function(c){c.s.forEach(function(s){[[s.t,s.p]].concat(s.i).forEach(function(z){if(k.length>1&&toks(z[0]).join('').indexOf(k)>=0){y=m[z[1]]||(m[z[1]]={n:1,s:0});y.s+=8}})})});
 if(empty(m)){a=(big.length?big:w).map(near).filter(Boolean);if(a.length){m=a.map(function(z){return z[1]}).reduce(both);if(empty(m)){m={};a.forEach(function(z){for(i in z[1]){y=m[i]||(m[i]={n:0,s:0});y.n+=z[1][i].n;y.s+=z[1][i].s}})}x=a.map(function(z){return z[0]})}}
 a=Object.keys(m).map(function(p){var s=sec(+p);return {p:+p,n:m[p].s+(s&&toks(s.t).join('').indexOf(k)>=0?6:0),k:m[p].n,s:s}}).sort(function(a,b){return b.n-a.n||a.p-b.p});a.x=x;return a
}
function draw(){
 var r=$('.t2-rs');if(!r)return;if(!IDX){r.innerHTML='<p class="t2-ld"><i></i></p>';loadI().then(draw).catch(function(){r.innerHTML='<p class="t2-hi">찾기에 쓸 자료를 불러오지 못했습니다. 인터넷이 되는지 보고 다시 찾아 주세요.</p>'});return}
 var L=search(q),qq='<b>‘'+esc(q)+'’</b>';
 r.innerHTML=L.length?'<p class="t2-hi">'+(L.x?qq+' 그대로는 찾지 못했습니다. <b>‘'+L.x.map(esc).join('’, ‘')+'’</b>으로 찾은 쪽입니다.':qq+(L.length>1?' '+L.length+'쪽에 나옵니다. 많이 나오는 쪽부터 보여 드립니다.':' 한 쪽에 나옵니다.'))+'</p>'+L.slice(0,n1).map(function(x){return '<button type="button" class="t2-r" data-t="p'+x.p+'"><b>'+x.p+'쪽</b><span>'+(x.s?esc(x.s.t)+'<small>'+x.s.c+'장 '+esc(x.s.ct)+'</small>':'')+'</span><em>'+x.k+'번</em></button>'}).join('')+(L.length>n1?'<button type="button" class="t2-mo" data-t="more">더 보기</button>':''):'<p class="t2-hi">'+qq+' 찾지 못했습니다. ‘욕창’처럼 짧은 말로 다시 찾아 보세요.</p>'+chips();
}
function act(t,b){
 if(t==='back')return back();if(t==='home'){S.home=true;return home()}if(t==='home2')return home();if(t==='prev')return turn(-1);if(t==='next')return turn(1);
 if(t==='z+')return zoom(1.2);if(t==='z-')return zoom(1/1.2);if(t==='again')return page();if(t==='more'){n1+=60;return draw()}
 var c=t.charAt(0),v=t.slice(1);if(c==='p')return go(+v);if(c==='q')return find(v);
 if(c==='c'){oc=oc===+v?0:+v;var y=$('.t2-home').scrollTop;home();var h=$('.t2-home');h.scrollTop=y;if(oc){var e=$('[data-t="c'+oc+'"]');if(e)h.scrollTop+=e.getBoundingClientRect().top-h.getBoundingClientRect().top-8}}
}
/* 두 손가락으로 키우기, 두 번 두드려 키우기 */
function touch(){
 var g=null,tap=0,tx=0,ty=0;function ds(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)}
 st.addEventListener('touchstart',function(e){if(e.touches.length===2){var r=st.getBoundingClientRect();g={d:ds(e.touches),f:S.f,x:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,y:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top}}},{passive:true});
 st.addEventListener('touchmove',function(e){if(!g||e.touches.length!==2)return;e.preventDefault();var f=g.f*ds(e.touches)/g.d;if(Math.abs(f/S.f-1)>.01)zoom(f/S.f,g.x,g.y,true)},{passive:false});
 st.addEventListener('touchend',function(e){if(g){if(e.touches.length<2){g=null;tap=0;put('cbt_tb27_f',S.f.toFixed(3))}return}var t=e.changedTouches[0],n=Date.now(),near=Math.hypot(t.clientX-tx,t.clientY-ty)<30;if(n-tap<320&&near){tap=0;var r=st.getBoundingClientRect();zoom(S.f>1.4?1/S.f:1.8/S.f,t.clientX-r.left,t.clientY-r.top,true)}else{tap=n;tx=t.clientX;ty=t.clientY}},{passive:true});
 st.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();var r=st.getBoundingClientRect();zoom(e.deltaY<0?1.1:1/1.1,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 // 마우스로 끌어 옮기기
 var m=null;st.addEventListener('mousedown',function(e){if(e.button)return;m={x:e.clientX,y:e.clientY,l:st.scrollLeft,t:st.scrollTop};st.classList.add('drag')});window.addEventListener('mousemove',function(e){if(m){st.scrollLeft=m.l-(e.clientX-m.x);st.scrollTop=m.t-(e.clientY-m.y)}});window.addEventListener('mouseup',function(){m=null;st.classList.remove('drag')});
}
function up(){make();if(root.hidden){root.hidden=false;S.f=clamp(+get('cbt_tb27_f',1)||1,.5,3);S.home=false}}
function open(v){
 var a=String(v||'').split(':'),p=parseInt(a[0],10);up();if(!(p>=1&&p<=MAX)){S.home=true;return home()}
 go(p,a[1]&&a[1].split(',').length>3?a[1].split(',').map(Number):null);
}
function openHome(w){up();S.home=true;if(typeof w==='string')q=w;home()}
/* 뒤로: 차례에서 연 쪽이면 차례로, 문제에서 바로 연 쪽이면 문제로 */
function back(){if(!isOpen())return false;if(S.view==='page'&&S.home){home();return true}close();return true}
function close(){if(!root)return;root.hidden=true;S.view='';S.home=false;img.removeAttribute('src');if(window.T27_onclose)T27_onclose()}
window.T27={open:open,home:openHome,back:back,close:close,isOpen:isOpen,sec:sec,load:load,search:function(v){return loadI().then(load).then(function(){return search(v)})}};
/* 문제 화면의 교재 쪽 단추 */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-tb]');if(!a)return;e.preventDefault();e.stopPropagation();open(a.dataset.tb)},true);
})();
