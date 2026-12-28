'use strict';
(function () {
  const bar = document.querySelector('.toc');
  if (bar) {
    const links = Array.from(bar.querySelectorAll('a'));
    const chapters = links.map(a=>document.getElementById(a.hash.slice(1)));
    const sync = () => {
      let i=0;
      for (let j=0; j<chapters.length; j++) {
        if (chapters[j].getBoundingClientRect().top <= 120) i=j;
      }
      if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 3) i=links.length-1;
      if (!links[i].hasAttribute('aria-current')) {
        links.forEach(a=>a.removeAttribute('aria-current'));
        links[i].setAttribute('aria-current','location');
        const x=links[i].offsetLeft, w=links[i].offsetWidth;
        if (x<bar.scrollLeft || x+w>bar.scrollLeft+bar.clientWidth) bar.scrollLeft=Math.max(0,x-24);
      }
    };
    window.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    window.addEventListener('load',sync);
    sync();
  }
  const dialog=document.querySelector('dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const big=dialog.querySelector('img'), view=dialog.querySelector('.viewport');
  const zoom=dialog.querySelector('[data-zoom]');
  const reset=()=>{ dialog.classList.remove('zoom'); zoom.textContent='原图'; view.scrollTo(0,0); };
  const enlarge=(x,y)=>{
    const p=big.getBoundingClientRect(),cx=(x-p.left)/p.width,cy=(y-p.top)/p.height;
    if (dialog.classList.contains('zoom')) {reset();return;}
    dialog.classList.add('zoom'); zoom.textContent='适配';
    view.scrollTo(big.clientWidth*cx-view.clientWidth/2,big.clientHeight*cy-view.clientHeight/2);
  };
  for (const a of document.querySelectorAll('a.pic')) a.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    big.src=a.href;
    big.alt=a.querySelector('img').alt;
    dialog.querySelector('h2').textContent=big.alt;
    dialog.showModal();reset();document.documentElement.style.overflow='hidden';
  });
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target===dialog && !dialog.querySelector('.tools').contains(e.target)) dialog.close();
  });
  dialog.addEventListener('close',()=>{document.documentElement.style.overflow='';big.removeAttribute('src');});
  big.addEventListener('click',e=>enlarge(e.clientX,e.clientY));
  zoom.addEventListener('click',()=>{
    const box=big.getBoundingClientRect();enlarge(box.left+box.width/2,box.top+box.height/2);
  });
})();


'use strict';
(() => {
  const rgb=['f7f7ee','c6e6db','7ccabd','339687','176474','133153'].map(s=>s.match(/../g).map(x=>parseInt(x,16)));
  function color(v) {
    const z=Math.min(5,Math.max(0,v*5)),k=Math.min(4,Math.floor(z)),f=z-k;
    return 'rgb('+rgb[k].map((n,i)=>Math.round(n*(1-f)+f*rgb[k+1][i])).join(',')+')';
  }
  function fraction(u) {
    if(u<=0) return 0;
    if(u<=1) return .5*u*u;
    if(u<2) return 1-.5*(2-u)*(2-u);
    return 1;
  }
  for (const holder of document.querySelectorAll('[data-run]')) {
    const data=JSON.parse(holder.dataset.run);
    const front=holder.querySelector('input'),clock=holder.querySelector('output');
    const buttons=[...holder.querySelectorAll('[data-instant]')];
    const repainters=[];
    for(const [ii,box] of [...holder.querySelectorAll('.slipchart')].entries()){
      const labels=box.querySelector('.localread'), total=box.querySelector('.progress-number');
      const m=data.models[ii], cells=m.cells, rects=[];
      let selected=0, when=0;
      const svg=box.querySelector('svg');
      const add=(label,attrs,name)=>{
        const el=document.createElementNS('http://www.w3.org/2000/svg',label);
        Object.keys(attrs).forEach(k=>el.setAttribute(k,String(attrs[k])));
        if(name!==undefined)el.textContent=name;
        svg.appendChild(el);return el;
      };
      const w=302/m.nx,h=108/m.nz;
      const read=()=>{
        const [arrival,slip,weight,depth,strike,dip]=cells[selected];
        const here=fraction((when-arrival)/m.half)*slip;
        labels.textContent='格点 '+(selected+1)+'　深度 '+depth.toFixed(1)+' km　走向 '+strike.toFixed(1)+'°　倾角 '+dip.toFixed(1)+'°\n累计滑移 '+here.toFixed(2)+' m　/　最终 '+slip.toFixed(2)+' m';
      };
      cells.forEach((cell,i)=>{
        if(cell[1]>cells[selected][1])selected=i;
        const col=i%m.nx,row=Math.floor(i/m.nx);
        const rect=add('rect',{x:36+col*w,y:8+row*h,width:w,height:h,fill:'white',stroke:'#d1dcdb','stroke-width':.22,'data-idx':i});
        rects.push(rect);
        const select=()=>{rects[selected].classList.remove('pick');selected=i;rect.classList.add('pick');read();};
        rect.addEventListener('pointerenter',select);
        rect.addEventListener('click',select);
      });
      rects[selected].classList.add('pick');
      for(let i=0;i<3;i++){
        const pos=8+i*54;
        add('text',{x:32,y:pos+3.6,'text-anchor':'end','font-size':'10.5',fill:'#516a72'},(m.top+(m.bottom-m.top)*i/2).toFixed(2));
        add('text',{x:36+i*151,y:132,'text-anchor':'middle','font-size':'10.5',fill:'#516a72'},String((i-1)*m.length/2));
      }
      add('text',{x:188,y:151,'text-anchor':'middle','font-size':'11',fill:'#516a72'},'基准走向距离 (km)');
      const all=cells.reduce((s,r)=>s+r[2],0);
      repainters.push(t=>{
        when=t;
        let mass=0;
        cells.forEach((c,i)=>{
          const part=fraction((t-c[0])/m.half);
          mass+=c[2]*part;
          rects[i].setAttribute('fill',color(c[1]*part/data.max));
        });
        total.textContent=(100*mass/all).toFixed(1)+'%';
        read();
      });
    }
    const paint=()=>{
      const t=Number(front.value);
      clock.textContent=t.toFixed(2)+' s';
      front.setAttribute('aria-valuetext',t.toFixed(2)+' 秒');
      repainters.forEach(fn=>fn(t));
      for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.instant)===t));
    };
    for(const b of buttons)b.addEventListener('click',()=>{front.value=b.dataset.instant;paint();});
    front.addEventListener('input',paint);paint();holder.hidden=false;
  }
})();
