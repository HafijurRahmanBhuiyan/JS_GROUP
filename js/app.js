const COMPANIES=["Samira Dyeing","Islam Textile","AS Dyeing","Kamal Dyeing"];
const ITEMS=["Power Soft","Scouring Agent","Fixing Agent"];
const $=id=>document.getElementById(id);
function opts(sel,list,ph){sel.innerHTML='<option value="">'+ph+'</option>'+list.map(x=>'<option>'+x+'</option>').join('')+'<option value="__o">Other…</option>'}
function bindOther(sel,inp){sel.onchange=()=>{inp.classList.toggle('show',sel.value==='__o');if(sel.value==='__o')inp.focus()}}
function val(sel,inp){return sel.value==='__o'?inp.value.trim():sel.value}
opts($('co'),COMPANIES,'Select company');bindOther($('co'),$('coO'));
const today=new Date();$('date').value=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
const rows=[];
for(let i=0;i<10;i++){
  const tr=document.createElement('tr');
  tr.innerHTML='<td class="n">'+(i+1)+'</td><td><select></select><input class="other" placeholder="Type description"></td><td><div class="qw"><input type="text" inputmode="decimal" placeholder="Quantity"><span>kg</span></div></td><td><input placeholder="Packaging size"></td><td><input placeholder="Remarks"></td>';
  const [s,o,q,p,r]=tr.querySelectorAll('select,input');
  q.oninput=()=>{q.value=q.value.replace(/[^0-9.,]/g,'')};
  opts(s,ITEMS,'Select description');bindOther(s,o);
  rows.push({s,o,q,p,r});$('rows').appendChild(tr);
}
$('hd').onchange=()=>{$('ttl').textContent=$('hd').value};
$('rs').onclick=()=>{$('ttl').textContent='JS ENTERPRISE';document.querySelectorAll('input:not([type=date])').forEach(e=>e.value='');document.querySelectorAll('select').forEach(e=>e.selectedIndex=0);document.querySelectorAll('.other').forEach(e=>e.classList.remove('show'))};
const clean=t=>(t||'').replace(/[^\x20-\x7E\xA0-\xFF]/g,'');
async function pdfToJpg(bytes){
  pdfjsLib.GlobalWorkerOptions.workerSrc=window.PDFJS_WORKER||'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:bytes.slice()}).promise;
  const page=await pdf.getPage(1),vp=page.getViewport({scale:3});
  const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;
  return await new Promise(r=>c.toBlob(r,'image/jpeg',0.95));
}
$('dj').onclick=()=>{window.__jpg=true;$('dl').onclick()};
$('dl').onclick=async()=>{
  const asJpg=window.__jpg===true;window.__jpg=false;
  const m=$('msg');m.textContent=asJpg?'Creating image…':'Creating PDF…';
  try{
    const {PDFDocument,StandardFonts,rgb}=PDFLib;
    const bin=atob(PDF_B64),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
    const doc=await PDFDocument.load(b),pg=doc.getPage(0);
    const F=await doc.embedFont(StandardFonts.TimesRoman),FB=await doc.embedFont(StandardFonts.TimesRomanBold);
    const put=(t,x,top,w,{al='l',size=9,f=F}={})=>{t=clean(t);if(!t)return;
      while(f.widthOfTextAtSize(t,size)>w&&size>4.5)size-=.5;
      const tw=f.widthOfTextAtSize(t,size);
      pg.drawText(t,{x:al==='c'?x-tw/2:x,y:792-top,size,font:f,color:rgb(0,0,0)});};
    // heading: cover original, draw selected
    pg.drawRectangle({x:50,y:792-62,width:220,height:25,color:rgb(1,1,1)});
    pg.drawText($('hd').value,{x:52,y:792-56.5,size:21,font:FB,color:rgb(.251,.251,.251)});
    // remarks column: white on alternate rows (match other columns)
    const TOP=[239.4,262.8,286.2,309.6,333.0,356.3,379.7,403.1,426.5,449.9,473.3],BOT=[240.1,263.5,286.9,310.3,333.7,357.1,380.5,403.8,427.2,450.6,474.0];
    for(let i=1;i<10;i+=2)pg.drawRectangle({x:479.5,y:792-TOP[i+1],width:94.8,height:TOP[i+1]-BOT[i],color:rgb(1,1,1)});
    // authorized signature
    const sg=atob(SIG_B64),sb=new Uint8Array(sg.length);for(let i=0;i<sg.length;i++)sb[i]=sg.charCodeAt(i);
    const si=await doc.embedPng(sb),sw=80,sh=sw*si.height/si.width;
    pg.drawImage(si,{x:527-sw/2,y:792-610.5,width:sw,height:sh});
    // replace "Qty" header with "Quantity"
    pg.drawRectangle({x:340,y:792-234,width:60,height:14,color:rgb(1,1,1)});
    put('Quantity',370,229.5,60,{al:'c',size:8,f:FB});
    const d=$('date').value;if(d){const [y,mo,da]=d.split('-');put(da+'-'+mo+'-'+y,483,97,90,{size:9.5});}
    put($('to').value,108,157,440,{size:9.5});
    put(val($('co'),$('coO')),100,172,440,{size:9.5});
    put($('ad').value,93,190,440,{size:9.5});
    rows.forEach((r,i)=>{const t=254.7+23.4*i;
      put(val(r.s,r.o),53,t,266);
      put(r.q.value.trim()?r.q.value.trim()+' kg':'',369.5,t,84,{al:'c'});
      put(r.p.value,448.5,t,56,{al:'c'});
      put(r.r.value,485,t,86);});
    const out=await doc.save();
    const a=document.createElement('a');
    const blob=asJpg?await pdfToJpg(out):new Blob([out],{type:'application/pdf'});
    a.href=URL.createObjectURL(blob);
    const nm=clean(val($('co'),$('coO'))).replace(/[^\w-]+/g,'_')||'Blank';
    a.download='Challan_'+nm+'_'+(d||'')+(asJpg?'.jpg':'.pdf');
    document.body.appendChild(a);a.click();a.remove();
    m.textContent='Downloaded ✓';
  }catch(e){m.textContent='Error: '+e.message}
};
