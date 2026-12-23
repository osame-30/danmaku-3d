// 開発フォルダから公開版を作り直す: node sync.mjs [開発フォルダ]
// 再配布できないモデル用のコードと、手元のPCのパスを取り除く。想定と違えば何も書かずに止まる。
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const here=import.meta.dirname,from=process.argv[2]??join(here,'../danmaku-depth');
const files=['night.css','night.js','night-art.js','night-music.js','night-patterns.js','night-rig.js','night-tracks.js','night-workshop.js','shrine-pixel.js'];
const read=name=>readFileSync(join(from,name),'utf8').replaceAll('\r\n','\n');

let page=read('星渡り-虹星夜行.html');
if(!page.includes("'ControlLeft'"))throw Error('開発フォルダに、公開版の新しいキー配置（Space 上昇・Ctrl 下降）がまだ入っていません');
function swap(what,old,next){
 const parts=page.split(old);
 if(parts.length!==2)throw Error(`${what}: ${parts.length-1}か所見つかりました（1か所のはず）`);
 page=parts.join(next);
}
swap('モデル読み込み','<script src="reimu.js"></script>\n','');
swap('手元のキャッシュ',/<script>\nif\(location\.hash==='#lab'\)\{\n const data=[^<]*<\/script>\n/,'');
// 作者に許諾を確かめるまで、神社の3Dモデルは公開しない。無ければ、神社のない景色になる。
swap('神社','<script src="night-shrine-data.js"></script>\n<script src="night-shrine.js"></script>\n','');
swap('コメント',/<!-- 東方Project 原作 [^>]*-->/,'<!-- 東方Projectの二次創作　原作 上海アリス幻樂団 ZUN　クレジットは README.md -->');
swap('説明文','<title>','<meta name="description" content="3D弾幕を飛び抜ける、東方Projectの二次創作ブラウザゲーム。">\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3Cpath d=\'M16 1l4 11 11 4-11 4-4 11-4-11L1 16l11-4z\' fill=\'%23ffdda2\'/%3E%3C/svg%3E">\n<title>');
swap('画面の表記','  <div id="footerKeys">',`  <div style="position:absolute;left:8%;bottom:1.9%;font-size:.95cqw;letter-spacing:.08em;color:#c7d5f4">本作は東方Projectの二次創作です　原作：上海アリス幻樂団 ZUN　<a href="https://github.com/osame-30/danmaku-3d#クレジット" target="_blank" rel="noopener" style="color:inherit;pointer-events:auto">クレジット</a></div>
  <div id="footerKeys">`);

swap('スマホの操作','<script src="night.js"></script>','<script src="night.js"></script>\n<script src="touch.js"></script>');

const out=[['index.html',page],...files.map(f=>[f,read(f)])];
for(const [name,text] of out){
 const leak=text.match(/file:\/\/\/|[A-Z]:[\\/]Users|reimu-v01|shrineData|src="reimu\.js"/);
 if(leak)throw Error(`${name} に公開できない記述: ${leak[0]}`);
}
for(const src of page.matchAll(/<script src="([^"]+)"/g))if(![...files,'touch.js'].includes(src[1]))throw Error('公開リストにないファイル: '+src[1]);
for(const [name,text] of out)writeFileSync(join(here,name),text);
console.log(out.length+' files written to '+here);
