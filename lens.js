'use strict';
(function () {
  const bar = document.querySelector('.toc');
  if (bar && !bar.closest('.book')) {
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
  let revision=0;
  const display=url=>{
    const request=++revision;
    zoom.disabled=true;
    zoom.textContent='加载中';
    view.setAttribute('aria-busy','true');
    const finish=ready=>{
      if(request!==revision||!dialog.open)return;
      zoom.disabled=false;
      zoom.textContent=ready?'原图':'重试';
      view.removeAttribute('aria-busy');
    };
    big.onload=()=>requestAnimationFrame(()=>finish(big.complete&&big.naturalWidth>0));
    big.onerror=()=>finish(false);
    big.src=url;
  };
  const enlarge=(x,y)=>{
    if(zoom.disabled)return;
    if (dialog.classList.contains('zoom')) {reset();return;}
    const p=big.getBoundingClientRect();
    if (!big.naturalWidth || !big.naturalHeight || p.width===0 || p.height===0) return;
    const ratio=Math.min(p.width/big.naturalWidth,p.height/big.naturalHeight);
    const w=big.naturalWidth*ratio,h=big.naturalHeight*ratio;
    const clamp=v=>Math.max(0,Math.min(1,v));
    const cx=clamp((x-p.left-(p.width-w)/2)/w),cy=clamp((y-p.top-(p.height-h)/2)/h);
    dialog.classList.add('zoom'); zoom.textContent='适配';
    view.scrollTo(big.clientWidth*cx-view.clientWidth/2,big.clientHeight*cy-view.clientHeight/2);
  };
  for (const a of document.querySelectorAll('a.pic, a[data-view-image]')) a.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    big.alt=(a.querySelector('img') || a.closest('figure').querySelector('img')).alt;
    dialog.querySelector('h2').textContent=big.alt;
    dialog.showModal();reset();display(a.href);document.documentElement.style.overflow='hidden';
  });
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target===dialog && !dialog.querySelector('.tools').contains(e.target)) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    revision++;
    big.onload=big.onerror=null;
    document.documentElement.style.overflow='';big.removeAttribute('src');
    view.removeAttribute('aria-busy');
  });
  big.addEventListener('click',e=>enlarge(e.clientX,e.clientY));
  zoom.addEventListener('click',()=>{
    if(!big.naturalWidth){display(big.src);return;}
    const box=big.getBoundingClientRect();enlarge(box.left+box.width/2,box.top+box.height/2);
  });
})();


'use strict';
(() => {
  const rgb=['fffdfa','fce2c2','f9b577','e97849','c9352d','791429'].map(s=>s.match(/../g).map(x=>parseInt(x,16)));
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
        const rect=add('rect',{x:36+col*w,y:8+row*h,width:w,height:h,fill:'white',stroke:'#a09b94','stroke-width':.22,'data-idx':i});
        rects.push(rect);
        const select=()=>{rects[selected].classList.remove('pick');selected=i;rect.classList.add('pick');read();};
        rect.addEventListener('pointerenter',select);
        rect.addEventListener('click',select);
      });
      rects[selected].classList.add('pick');
      for(let i=0;i<3;i++){
        const pos=8+i*54;
        add('text',{x:32,y:pos+3.6,'text-anchor':'end','font-size':'10.5',fill:'#384a5c'},(m.top+(m.bottom-m.top)*i/2).toFixed(2));
        add('text',{x:36+i*151,y:132,'text-anchor':'middle','font-size':'10.5',fill:'#384a5c'},String((i-1)*m.length/2));
      }
      add('text',{x:188,y:151,'text-anchor':'middle','font-size':'11',fill:'#384a5c'},'基准走向距离 (km)');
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

