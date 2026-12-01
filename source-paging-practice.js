(function(host,factory){
 const node=typeof module==='object'&&module.exports;
 const api=factory(node?require('./walkthrough-figures.js'):host.ComArcWalkthroughFigures);
 if(node)module.exports=api;else host.ComArcSourcePaging=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(H){
 'use strict';if(!H)return {};
 const {E,N}=H;
 const definitions=[
  {id:'physical-bits',label:'บิต Physical address',unit:'bits',memoryMB:128,pageKB:8,file:'source-paging-bits.png',width:638,height:225,crop:63,memoryMark:[351,13,54,19],pageMark:[578,13,40,19],options:[{label:'10 bits',value:10},{label:'20 bits',value:20},{label:'27 bits',value:27},{label:'32 bits',value:32}]},
  {id:'frame-count',label:'จำนวน Frames',unit:'frames',memoryMB:1024,pageKB:8,file:'source-paging-frames.png',width:644,height:225,crop:63,memoryMark:[341,12,35,19],pageMark:[551,12,39,19],options:[{label:'64 × 1024 page frames',value:65536},{label:'128 × 1024 page frames',value:131072},{label:'128 page frames',value:128},{label:'1024 page frames',value:1024}]},
  {id:'process-pages',label:'จำนวน Pages',unit:'pages',memoryMB:128,pageKB:8,file:'source-paging-pages.png',width:641,height:232,crop:67,memoryMark:[362,17,59,19],pageMark:[617,17,15,19],options:[{label:'4096 pages',value:4096},{label:'8 K pages',value:8192},{label:'1024 pages',value:1024},{label:'16 K pages',value:16384}]}
 ];
 const physicalSizes=[32,64,128,256,512,1024],processSizes=[16,32,64,128,256,512],pageSizes=[2,4,8,16,32];
 function definition(id){const d=definitions.find(q=>q.id===id);if(!d)throw new RangeError('ไม่พบโจทย์ Paging จากรูป');return d;}
 function inputs(memoryMB,pageKB){return {memoryValue:memoryMB===1024?1:memoryMB,memoryUnit:memoryMB===1024?'GB':'MB',pageKB};}
 function original(d){return {...d,random:false,...inputs(d.memoryMB,d.pageKB),inputs:inputs(d.memoryMB,d.pageKB),options:d.options.map(o=>({...o})),memoryMark:[...d.memoryMark],pageMark:[...d.pageMark]};}
 function getQuestions(){return definitions.map(original);}
 function expected(q){return q.id==='physical-bits'?Math.log2(q.memoryMB)+20:q.memoryMB*1024/q.pageKB;}
 function resolve(input){
  if(typeof input==='string')return original(definition(input));
  if(!input||typeof input!=='object')throw new TypeError('ต้องระบุโจทย์ Paging');
  const d=definition(input.id),sizes=d.id==='process-pages'?processSizes:physicalSizes;
  if(input.unit!==d.unit||!sizes.includes(input.memoryMB)||!pageSizes.includes(input.pageKB)||typeof input.random!=='boolean')throw new RangeError('ค่าของโจทย์ Paging ไม่ถูกต้อง');
  if(!input.random&&(input.memoryMB!==d.memoryMB||input.pageKB!==d.pageKB))throw new RangeError('ค่าต้นฉบับไม่ตรงรูป');
  if(!Array.isArray(input.options)||input.options.length!==4||Array.from(input.options).some(o=>!o||typeof o.label!=='string'||!Number.isSafeInteger(o.value)||o.value<=0)||new Set(input.options.map(o=>o.value)).size!==4||input.options.filter(o=>o.value===expected(input)).length!==1)throw new RangeError('ตัวเลือกของโจทย์ไม่ถูกต้อง');
  return {...original(d),memoryMB:input.memoryMB,random:input.random,...inputs(input.memoryMB,input.pageKB),inputs:inputs(input.memoryMB,input.pageKB),options:input.options.map(o=>({label:o.label,value:o.value}))};
 }
 function solveQuestion(input){const q=resolve(input),memoryBytes=q.memoryMB*2**20,pageBytes=q.pageKB*2**10;return {answer:expected(q),unit:q.unit,memoryBytes,pageBytes,memoryExponent:Math.log2(memoryBytes),offsetBits:Math.log2(pageBytes),frameBits:Math.log2(memoryBytes/pageBytes)};}
 function checkAnswer(input,raw){
  const solved=solveQuestion(input),s=String(raw??'').trim().replace(/[๐-๙]/g,d=>String(d.charCodeAt(0)-0x0e50));
  const valid=/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s));
  return {valid,correct:valid&&Number(s)===solved.answer};
 }
 function generateQuestion(input,rng=Math.random){
  const previous=resolve(input),d=definition(previous.id),sizes=d.id==='process-pages'?processSizes:physicalSizes;
  if(typeof rng!=='function')throw new TypeError('rng ต้องเป็นฟังก์ชัน');
  const draw=()=>{const n=rng();if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>=1)throw new RangeError('rng ต้องให้ค่าในช่วง 0 ถึงน้อยกว่า 1');return n;};
  let memoryMB,pageKB;
  for(let tries=0;tries<12;tries++){memoryMB=sizes[Math.floor(draw()*sizes.length)];pageKB=pageSizes[Math.floor(draw()*pageSizes.length)];if(memoryMB!==previous.memoryMB&&pageKB!==previous.pageKB)break;}
  if(memoryMB===previous.memoryMB||pageKB===previous.pageKB){memoryMB=sizes[(sizes.indexOf(previous.memoryMB)+1)%sizes.length];pageKB=pageSizes[(pageSizes.indexOf(previous.pageKB)+1)%pageSizes.length];}
  const q={...original(d),memoryMB,random:true,...inputs(memoryMB,pageKB),inputs:Object.freeze(inputs(memoryMB,pageKB))},answer=expected(q);
  const values=q.id==='physical-bits'?[answer,answer-1,answer+1,Math.log2(pageKB)+10]:[answer,answer/2,answer*2,pageKB];
  const unique=[...new Set(values.filter(n=>Number.isSafeInteger(n)&&n>0))];let extra=q.id==='physical-bits'?answer+2:answer*4;
  while(unique.length<4){if(!unique.includes(extra))unique.push(extra);extra=q.id==='physical-bits'?extra+1:extra*2;}
  for(let i=unique.length-1;i>0;i--){const j=Math.floor(draw()*(i+1));[unique[i],unique[j]]=[unique[j],unique[i]];}
  q.options=Object.freeze(unique.map(value=>Object.freeze({label:`${N(value)} ${q.unit}`,value})));
  q.memoryMark=Object.freeze(q.memoryMark);q.pageMark=Object.freeze(q.pageMark);return Object.freeze(q);
 }
 function sourceSvg(q,marks=''){return `<svg xmlns="http://www.w3.org/2000/svg" class="paging-source-figure" role="img" aria-label="รูปโจทย์ ${E(q.label)}" viewBox="0 0 ${q.width} ${q.crop}"><image href="assets/homework/${E(q.file)}" width="${q.width}" height="${q.height}"/>${marks}</svg>`;}
 function generated(q){return `<div class="source-paging-generated" data-memory-mb="${q.memoryMB}" data-page-kb="${q.pageKB}"><p><strong>โจทย์สุ่ม · ค่าของรอบนี้</strong></p><dl><div data-homework-source="current-memory"><dt>① ${q.id==='process-pages'?'ขนาด Process สูงสุด':'ขนาด RAM'}</dt><dd>${N(q.memoryValue)} ${q.memoryUnit} = ${N(q.memoryMB)} MB</dd></div><div data-homework-source="current-page"><dt>② Page size</dt><dd>${N(q.pageKB)} KB</dd></div></dl><p>${q.id==='physical-bits'?'ต้องการจำนวนบิตสำหรับ physical address':q.id==='frame-count'?'ต้องการจำนวน frame ที่ RAM แบ่งได้':'ต้องการจำนวน page สูงสุดของ Process'}</p></div>`;}
 function prompt(q){const memory=`<strong>${N(q.memoryValue)} ${q.memoryUnit}</strong>`,page=`<strong>${N(q.pageKB)} KB</strong>`;return q.id==='physical-bits'?`RAM มีขนาด ${memory} และ page size ${page} ต้องใช้ physical address กี่บิต?`:q.id==='frame-count'?`RAM มีขนาด ${memory} และ page size ${page} มี page frames ทั้งหมดกี่ frame?`:`Process มีขนาดสูงสุด ${memory} และ page size ${page} มี pages สูงสุดกี่ page?`;}
 function renderQuestion(input){const q=resolve(input);return `${q.random?generated(q):`<figure class="source-cpu-image source-paging-image"><button type="button" data-paging-source-zoom aria-label="ขยายรูปโจทย์" aria-haspopup="dialog">${sourceSvg(q)}</button><figcaption>รูปโจทย์ต้นฉบับ · เลือกคำตอบด้านล่าง</figcaption></figure>`}<p>${prompt(q)}</p><p class="paging-note">ข้อนี้ใช้หน่วยฐานสอง: 1K = 1024 · 1 KB = 2<sup>10</sup> bytes · 1 MB = 2<sup>20</sup> bytes · 1 GB = 2<sup>30</sup> bytes</p>`;}
 function source(q){
  if(q.random)return generated(q)+H.provenance(false,`ค่ารอบสุ่มนี้: ${q.memoryMB} MB และ ${q.pageKB} KB; คำนวณจากค่าปัจจุบันด้านบน`);
  const marks=[q.memoryMark,q.pageMark].map(([x,y,w,h],i)=>`<rect data-homework-source="${i?'page-size':'memory-size'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#a21caf" fill-opacity=".12" stroke="#a21caf" stroke-width="1.5"/>`).join('');
  return `<figure class="paging-source">${sourceSvg(q,marks)}<figcaption class="paging-source-legend">กรอบชี้ตัวเลขที่พิมพ์ในโจทย์: ${q.id==='process-pages'?'Process':'RAM'} ${N(q.memoryValue)} ${q.memoryUnit} และ Page size ${q.pageKB} KB</figcaption></figure>`+H.provenance(true,`${N(q.memoryValue)} ${q.memoryUnit} และ ${q.pageKB} KB จากรูปต้นฉบับ`);
 }
 function renderSolution(input,step){
  const q=resolve(input);if(!Number.isInteger(step)||step<0||step>2)return '';
  const s=solveQuestion(q),memoryPower=Math.log2(q.memoryMB)+20,pagePower=Math.log2(q.pageKB)+10,isBits=q.id==='physical-bits',isProcess=q.id==='process-pages';
  const memoryName=isProcess?'Process':'RAM';let title,body;
  if(step===0){title='อ่านขนาดและหน่วยให้ตรงคำถาม';body=H.steps([
   [`① ขนาด ${memoryName}`,`${memoryName} = ${N(q.memoryValue)} ${q.memoryUnit}${q.memoryUnit==='GB'?` = ${N(q.memoryMB)} MB`:''}; ${isProcess?'เป็นขนาดพื้นที่ของ process ใน virtual memory ไม่ใช่ความจุ RAM':'เป็นความจุ physical memory หรือหน่วยความจำจริง'}`],
   ['② ขนาดหนึ่งหน้า',`Page size = ${q.pageKB} KB; page คือชิ้นของพื้นที่ process ส่วน frame คือช่องขนาดเท่ากันใน RAM ดังนั้นหนึ่ง frame ก็มีขนาด ${q.pageKB} KB`],
   ['ระบุสิ่งที่ต้องหา',isBits?'โจทย์ถามจำนวนบิตของ physical address; สมมติ byte addressing คือ 1 address ชี้ 1 byte จึงนับจำนวน byte ทั้ง RAM':isProcess?'โจทย์ถามจำนวน pages ของ process จึงใช้ขนาด Process เป็นตัวตั้ง':'โจทย์ถามจำนวน frames ของ RAM จึงใช้ขนาด RAM เป็นตัวตั้ง']
  ]);}
  else if(step===1){title='แปลงหน่วยเป็น bytes ด้วยกำลังสอง';body=H.steps([
   ['ใช้หน่วยฐานสอง','1K = 1024 = 2<sup>10</sup>; 1 KB = 2<sup>10</sup> bytes, 1 MB = 2<sup>20</sup> bytes, 1 GB = 2<sup>30</sup> bytes'],
   [`แปลง ${memoryName}`,`${N(q.memoryMB)} MB = ${N(q.memoryMB)} × 2<sup>20</sup> = 2<sup>${memoryPower}</sup> = ${N(s.memoryBytes)} bytes`],
   ['แปลง Page size',`${q.pageKB} KB = ${q.pageKB} × 2<sup>10</sup> = 2<sup>${pagePower}</sup> = ${N(s.pageBytes)} bytes${isBits?'; ค่านี้ใช้ตรวจแบ่ง frame กับ offset ได้ แต่ไม่จำเป็นต่อการหาบิต physical address ทั้งหมด':''}`]
  ]);}
  else if(isBits){title='นับจำนวน address แล้วหาจำนวนบิต';body=H.steps([
   ['หนึ่ง address ต่อหนึ่ง byte',`RAM มี ${N(s.memoryBytes)} bytes จึงต้องมี ${N(s.memoryBytes)} addresses ตาม byte addressing (1 address ต่อ 1 byte)`],
   ['บิตสร้าง address ได้เท่าไร',`บิต n ตัวแทนค่าได้ 2<sup>n</sup> แบบ ต้องให้ 2<sup>n</sup> = 2<sup>${memoryPower}</sup> จึง n = ${s.answer} bits; address เริ่ม 0 ถึง ${N(s.memoryBytes-1)}`],
   ['ตรวจด้วย frame และ offset',`offset ใช้ ${pagePower} bits และเลข frame ใช้ ${s.frameBits} bits รวม ${s.frameBits} + ${pagePower} = ${s.answer} bits; บิต physical address ทั้งหมดไม่ขึ้นกับ page size เมื่อ RAM เท่าเดิม`]
  ])+H.formula(`Physical address = log<sub>2</sub>(${N(s.memoryBytes)}) = ${s.answer} bits`);}
  else {title=isProcess?'หารเพื่อหาจำนวน Pages ของ Process':'หารเพื่อหาจำนวน Frames ใน RAM';body=H.steps([
   ['จำนวนชิ้น = ขนาดทั้งหมด ÷ ขนาดหนึ่งชิ้น',`${memoryName} ${N(s.memoryBytes)} bytes ÷ ${N(s.pageBytes)} bytes ต่อ ${isProcess?'page':'frame'}; หน่วย bytes ตัดกัน เหลือจำนวน ${q.unit}`],
   ['หารเลขยกกำลังด้วยการลบเลขชี้กำลัง',`2<sup>${memoryPower}</sup> ÷ 2<sup>${pagePower}</sup> = 2<sup>${memoryPower} − ${pagePower}</sup> = 2<sup>${memoryPower-pagePower}</sup> = ${N(s.answer)} ${q.unit}`],
   ['อ่านคำตอบและแยก Page กับ Frame',`${N(s.answer)} = ${N(s.answer/1024)} × 1024 = ${N(s.answer/1024)}K เพราะ 1K = 1024; ${isProcess?'pages เป็นจำนวนชิ้นของ Process ใน virtual memory ส่วน frames เป็นช่องใน physical RAM จึงไม่ใช้ RAM เป็นตัวตั้งในข้อนี้':'frames เป็นช่องใน physical RAM ส่วน pages เป็นชิ้นของ Process ใน virtual memory จึงไม่ใช้ขนาด Process เป็นตัวตั้งในข้อนี้'}`]
  ])+H.formula(`${isProcess?'Pages ของ Process':'Frames ใน RAM'} = ${N(s.memoryBytes)} ÷ ${N(s.pageBytes)} = ${N(s.answer)} ${q.unit}`);}
  return H.wrap('source-paging',step,`<div class="homework-source-stack">${source(q)}</div>`,title,body);
 }
 function mount(root){
  const existing=root.querySelector('.source-paging-practice');if(existing)return existing;
  const doc=root.ownerDocument||document,card=doc.createElement('section');card.className='source-paging-practice source-cpu-practice';card.hidden=true;card.setAttribute('aria-label','โจทย์ Paging จากรูปที่ให้มา');
  card.innerHTML=`<div class="source-cpu-heading"><div><h2>Paging · โจทย์จากรูป</h2><p>เลือกข้อ ลองตอบ หรือสุ่มตัวเลขเพื่อฝึกเพิ่ม</p></div><span data-paging-score role="status"></span></div><div class="source-cpu-tabs" role="group" aria-label="เลือกโจทย์ Paging">${definitions.map(q=>`<button type="button" class="btn" data-paging-id="${q.id}" aria-pressed="false">${E(q.label)}</button>`).join('')}</div><div class="source-cpu-actions"><button type="button" class="btn pri" data-paging-random>สุ่มตัวเลขใหม่</button><button type="button" class="btn" data-paging-reset>คืนค่าโจทย์ในรูป</button><span data-paging-round role="status"></span></div><div data-paging-question></div><form class="source-cpu-answer"><fieldset class="source-paging-options"><legend>คำตอบ</legend><div data-paging-options></div></fieldset><div class="source-cpu-actions"><button type="submit" class="btn pri">ตรวจคำตอบ</button><button type="button" class="btn" data-paging-reveal aria-expanded="false" aria-controls="source-paging-solution">ดูวิธีทำทีละขั้น</button></div><p data-paging-feedback role="status" aria-live="polite"></p></form><section id="source-paging-solution" data-paging-solution hidden aria-label="วิธีทำโจทย์ Paging"><p data-paging-step-label></p><div data-paging-step></div><nav class="guide-controls" aria-label="ขั้นตอนเฉลย Paging"><button type="button" class="btn" data-paging-prev>ขั้นก่อนหน้า</button><button type="button" class="btn pri" data-paging-next>ขั้นถัดไป</button></nav></section>`;
  const grid=root.querySelector('.hw-grid');if(grid)grid.before(card);else root.append(card);
  let id=definitions[0].id;const states=new Map(definitions.map(d=>[d.id,fresh(original(d),0)]));
  function fresh(q,round){return {q,round,choice:null,correct:false,feedback:'',feedbackCorrect:null,revealed:false,index:0};}
  const query=s=>card.querySelector(s),current=()=>states.get(id);
  function drawStep(){const state=current();query('[data-paging-step-label]').textContent=`ขั้นที่ ${state.index+1} จาก 3`;query('[data-paging-step]').innerHTML=renderSolution(state.q,state.index);query('[data-paging-prev]').disabled=state.index===0;query('[data-paging-next]').disabled=state.index===2;}
  function paint(){
   const state=current(),q=state.q;card.dataset.pagingSnapshot=JSON.stringify(q);
   query('[data-paging-question]').innerHTML=renderQuestion(q);query('[data-paging-round]').textContent=q.random?`โจทย์สุ่ม · รอบที่ ${state.round}`:'โจทย์ต้นฉบับในรูป';
   query('[data-paging-options]').innerHTML=q.options.map((o,i)=>`<label class="source-paging-option"><input type="radio" name="paging-answer" data-paging-option value="${o.value}"${state.choice===o.value?' checked':''}> <span>${String.fromCharCode(97+i)}. ${E(o.label)}</span></label>`).join('');
   query('[data-paging-feedback]').textContent=state.feedback;if(state.feedbackCorrect===null)delete query('[data-paging-feedback]').dataset.correct;else query('[data-paging-feedback]').dataset.correct=String(state.feedbackCorrect);
   query('[data-paging-score]').textContent=`ทำถูกแล้ว ${[...states.values()].filter(s=>s.correct).length}/3 ข้อในชุดปัจจุบัน`;
   card.querySelectorAll('[data-paging-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pagingId===id)));
   query('[data-paging-solution]').hidden=!state.revealed;query('[data-paging-reveal]').setAttribute('aria-expanded',String(state.revealed));query('[data-paging-reveal]').textContent=state.revealed?'ซ่อนวิธีทำ':'ดูวิธีทำทีละขั้น';
   if(state.revealed)drawStep();else query('[data-paging-step]').replaceChildren();
  }
  card.querySelectorAll('[data-paging-id]').forEach(b=>b.onclick=()=>{id=b.dataset.pagingId;paint();});
  query('[data-paging-random]').onclick=()=>{const s=current();states.set(id,fresh(generateQuestion(s.q),s.round+1));paint();};
  query('[data-paging-reset]').onclick=()=>{states.set(id,fresh(original(definition(id)),0));paint();};
  query('form').onchange=event=>{if(!event.target.matches('[data-paging-option]'))return;const s=current();s.choice=Number(event.target.value);s.feedback='';s.feedbackCorrect=null;query('[data-paging-feedback]').textContent='';delete query('[data-paging-feedback]').dataset.correct;};
  query('form').onsubmit=event=>{event.preventDefault();const s=current(),result=checkAnswer(s.q,s.choice);s.feedbackCorrect=result.correct;s.correct=result.correct;s.feedback=result.correct?`ถูกต้อง! ${N(solveQuestion(s.q).answer)} ${s.q.unit}`:result.valid?'ยังไม่ถูก ลองแปลงหน่วยและอ่านสิ่งที่โจทย์ถามอีกครั้ง':'เลือกคำตอบหนึ่งข้อก่อนตรวจ';paint();};
  query('[data-paging-reveal]').onclick=()=>{const s=current();s.revealed=!s.revealed;paint();};
  query('[data-paging-prev]').onclick=()=>{const s=current();s.index=Math.max(0,s.index-1);drawStep();};query('[data-paging-next]').onclick=()=>{const s=current();s.index=Math.min(2,s.index+1);drawStep();};
  card.addEventListener('click',event=>{const trigger=event.target.closest('[data-paging-source-zoom]');if(!trigger)return;const dialog=doc.createElement('dialog');dialog.className='paging-dialog';dialog.setAttribute('aria-label','รูปโจทย์ Paging');const close=doc.createElement('button');close.type='button';close.className='btn';close.textContent='ปิดภาพขยาย';const canvas=doc.createElement('div');canvas.className='paging-enlarged-canvas';canvas.append(trigger.querySelector('svg').cloneNode(true));dialog.append(close,canvas);doc.body.append(dialog);close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});dialog.showModal();close.focus();});
  paint();return card;
 }
 return {getQuestions,generateQuestion,solveQuestion,checkAnswer,renderQuestion,renderSolution,mount};
});
