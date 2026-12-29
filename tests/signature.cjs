// Dependency-free smoke tests for the same generator shipped to Pages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const page = fs.readFileSync('docs/index.html', 'utf8');
const source = page.match(/<script>([\s\S]+?)<\/script>/)[1];
assert.equal(fs.readFileSync('docs/logo.png').subarray(1,4).toString(), 'PNG');
for (const baseURI of ['https://example.org/fork/', 'file:///tmp/docs/index.html']) {
  const nodes = {};
  const field = id => nodes[id] ??= {
    value: '', selectedIndex: 0, classList: { toggle() {} }, replaceChildren(){}, focus() {}
  };
  const context = vm.createContext({
    NodeFilter:{SHOW_TEXT:4}, clearTimeout(){}, matchMedia:()=>({matches:true}),
    document: { createTreeWalker:()=>({nextNode:()=>false}), getElementById: field, querySelectorAll: () => [], baseURI },
    location: new URL(baseURI), URL,
    localStorage: { getItem: () => null, removeItem() {} }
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
    assert.match(html, /Morgan Bell<\/b><br>Communications Manager/);
    assert.doesNotMatch(html, /lightLayer|blessing|animation:/);
    assert.match(html, /tel:\+13135550146;ext=35/);
    assert.match(html, /Dept\.<\/b>&nbsp;Community &amp; Outreach/);
    assert.match(html, /Loc\.<\/b>&nbsp;Detroit/);
    assert.match(html, /src="https:\/\//);
    if (baseURI.startsWith('https')) assert.ok(html.includes(baseURI+'logo.png'));
    assert.ok(field('sig').innerHTML.includes('src="logo.png"'));
    assert.ok(html.includes('line-height:'+Math.round(19*size/13)+'px'));
  }
  field('mode').selectedIndex = 1;
  assert.doesNotMatch(context.render(), /<img/);
  field('mode').selectedIndex = 2;
  context.render();
  assert.match(vm.runInContext('plain',context), /Morgan Bell\nCommunications Manager/);
  field('preset').selectedIndex = 3;
  field('preset').value = 'Custom';
  context.document.oninput({target:{id:'preset'}});
  assert.equal(field('f2').value, '');
  assert.equal(field('f0').value, 'Morgan Bell');
}
console.log('Signature checks passed for hosted and local copies.');