'use strict';
(() => {
  const form=document.querySelector('.filters');
  if (form) {
    const list=document.querySelector('.catalog'), rows=Array.from(list.querySelectorAll('article.entry'));
    const q=form.querySelector('input'), channel=form.querySelector('[data-filter]'), sort=form.querySelector('[data-sort]');
    const empty=list.querySelector('[data-empty]'),count=document.querySelector('[data-count]');
    function normal(s){return s.normalize('NFKC').toLowerCase().replace(/[年月/.]/g,'-').replace(/日/g,'').replace(/[\s·]+/g,' ').trim();}
    function update(){
      const query=normal(q.value),terms=query?query.split(' '):[];
      let n=0;
      rows.sort((a,b)=> (sort.value==='size'?Number(b.dataset.magnitude)-Number(a.dataset.magnitude):0)||b.dataset.origin.localeCompare(a.dataset.origin));
      for(const row of rows) {
        const v=normal(row.dataset.search);
        const hit=terms.every(t=>v.includes(t)||(t.includes('-')&&v.includes(t.replace(/-(\d)(?!\d)/g,'-0$1')))) &&
              (channel.value==='all'||row.dataset.product.split(' ').includes(channel.value));
        row.hidden=!hit;
        if (hit)n++;
        list.insertBefore(row,empty);
      }
      empty.hidden=n!==0;
      count.textContent=n+' 场';
    }
    form.hidden=false;
    q.addEventListener('input',update);channel.addEventListener('change',update);sort.addEventListener('change',update);
    empty.querySelector('button').addEventListener('click',()=>{q.value='';channel.value='all';sort.value='date';update();q.focus();});
    window.addEventListener('pageshow',update);update();
  }
  const book=document.querySelector('.book');
  if (!book)return;
  const toc=book.querySelector('.toc'),tabs=Array.from(toc.querySelectorAll('a'));
  const parts=tabs.map(a=>document.getElementById(a.hash.slice(1)));
  if(!parts.length||parts.some(p=>!p))return;
  let selected=-1;
  const show=(scroll=false)=>{
    const key=location.hash.slice(1);
    const anchor=key&&document.getElementById(key);
    const i=Math.max(0,parts.findIndex(p=>p.id===key||(anchor&&p.contains(anchor))));
    selected=i;
    for(let n=0;n<parts.length;n++){
      if(n===i){tabs[n].setAttribute('aria-current','location');parts[n].classList.add('active');}
      else{tabs[n].removeAttribute('aria-current');parts[n].classList.remove('active');}
    }
    const x=tabs[i].offsetLeft,w=tabs[i].offsetWidth;
    if (x<toc.scrollLeft||x+w>toc.scrollLeft+toc.clientWidth)toc.scrollLeft=Math.max(0,x-26);
    if(scroll&&key&&key===parts[i].id)book.scrollIntoView({behavior:'instant',block:'start'});
    else if(scroll&&anchor&&parts[i].contains(anchor)){
      const pad=(toc.closest('.event-toc')||toc).getBoundingClientRect().height+12;
      const top=window.scrollY+anchor.getBoundingClientRect().top-pad;
      window.scrollTo({top,behavior:'instant'});
    }
  };
  parts.forEach((part,i)=>{
    const footer=document.createElement('nav');footer.className='next-links';footer.setAttribute('aria-label','相邻章节');
    for(const delta of [-1,1]){
      const a=tabs[i+delta];if(!a)continue;
      const more=document.createElement('a');more.href=a.hash;
      more.textContent=delta<0?'←  '+a.textContent:a.textContent+'  →';
      more.className=delta<0?'prev':'next';footer.appendChild(more);
    }
    part.appendChild(footer);
  });
  book.classList.add('enhanced');
  show(false);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||!a.hash||a.pathname!==location.pathname||!tabs.some(t=>t.hash===a.hash)||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(location.hash!==a.hash) history.pushState({},'',a.hash);
    show(true);tabs[selected].focus({preventScroll:true});
  });
  toc.addEventListener('keydown',e=>{
    const move=({ArrowLeft:-1,ArrowRight:1,Home:-selected,End:tabs.length-1-selected})[e.key];
    if(typeof move!=='number')return;
    e.preventDefault();
    const idx=(selected+move+tabs.length)%tabs.length;
    tabs[idx].click();
  });
  window.addEventListener('hashchange',()=>show(true));
  window.addEventListener('popstate',()=>show(false));
  if(location.hash&&parts.some(p=>p.contains(document.getElementById(location.hash.slice(1)))))requestAnimationFrame(()=>show(true));
  let closed=[];
  window.addEventListener('beforeprint',()=>{closed=Array.from(document.querySelectorAll('details:not([open])'));closed.forEach(d=>d.open=true);});
  window.addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[];});
})();


(() => {
  if(!('ResizeObserver' in window))return;
  for(const el of document.querySelectorAll('.scroll')){
    const tip=document.createElement('span');
    tip.textContent='左右滑动查看完整表格  ↔';tip.className='scroll-hint';tip.hidden=true;el.after(tip);
    const update=()=>{const visible=el.clientWidth>0&&el.scrollWidth-el.clientWidth>3;tip.hidden=!visible;el.classList.toggle('overflowing',visible);};
    new ResizeObserver(update).observe(el);update();
  }
})();

