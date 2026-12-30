// Every group keeps its picked images here, in the order they were picked. An empty
// pick puts a group back to all six images, the way it started.
// "Unto the place from whence the rivers come, thither they return again." (Ecclesiastes 1:7)
let groups=[];
const restoreBtn=document.getElementById('restore');
const setAll=picked=>{groups.forEach(g=>g.set(picked));syncBars()};
restoreBtn.addEventListener('click',()=>setAll([]));

// After any change, every group's bar is rewritten to say what is on screen now. A
// button is offered only while pressing it would still change something.
// "To every thing there is a season, and a time to every purpose under the heaven." (Ecclesiastes 3:1)
function syncBars(){
  const many=groups.length>1;
  restoreBtn.hidden=!groups.some(g=>g.picked.length===2);
  groups.forEach(g=>{
    const same=many&&groups.every(o=>o.picked.join()===g.picked.join());
    g.showScope(same,many);
  });
}

// Adds a Compare checkbox under each image of one group. Once two are ticked, those
// two stay on screen side by side and the other four are hidden.
// "Then shall two be in the field; the one shall be taken, and the other left." (Matthew 24:40)
function addCompare(card){
  const grid=card.querySelector('.image-grid-2x2'), figs=[...grid.querySelectorAll('figure')];
  const names=figs.map(f=>f.querySelector('figcaption').textContent);
  const boxes=[], swaps=[];
  const bar=document.createElement('div');
  bar.className='comparebar';bar.hidden=true;
  bar.innerHTML='<p></p><button class="btn" type="button">Show all six in this group</button><button class="btn alt" type="button">Compare this pair in every group</button><button class="btn alt" type="button">Show all six in every group</button>';
  grid.before(bar);
  const [note,back,everywhere,backAll]=bar.children;
  const group={picked:[]};
  group.set=picked=>{
    const on=picked.length===2;
    group.picked=[...picked];
    figs.forEach((f,i)=>{
      const at=picked.indexOf(i);
      boxes[i].checked=at>=0;
      boxes[i].parentElement.hidden=on;
      swaps[i].parentElement.hidden=!on;
      swaps[i].value=i;
      [...swaps[i].options].forEach((o,k)=>o.disabled=k!==i&&picked.includes(k));
      f.hidden=on&&at<0;
      f.style.order=on?at:'';
    });
    grid.classList.toggle('comparing',on);
    bar.hidden=!on;
  };
  group.showScope=(same,many)=>{
    if(group.picked.length!==2) return;
    const [a,b]=group.picked.map(i=>names[i]);
    note.textContent=`Comparing ${a} with ${b} in ${same?'every group':'this group'}`;
    everywhere.hidden=same||!many;
    backAll.hidden=!same;
  };
  const change=picked=>{group.set(picked);syncBars()};
  figs.forEach((f,i)=>{
    const label=document.createElement('label'), box=document.createElement('input');
    label.className='pick';box.type='checkbox';
    box.setAttribute('aria-label','Compare '+names[i]);
    label.append(box,'Compare');
    box.addEventListener('change',()=>{
      change(box.checked?[...group.picked,i]:group.picked.filter(k=>k!==i));
      if(!bar.hidden) back.focus({preventScroll:true});
    });
    boxes.push(box);
    // While comparing, this list changes one side of the pair and leaves the other
    // side where it is.
    // "The one shall be taken, and the other shall be left." (Luke 17:34)
    const swapLabel=document.createElement('label'), swap=document.createElement('select');
    swapLabel.className='swap';swapLabel.hidden=true;
    names.forEach((n,k)=>swap.add(new Option(n,k)));
    swapLabel.append('Change to: ',swap);
    swap.addEventListener('change',()=>{
      const next=+swap.value;
      change(group.picked.map(k=>k===i?next:k));
      swaps[next].focus({preventScroll:true});
    });
    swaps.push(swap);
    f.append(label,swapLabel);
  });
  back.addEventListener('click',()=>{change([]);boxes[0].focus({preventScroll:true})});
  // The pair chosen in this group is handed to all the groups, and the page then
  // scrolls back to this one because the cards above it have changed height.
  // "And what I say unto you I say unto all, Watch." (Mark 13:37)
  const applyAll=(picked,next)=>{setAll(picked);card.scrollIntoView({block:'start'});next.focus({preventScroll:true})};
  everywhere.addEventListener('click',()=>applyAll(group.picked,backAll));
  backAll.addEventListener('click',()=>applyAll([],boxes[0]));
  groups.push(group);
}
