'use strict';
// Independent web demonstration logic, following the behavior of the Python assignments.
const DemoAlgorithms = (() => {
  const free = (grid, x, y) => grid[y]?.[x] === '.';
  const moves = grid => grid.flatMap((row, y) => row.flatMap((cell, x) => cell === '.' ? [[x,y]] : []));
  const neighbors = (grid,x,y) => moves(grid).filter(([a,b]) => (a!==x || b!==y) && Math.abs(a-x)<=1 && Math.abs(b-y)<=1);
  function place(grid,x,y,mark) {
    if (!free(grid,x,y)) return false;
    for (const [a,b] of neighbors(grid,x,y)) grid[b][a]='*';
    grid[y][x]=mark;return true;
  }
  function choose(grid, strategy, rng=Math.random) {
    const available=moves(grid);
    if (!available.length) return null;
    if (strategy==='first') return available[0];
    if (strategy==='random') return available[Math.floor(rng()*available.length)];
    return available.reduce((best, candidate) => neighbors(grid,...candidate).length >= neighbors(grid,...best).length ? candidate : best);
  }
  function grams(text,n) {
    const counts=new Map();
    for (const word of text.split(/[\u0009-\u000d\u001c-\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/u)) {
      const letters=Array.from(word);
      for(let i=0;i+n<=letters.length;i++) {
        const key=letters.slice(i,i+n).join('');
        counts.set(key,(counts.get(key)||0)+1);
      }
    }
    return [...counts.entries()].sort((a,b)=>b[1]-a[1]);
  }
  return {free,moves,neighbors,place,choose,grams};
})();
if(typeof module!=='undefined') module.exports=DemoAlgorithms;
if(typeof document!=='undefined') (()=>{
  const A=DemoAlgorithms,$=id=>document.getElementById(id);
  const integer=(el)=>{const n=el.valueAsNumber;if(!Number.isInteger(n)||n<Number(el.min)||n>Number(el.max)){el.reportValidity();return null;}return n;};
  const format=new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:2});
  const plural=(n,one,few,many)=>n===1?one:n>=2&&n<=4?few:many;
  let grid,player,winner,timer,blockedThinking=false;
  function blockRender(){
    const board=$('block-board'), cpu=$('block-mode').value==='cpu';
    $('block-strategy').disabled=!cpu||blockedThinking;
    $('block-status').textContent=winner ? (winner===1?'Vyhrál hráč 1 (X)!':cpu?'Vyhrál počítač (O)!':'Vyhrál hráč 2 (O)!') : blockedThinking?'Počítač vybírá tah…':player===1?'Na tahu: hráč 1 (X)':'Na tahu: hráč 2 (O)';
    const active=document.activeElement?.dataset.cell;
    const restoreBoard=document.activeElement===$('block-status');
    board.replaceChildren(...grid.flatMap((row,y)=>row.map((cell,x)=>{
      const b=document.createElement('button');b.type='button';b.className='block-cell cell-'+(cell==='.'?'free':cell==='*'?'blocked':cell.toLowerCase());
      b.dataset.cell=x+','+y;
      b.textContent=cell==='.'?'':cell==='*'?'×':cell;
      b.setAttribute('aria-label','Řádek '+(y+1)+', sloupec '+(x+1)+': '+(cell==='.'?'volné':cell==='*'?'zablokované':cell));
      b.disabled=winner!==0||blockedThinking||cell!=='.';
      b.addEventListener('click',()=>blockMove(x,y));return b;
    })));
    if(active||restoreBoard){const next=[...board.children].find(b=>b.dataset.cell===active&&!b.disabled)||[...board.children].find(b=>!b.disabled);if(next)next.focus({preventScroll:true});else $('block-status').focus({preventScroll:true});}
  }
  function blockMove(x,y){
    if(winner||blockedThinking||!A.place(grid,x,y,player===1?'X':'O'))return;
    if(!A.moves(grid).length){winner=player;blockedThinking=false;blockRender();return;}
    player=3-player;
    blockedThinking=player===2&&$('block-mode').value==='cpu';
    blockRender();
    if(blockedThinking)timer=setTimeout(()=>{blockedThinking=false;const move=A.choose(grid,$('block-strategy').value);if(move)blockMove(...move);},240);
  }
  function blockNew(){clearTimeout(timer);grid=Array.from({length:4},()=>Array(6).fill('.'));player=1;winner=0;blockedThinking=false;blockRender();}
  $('block-new').addEventListener('click',blockNew);$('block-mode').addEventListener('change',blockNew);blockNew();

  function analyze(){
    const n=integer($('gram-n'));if(n===null)return;
    const list=A.grams($('gram-text').value,n), chart=$('gram-chart');chart.replaceChildren();
    $('gram-best').textContent=list[0]?.[0]??'—';
    $('gram-count').textContent=list.length?format.format(list[0][1])+'× výskyt':'Žádná posloupnost zadané délky.';
    $('gram-status').textContent=list.length?format.format(list.length)+' '+plural(list.length,'různý n-gram','různé n-gramy','různých n-gramů')+' · '+format.format(list.reduce((a,b)=>a+b[1],0))+' výskytů celkem.':'Text neobsahuje dostatečně dlouhé slovo.';
    for(const [key,count] of list.slice(0,12)){
      const row=document.createElement('div');row.className='gram-row';
      const label=document.createElement('span');label.className='gram-label';label.textContent=key;
      const track=document.createElement('div');track.className='gram-track';
      const bar=document.createElement('div');bar.className='gram-bar';bar.style.width=(100*count/list[0][1])+'%';track.append(bar);
      const number=document.createElement('strong');number.textContent=format.format(count);
      row.append(label,track,number);chart.append(row);
    }
  }
  $('gram-run').addEventListener('click',analyze);analyze();

})();
