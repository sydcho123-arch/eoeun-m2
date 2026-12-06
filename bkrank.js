/* ===== 2026-12-06 선생님: 랭킹 QR에 내 기록 백업도 함께 — 아이디가 초기화되면 선생님이 보관한 QR로 「내 기록 코드(EE1Z)」를 만들어 되살림
   QR 글자 = encodeURIComponent(R2 랭킹) [Byte] + " EB쪽/전체/표시/길이 " + base45(deflate-raw(백업)) [Alphanumeric]
   백업 = JSON{c:반,t:시각,s:ST(별 기록 log·하루 기록 d·강화 기록 enhLog 뺌),z:[[퀴즈id,최고,문항수,마지막,푼 횟수,PERFECT수(최대6),UNB]]} + "\n" + 검증값
   12-06 선생님: 1장 방식 — 상자·도감은 '열었음/만났음'만, 출석은 최근 45일+총 일수, 퀴즈는 등급·UNB·PERFECT 수만. 오류정정 L로 크게 1장(넘치면 그때만 2장) ===== */
(function(){
var X=window.__CHX;if(!X)return;
var LABEL=(typeof CLASS_LABEL!=='undefined'?CLASS_LABEL:'');
var SALT='eoeun-bk-2026';
var B45='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function b45(u){var o='';for(var i=0;i<u.length;i+=2){if(i+1<u.length){var x=u[i]*256+u[i+1];o+=B45[x%45]+B45[Math.floor(x/45)%45]+B45[Math.floor(x/2025)]}else{var y=u[i];o+=B45[y%45]+B45[Math.floor(y/45)]}}return o}
function hsh(s){var h=5381;for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)}
function js(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function isP(s,n){return n===25?s>=24:s>=n}
function qsum(S){var ids={},out=[],Q=S.q||{},U=S.u||{};
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),m=/^qz[lhu]?:(.+)$/.exec(k||'');if(m)ids[m[1]]=1}}catch(e){}
 Object.keys(Q).concat(Object.keys(U)).forEach(function(k){ids[k]=1});
 Object.keys(ids).forEach(function(id){var r=js('qz:'+id)||{},H=js('qzh:'+id)||{},L=js('qzl:'+id)||[];if(!L.length&&H.h)L=H.h;
  var n=r.n||0,best=r.best||0,pf=0,pp=0;L.forEach(function(e){if(!e)return;if(!n&&e.n)n=e.n;if(e.s>best)best=e.s;if(e.n>0&&e.s>=e.n)pf++;if(isP(e.s,e.n))pp++});
  if(!pf&&n>0&&best>=n)pf=1;
  var u=0;try{u=(localStorage.getItem('qzu:'+id)||pp>=5)?1:0}catch(e){}
  var a=[id,Q[id]||0,(U[id]?2:0)+u,Math.min(6,pf),n===20?0:n];while(a.length>1&&!a[a.length-1])a.pop();out.push(a)});
 return out}
function rnd(o){if(Array.isArray(o)){for(var i=0;i<o.length;i++)o[i]=rnd(o[i]);return o}if(o&&typeof o==='object'){for(var k in o)o[k]=rnd(o[k]);return o}if(typeof o==='number'&&o%1!==0&&Math.abs(o)<1e9)return Math.round(o*100)/100;return o}
function pack(){var s=JSON.parse(JSON.stringify(X.st()));delete s.log;delete s.d;try{if(s.vg)delete s.vg.enhLog;var v=s.vg;['chest','dex'].forEach(function(k){if(v[k])for(var x in v[k])if(v[k][x])v[k][x]=1});if(v.save)v.save.forEach(function(o){if(o&&o.t)o.t=1})}catch(e){}
 try{var ak=Object.keys(s.att||{}).filter(function(k){return s.att[k]}).sort(function(a,b){var p=a.split('-'),q=b.split('-');return new Date(+q[0],+q[1]-1,+q[2])-new Date(+p[0],+p[1]-1,+p[2])});var na={};ak.slice(0,45).forEach(function(k){na[k]=1});s.att=na;s.attN=ak.length}catch(e){}
 var z=qsum(s);delete s.q;delete s.u;rnd(s);var j=JSON.stringify({c:LABEL,t:Date.now(),s:s,z:z});return j+'\n'+hsh(j+SALT)}
