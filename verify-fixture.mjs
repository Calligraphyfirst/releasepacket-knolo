import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {checkPacket} from './checker.mjs';

const root=new URL('./',import.meta.url);
const files={GUIDE:new URL('examples/guide.txt',root),APPENDIX:new URL('examples/appendix.txt',root)};
const hash=b=>createHash('sha256').update(b).digest('hex');
const packet=JSON.parse(readFileSync(new URL('examples/manifest.json',root),'utf8'));
function fromActualBytes(buffers) {
  const p=structuredClone(packet);
  for (const d of p.documents) {
    // Intentionally scoped to two bundled synthetic fixtures. No arbitrary file access.
    d.digest=hash(buffers[d.id]);
  }
  return checkPacket(p);
}
const original=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,readFileSync(v)]));
const a=fromActualBytes(original);
const b=fromActualBytes({...original,GUIDE:Buffer.concat([original.GUIDE,Buffer.from('Changed without a new review\n')])});
assert.equal(a.status,'PASS');
assert.equal(b.status,'HOLD');
assert.ok(b.problems.some(p=>p.code==='STALE_APPROVAL'&&p.subject==='GUIDE'));
console.log(JSON.stringify({original:a,changed:b,digests:Object.fromEntries(Object.entries(original).map(([k,v])=>[k,hash(v)]))},null,2));
