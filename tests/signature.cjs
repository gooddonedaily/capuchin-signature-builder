// Dependency-free smoke tests for the same generator shipped to Pages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const page = fs.readFileSync('docs/index.html', 'utf8');
const source = page.match(/<script>([\s\S]+?)<\/script>/)[1];
assert.equal(fs.readFileSync('docs/logo.png').subarray(1,4).toString(), 'PNG');
for (const baseURI of ['https://example.org/fork/', 'file:///tmp/docs/index.html']) {
  const nodes = {};
  let saved = null, nextFrame = null, clock=0;
  const advance = ms=>{const end=clock+ms;while(nextFrame&&clock<end){const run=nextFrame;nextFrame=null;clock=Math.min(end,clock+16);run(clock);}};
  const listeners = new Map();
  const field = id => nodes[id] ??= {
    value: '', selectedIndex: 0, style:{cssText:''}, classList: { toggle() {} }, setAttribute(k,v){this[k]=v}, replaceChildren(){}, focus() {},
    addEventListener(event, fn) { listeners.set(id+event, fn); },
    removeEventListener(event) { listeners.delete(id+event); }
  };
  const context = vm.createContext({
    NodeFilter:{SHOW_TEXT:4}, clearTimeout(){}, setTimeout(){return 1;}, requestAnimationFrame(fn){nextFrame=fn;return 1;}, cancelAnimationFrame(){nextFrame=null;}, matchMedia:()=>({matches:true}),
    document: { addEventListener(event,fn){listeners.set(event,fn);},removeEventListener(event){listeners.delete(event);}, createTreeWalker:()=>({nextNode:()=>false}), getElementById: field, querySelectorAll: () => [], baseURI },
    location: new URL(baseURI), URL,
    localStorage: { getItem: () => saved, setItem(k,v) { saved=v; }, removeItem() { saved=null; } }
  });
  vm.runInContext(source, context);
  field('kind3').value = 'Dir.';
  field('kind4').value = 'Mob.';
  field('ministry').value = 'Community & Outreach';
  field('location').value = 'Detroit';
  field('f3').value = '(313) 555-0146 ext. 35';
  for (const size of [12, 13, 14, 15]) {
    field('size').value = String(size);
    const html = context.render();
    assert.match(html, /Solanus Casey<\/b><br>Capuchin Priest and Porter/);
    assert.doesNotMatch(html, /lightLayer|blessing|animation:/);
    assert.match(html, /tel:\+13135550146;ext=35/);
    assert.match(html, /Dept\.<\/b>&nbsp;Community &amp; Outreach/);
    assert.match(html, /Loc\.<\/b>&nbsp;Detroit/);
    assert.match(html, /src="https:\/\//);
    if (baseURI.startsWith('https')) assert.ok(html.includes(baseURI+'logo.png'));
    assert.ok(field('sig').innerHTML.includes('src="logo.png"'));
    assert.ok(html.includes('line-height:'+Math.round(19*size/13)+'px'));
  }
  // Manual selection must leave the preview and divider untouched.
  const sig=field('sig'), selection={rangeCount:1,removeAllRanges(){},addRange(r){this.range=r},getRangeAt(){return this.range}};
  sig.childNodes=[{}];
  context.document.createRange=()=>({selectNodeContents(s){Object.assign(this,{startContainer:s,endContainer:s,startOffset:0,endOffset:s.childNodes.length})}});
  context.window={getSelection:()=>selection};
  context.navigator={platform:'MacIntel'};
  field('paper').classList.remove=()=>{};
  field('paper').scrollIntoView=()=>{};
  const original=sig.innerHTML;
  const range=context.document.createRange(); range.selectNodeContents(sig); selection.addRange(range);
  assert.equal(sig.innerHTML,original);
  const copied={};
  listeners.get('copy')({clipboardData:{setData(k,v){copied[k]=v}},preventDefault(){}});
  assert.match(copied['text/html'],/https:[^"]+logo.png/);
  assert.match(copied['text/html'],/border-right:1px solid/);
  assert.match(copied['text/plain'],/Solanus Casey/);
  selection.range.endOffset=0;
  listeners.get('copy')({clipboardData:{setData(){assert.fail('partial selection overwritten')}}});
  // Independent extension controls, eligible labels and legacy inline input.
  assert.doesNotMatch(field('fields').innerHTML, /Extension #/);
  for (const kind of ['Dir.','Office','Main','Mob.','Fax']) {
    for (const i of [3,4]) {
      field('kind'+i).value = kind;
      field('extOn'+i).checked = true;
      field('ext'+i).value = '2345';
      field('f'+i).value = '(313) 555-0146';
      const html=context.render();
      const eligible=['Dir.','Office','Main'].includes(kind);
      assert.equal(field('extToggle'+i).hidden, !eligible);
      assert.equal(field('extWrap'+i).hidden, !eligible);
      assert.equal(field('extOn'+i).disabled, !eligible);
      if(!eligible) {
        assert.equal(field('extOn'+i).checked,false);
        assert.doesNotMatch(context.phone('(313) 555-0146 ext. 2345',kind,'2345').href,/;ext=/);
        assert.equal(context.phone('(313) 555-0146 ext. 2345',kind,'2345').display,'(313) 555-0146');
      } else assert.match(html,/;ext=2345/);
    }
  }
  field('kind3').value = 'Dir.';
  field('f4').value = '(313) 555-0183';
  field('f3').value = '(313) 555-0146';
  field('extOn3').checked = true;
  field('ext3').value = '0123';
  field('extOn4').checked = true;
  field('ext4').value = '4567';
  field('kind4').value = 'Office';
  let extended = context.render();
  assert.match(extended, /tel:\+13135550146;ext=0123/);
  assert.match(extended, /tel:\+13135550183;ext=4567/);
  assert.match(extended, /Ext\.<\/b>&nbsp;0123/);
  assert.match(extended, /Ext\.<\/b>&nbsp;4567/);
  assert.equal(field('extWrap3').hidden, false);
  assert.equal(field('extWrap4').hidden, false);
  assert.doesNotMatch(extended, /resetScene|sky-bank|lightLayer|blessing|animation:/);
  field('extOn4').checked = false;
  extended = context.render();
  assert.doesNotMatch(extended, /;ext=4567/);
  assert.match(extended, /;ext=0123/);
  assert.equal(field('extWrap4').hidden, true);
  field('remember').checked = true;
  context.persist();
  assert.equal(JSON.parse(saved).extOn3, true);
  assert.equal(JSON.parse(saved).ext3, '0123');
  assert.equal(JSON.parse(saved).extOn4, false);
  field('mode').selectedIndex = 1;
  assert.doesNotMatch(context.render(), /<img/);
  field('mode').selectedIndex = 2;
  context.render();
  assert.match(vm.runInContext('plain',context), /Solanus Casey\nCapuchin Priest and Porter/);
  assert.match(vm.runInContext('plain',context), /555-0146 Ext\. 0123/);
  for (const [index,org,site] of [
    [1,'Capuchin Soup Kitchen','www.cskdetroit.org'],
    [2,'Solanus Casey Center','www.solanuscasey.org'],
    [0,'Capuchin Franciscan Province of St. Joseph','www.thecapuchins.org']
  ]) {
    Object.assign(field('preset'),{selectedIndex:index,value:org});
    context.document.oninput({target:{id:'preset'}});
    assert.equal(field('f2').value,org);
    assert.equal(field('f6').value,'https://'+site);
    assert.equal(field('f5').value,'scasey@example.org');
    assert.match(vm.runInContext('plain',context),/^Solanus Casey\nCapuchin Priest and Porter/);
  }
  field('preset').selectedIndex = 3;
  field('preset').value = 'Custom';
  context.document.oninput({target:{id:'preset'}});
  assert.equal(field('f2').value, '');
  assert.equal(field('f0').value, 'Solanus Casey');
  // Restoration starts with the old state, swaps only under the opaque cover,
  // and restores interactivity and default fields once the clouds have parted.
  field('f0').value = 'Edited Example';
  field('extOn3').checked = true;
  field('ext3').value = '0123';
  vm.runInContext('makeFlight=scene=>p=>scene.progress=p',context);
  context.restoreExample();
  assert.equal(field('resetScene').className, 'cover');
  assert.equal(field('f0').value, 'Edited Example');
  assert.equal(field('builder').inert, true);
  advance(400);
  assert.equal(field('f0').value,'Edited Example');
  assert.equal(field('resetScene').className,'cover');
  advance(3312);
  assert.equal(field('resetScene').className, 'part');
  assert.equal(field('resetScene').progress,.64);
  assert.equal(field('f0').value, 'Solanus Casey');
  assert.equal(field('extOn3').checked, false);
  assert.equal(field('ext3').value, '');
  assert.equal(saved, null);
  advance(700);
  assert.ok(field('resetScene').progress>.64);
  advance(2200);
  assert.equal(field('resetScene').hidden, true);
  assert.equal(field('builder').inert, false);
  // Explicit Escape finishes a second reset without trapping the user.
  field('f0').value='Second edited example';
  context.restoreExample();
  listeners.get('keydown')({key:'Escape',preventDefault(){}});
  assert.equal(field('f0').value,'Solanus Casey');
  assert.equal(field('resetScene').hidden,true);
  assert.equal(nextFrame,null);
  field('clear').onclick();
  for(const i of [0,1,3,4,5]) assert.equal(field('f'+i).value,'');
  assert.match(page, /id="jump"><span>Edit staff details<\/span><svg aria-hidden="true"/);
  assert.doesNotMatch(page,/jump\.textContent/);
}
console.log('Signature checks passed for hosted and local copies.');
