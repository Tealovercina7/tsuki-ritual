// Posting page for her: numbered images + copy buttons, one pin a day, alternating the posts.
//   node scripts/pin-kit.mjs <start YYYY-MM-DD> "<output folder>" <slug=Board name> [<slug=Board name> …]
import fs from 'node:fs';
import path from 'node:path';
const [start, out, ...sets] = process.argv.slice(2);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lists = sets.map((a) => { const [slug, board] = a.split('='); return JSON.parse(fs.readFileSync(`notes/pins/${slug}/pins.json`, 'utf8')).pins.map((p) => ({ ...p, slug, board })); });
const order = [];
for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) order.push(l[i]);
fs.mkdirSync(out, { recursive: true });
const rows = order.map((p, i) => {
  const d = new Date(Date.parse(`${start}T00:00:00Z`) + i * 864e5);
  const day = `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${'日月火水木金土'[d.getUTCDay()]}）`;
  if (p.title.length > 100 || p.description.length > 500) throw new Error(`too long: ${p.title}`);
  const file = `${i + 1}.png`;
  fs.copyFileSync(path.join('notes/pins', p.slug, p.image), path.join(out, file));
  return { ...p, day, file };
});
const F = [['タイトル', 'title'], ['説明文', 'description'], ['リンク', 'link'], ['ボード名', 'board']];
fs.writeFileSync(path.join(out, '投稿リスト.txt'), '\ufeff' + rows.map((r, i) => `■ ${i + 1}枚目　${r.day}　画像：${r.file}\r\n${F.map(([l, k]) => `【${l}】\r\n${r[k]}`).join('\r\n')}\r\n`).join('\r\n'));
fs.writeFileSync(path.join(out, '投稿ページ.html'), `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>ピン投稿ページ</title><style>
body{font:16px/1.6 "Yu Gothic UI",Meiryo,sans-serif;max-width:900px;margin:0 auto;padding:24px;background:#fbf7ef;color:#3b3447}
article{display:flex;gap:24px;background:#fff;border:1px solid #e8dcc8;border-radius:12px;padding:20px;margin:20px 0}article.done{opacity:.45}
img{width:200px;height:300px;flex:none}h2{margin:0 0 8px;font-size:20px}.f{display:flex;gap:12px;align-items:flex-start;border-top:1px solid #eee;padding:8px 0}
.f p{margin:0;flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px}.f b{display:block}button{flex:none;width:96px;padding:8px;border:0;border-radius:8px;background:#3b3447;color:#fff;font:inherit;font-size:14px;cursor:pointer}</style></head><body>
<h1>ピン投稿ページ</h1><p>上から順に、1日1枚。画像はこのページと同じフォルダの <b>1.png 〜 ${rows.length}.png</b> です。</p>
${rows.map((r, i) => `<article id="p${i + 1}"><img src="${r.file}" alt=""><div style="flex:1;min-width:0"><h2>${i + 1}枚目　${r.day}　<small>${r.file}</small></h2>${F.map(([l, k]) => `<div class="f"><p><b>${l}</b><span>${esc(r[k])}</span></p><button>コピー</button></div>`).join('')}<label><input type="checkbox"> 投稿した</label></div></article>`).join('\n')}
<script>
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=document.createElement('textarea');t.value=b.parentNode.querySelector('span').textContent;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();b.textContent=ok?'コピー済み':'失敗';setTimeout(()=>b.textContent='コピー',1500)});
document.querySelectorAll('input').forEach(c=>{const a=c.closest('article'),k='${start}-'+a.id;const s=()=>a.classList.toggle('done',c.checked);try{c.checked=localStorage[k]==='1'}catch{}s();c.onchange=()=>{try{localStorage[k]=c.checked?'1':''}catch{}s()}});
</script></body></html>`);
console.log(rows.map((r) => `${r.day} ${r.file} ${r.title} [${r.board}]`).join('\n'));