function zip(str){var st=new CompressionStream('deflate-raw'),w=st.writable.getWriter();w.write(new TextEncoder().encode(str));w.close();return new Response(st.readable).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function mk(txt,i,parts,tag){var q=qrcode(0,'L');if(i===0&&txt)q.addData(txt,'Byte');var d=parts[i];q.addData(' EB'+(i+1)+'/'+parts.length+'/'+tag+'/'+d.length+' '+d,'Alphanumeric');q.make();return q}
function draw(box,txt,i,parts,tag){var q=mk(txt,i,parts,tag);box.innerHTML=q.createSvgTag({cellSize:6,margin:3,scalable:true})}
function plain(box,txt){var q=qrcode(0,'M');q.addData(txt);q.make();box.innerHTML=q.createSvgTag({cellSize:6,margin:3,scalable:true})}
window.__rkBkPack=pack;window.__rkBkB45=b45;window.__rkBkZip=zip;
window.__rkBkQR=function(p,box,txt){
 if(typeof CompressionStream==='undefined'||typeof TextEncoder==='undefined'){plain(box,txt);return}
 var str;try{str=pack()}catch(e){plain(box,txt);return}
 zip(str).then(function(u){var t=b45(u),parts=[],tag=(Date.now()%46656).toString(36).toUpperCase();
  var N=1,sz;for(;N<9;N++){parts=[];sz=Math.ceil(t.length/N);for(var i=0;i<N;i++)parts.push(t.slice(i*sz,(i+1)*sz));try{mk(txt,0,parts,tag);if(N>1)mk(txt,1,parts,tag);break}catch(_){}}
  try{box.style.width=box.style.height='min(92vw,440px)';box.style.maxWidth=box.style.maxHeight='92vw';box.style.padding='4px'}catch(_){}
  var cur=0;draw(box,txt,0,parts,tag);
  var info=document.createElement('div');info.className='rkbk';
  if(N>1){info.innerHTML='<div class="rkbkn"><button type="button" data-d="-1">◀</button><b>QR <i>1</i> / '+N+'</b><button type="button" data-d="1">▶</button></div><div class="rkbkt">💾 내 기록 백업이 들어 있어서 QR이 <b>'+N+'장</b>이에요.<br>▶ 를 눌러 넘기면서 <b>모두</b> 캡처해 주세요! (카톡은 <b>「원본」</b>으로)</div>';
   info.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-d]');if(!b)return;e.preventDefault();cur=(cur+(+b.getAttribute('data-d'))+N)%N;try{draw(box,txt,cur,parts,tag)}catch(_){}info.querySelector('i').textContent=cur+1;try{CH.sfx('pop')}catch(_){}})}
  else info.innerHTML='<div class="rkbkt">💾 내 기록 백업도 이 QR에 함께 들어 있어요.<br>📸 화면을 캡처해서 카톡으로 보낼 때는 꼭 <b>「원본」</b>으로 보내 주세요!</div>';
  try{box.parentNode.insertBefore(info,box.nextSibling)}catch(e){}
 }).catch(function(){try{plain(box,txt)}catch(e){box.textContent='QR을 만들지 못했어요.'}})};
try{var css=document.createElement('style');css.textContent='.rkbk{margin:2px 0 4px;text-align:center}.rkbkn{display:flex;align-items:center;justify-content:center;gap:12px;margin:2px 0}.rkbkn button{width:44px;height:34px;border-radius:10px;border:2px solid #a9784a;background:#fff7d6;box-shadow:0 2px 0 #7d5632;font-size:16px;color:#8a5a00;cursor:pointer}.rkbkn b{font-size:16px;color:#8a5a00}.rkbkt{font-size:12.5px;color:#8a5a00;line-height:1.45}';document.head.appendChild(css)}catch(e){}
})();
