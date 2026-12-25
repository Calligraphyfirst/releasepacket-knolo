export function checkPacket(packet) {
  const problems = [];
  const add = (code, subject, detail) => problems.push({code, subject, detail});
  const idOK = x => typeof x === 'string' && /^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(x);
  const revOK = x => typeof x === 'string' && /^[A-Z0-9][A-Z0-9._-]{0,31}$/.test(x);
  const digestOK=x=>typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
  const labelOK=x=>typeof x==='string'&&/^(FIG|TAB|APP)-[1-9][0-9]*$/.test(x);
  const arr=(v,name)=>{if(!Array.isArray(v)){add('MISSING_COVERAGE',name,'Expected explicit array, even when empty');return [];}return v;};
  if (!packet || typeof packet !== 'object') return {status:'HOLD',problems:[{code:'INVALID_PACKET',subject:'packet',detail:'Expected structured manifest'}]};
  const required=arr(packet.required,'required'), docs=arr(packet.documents,'documents'), approvals=arr(packet.approvals,'approvals');
  const expected=new Set(), indexed=new Map(), reviewed=new Map();
  for(const id of required){if(!idOK(id))add('INVALID_ID','required',String(id));else if(expected.has(id))add('DUP_REQUIRED',id,'Repeated required document');else expected.add(id);}
  if(!expected.size)add('MISSING_COVERAGE','required','Packet must name at least one required document');
  for(const d of docs){
    if(!d||!idOK(d.id)){add('INVALID_ID','documents','Document id malformed');continue;}
    if(indexed.has(d.id)){add('DUP_DOCUMENT',d.id,'Multiple manifests; do not select one');continue;}
    indexed.set(d.id,d);
    if(!expected.has(d.id))add('UNEXPECTED_DOCUMENT',d.id,'Not in required release scope');
    if(!revOK(d.revision)||!digestOK(d.digest))add('BAD_IDENTITY',d.id,'Malformed revision or exact SHA-256 digest');
    if(d.inventoryComplete!==true)add('MISSING_COVERAGE',d.id,'Label/reference extraction not attested complete');
  }
  for(const id of expected)if(!indexed.has(id))add('MISSING_DOCUMENT',id,'Required file not declared');
  for(const a of approvals){
    if(!a||!idOK(a.id)){add('INVALID_ID','approvals','Approval id malformed');continue;}
    if(reviewed.has(a.id)){add('DUP_APPROVAL',a.id,'Multiple approvals; do not select one');continue;}
    reviewed.set(a.id,a);
    if(!expected.has(a.id))add('UNEXPECTED_APPROVAL',a.id,'Approval outside required scope');
    if(!revOK(a.revision)||!digestOK(a.digest)||a.decision!=='APPROVED')add('BAD_APPROVAL',a.id,'Need approved revision plus exact artifact digest');
  }
  for(const [id,d] of indexed){const a=reviewed.get(id);if(!a)add('MISSING_APPROVAL',id,'No exact-revision review');else if(a.revision!==d.revision||a.digest!==d.digest)add('STALE_APPROVAL',id,'Approved revision or digest differs; do not infer approval from filename');}
  const labels=new Map();
  for(const [id,d] of indexed){
    const set=new Set();labels.set(id,set);
    for(const label of arr(d.labels,id+'.labels')){if(!labelOK(label))add('BAD_LABEL',id,String(label));else if(set.has(label))add('DUP_LABEL',id,label);else set.add(label);}
  }
  for(const [id,d] of indexed)for(const r of arr(d.refs,id+'.refs')){
    if(!r||!idOK(r.targetId)||!revOK(r.targetRevision)||!labelOK(r.label)){add('BAD_REFERENCE',id,'Exact document/revision/label required');continue;}
    const target=indexed.get(r.targetId);
    if(!target){add('UNRESOLVED_TARGET',id,r.targetId);continue;}
    if(r.targetRevision!==target.revision)add('REF_REVISION_MISMATCH',id,r.targetId+'@'+r.targetRevision+' != '+target.revision);
    if(!labels.get(r.targetId).has(r.label))add('UNRESOLVED_LABEL',id,r.targetId+':'+r.label);
  }
  problems.sort((a,b)=> [a.code,a.subject,a.detail].join('|').localeCompare([b.code,b.subject,b.detail].join('|'),'en'));
  return {status:problems.length?'HOLD':'PASS',problems};
}
