import json
from pathlib import Path
root=Path(__file__).resolve().parent; pub=root/'publisher'
for d in ['skills','managed-skills','empty-files','empty-memory','empty-transcripts','.grok']:(pub/d).mkdir(parents=True,exist_ok=True)
config={'output':str(pub/'.knolo/box'),'grokHome':str(pub/'.grok'),'agents':['box'],'agentId':'publisher','scopes':{'files':{'roots':[str(pub/'empty-files')]},'skills':{'roots':[str(pub/'skills'),str(pub/'managed-skills')]},'memory':{'roots':[str(pub/'empty-memory')]},'transcripts':{'roots':[str(pub/'empty-transcripts')]}}}
(pub/'box.config.json').write_text(json.dumps(config,indent=2))
