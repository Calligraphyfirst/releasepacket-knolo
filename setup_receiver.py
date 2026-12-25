import hashlib,json,shutil
from pathlib import Path
root=Path(__file__).resolve().parent; r=root/'receiver'; ev=root/'evidence'
for d in [r/'image',r/'audit']: d.mkdir(parents=True,exist_ok=True)
pin=json.loads((ev/'pins.json').read_text())['scopes']['skills']
for f in ['skills.v5','policy.json']:shutil.copyfile(ev/f,r/'image'/f)
assert hashlib.sha256((r/'image/skills.v5').read_bytes()).hexdigest()==pin['sha256']
conf={'agentId':'receiver','auditDir':str(r/'audit'),'mounts':[{'id':'skills','path':str(r/'image/skills.v5'),'sha256':pin['sha256'],'stateRoot':pin['stateRoot'],'policyPath':str(r/'image/policy.json'),'agents':['receiver'],'principal':'box:reader'}]}
(r/'knolo-mcp.json').write_text(json.dumps(conf,indent=2))
