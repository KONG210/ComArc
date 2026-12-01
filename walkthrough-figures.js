(function(host,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else host.ComArcWalkthroughFigures=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const E=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=value=>Number(value).toLocaleString('en-US',{maximumFractionDigits:12});
  const rect=(kind,x,y,width,height,attrs={},color='#a21caf')=>{
    const meta=Object.entries(attrs).filter(([key])=>/^data-[a-z][a-z0-9-]*$/.test(key)).map(([key,value])=>` ${key}="${E(value)}"`).join('');
    return `<rect data-homework-source="${E(kind)}"${meta} x="${Number(x)}" y="${Number(y)}" width="${Number(width)}" height="${Number(height)}" rx="3" fill="${E(color)}" fill-opacity="0.10" stroke="${E(color)}" stroke-width="4"/>`;
  };
  function pointer(number,fromX,fromY,toX,toY,color='#a21caf'){
    const angle=Math.atan2(toY-fromY,toX-fromX),wing=9;
    const x1=toX-wing*Math.cos(angle-.45),y1=toY-wing*Math.sin(angle-.45),x2=toX-wing*Math.cos(angle+.45),y2=toY-wing*Math.sin(angle+.45);
    return `<path d="M ${Number(fromX)} ${Number(fromY)} L ${Number(toX)} ${Number(toY)} M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${Number(toX)} ${Number(toY)} L ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${E(color)}" stroke-width="4"/><circle cx="${Number(fromX)}" cy="${Number(fromY)}" r="17" fill="white" stroke="${E(color)}" stroke-width="3"/><text x="${Number(fromX)}" y="${Number(fromY)+6}" text-anchor="middle" fill="${E(color)}" font-size="19" font-weight="700">${E(number)}</text>`;
  }
  function figure(file,viewBox,marks,caption,label){
    return `<figure class="paging-source"><svg xmlns="http://www.w3.org/2000/svg" class="paging-source-figure" role="img" aria-label="${E(label)}" viewBox="${E(viewBox)}"><image href="assets/homework/${E(file)}" x="0" y="0" width="1920" height="1080"/>${marks}</svg><figcaption class="paging-source-legend">${caption}</figcaption><button type="button" data-paging-zoom aria-haspopup="dialog">ขยายภาพที่ชี้</button></figure>`;
  }
  const wrap=(kind,step,visual,title,body)=>`<section class="paging-explainer homework-explainer" data-walkthrough-kind="${E(kind)}" data-walkthrough-step="${Number(step)}">${visual}<div class="paging-copy"><h4>${E(title)}</h4>${body}</div></section>`;
  const steps=items=>`<ol class="paging-steps">${items.map(([title,body])=>`<li><strong>${E(title)}</strong><div>${body}</div></li>`).join('')}</ol>`;
  const formula=html=>`<p class="paging-formula">${html}</p>`;
  const note=html=>`<p class="paging-note">${html}</p>`;
  const provenance=(original,html)=>`<p class="paging-provenance" data-homework-provenance="${original?'source-question':'user-input'}"><strong>${original?'ค่าจากโจทย์ต้นฉบับ':'ค่าปัจจุบันที่คุณปรับ'}:</strong> ${html}</p>`;
  const terms=html=>`<details class="paging-terms"><summary>คำศัพท์ที่ใช้ในข้อนี้ · เริ่มจากศูนย์</summary>${html}</details>`;
  return {E,N,rect,pointer,figure,wrap,steps,formula,note,provenance,terms};
});
