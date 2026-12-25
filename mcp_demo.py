import json, subprocess, os, sys, pathlib, select, time
root=pathlib.Path(__file__).resolve().parent
receiver=root/'receiver'; evidence=root/'evidence'
p=subprocess.Popen([str(pathlib.Path(os.environ.get('KNOLO_BIN',str(root/'node_modules/.bin')))/'knolo-mcp'),'--config',str(receiver/'knolo-mcp.json')],env={**os.environ,'HOME':str(receiver)},stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
counter=0
def send(msg):
    p.stdin.write(json.dumps({'jsonrpc':'2.0',**msg})+'\n')
    p.stdin.flush()
def rpc(m,params=None):
    global counter
    counter+=1; i=counter
    message={'id':i,'method':m}
    if params is not None: message['params']=params
    send(message)
    stop=time.monotonic()+25
    while time.monotonic()<stop:
        if not select.select([p.stdout],[],[],max(0,stop-time.monotonic()))[0]: break
        line=p.stdout.readline()
        if not line: raise RuntimeError('server EOF')
        row=json.loads(line)
        if row.get('id')!=i: continue
        assert 'error' not in row,row
        assert not row['result'].get('isError'),row
        return row['result']
    raise TimeoutError(m)
def call(n,arg): return rpc('tools/call',{'name':n,'arguments':arg})['structuredContent']
queries=[('scope','Never infer completeness from selected pages or a successful parser run','Never infer completeness'),('approval','same revision with changed bytes different revision missing approval','Matching a filename or revision alone is insufficient'),('labels','positive canonical decimal n and no leading zeros namespaces duplicates','positive canonical decimal'),('xref','target label existing in another revision not evidence this revision is correct','A target label existing in another revision'),('decision','A PASS does not prove the actual artifact has the supplied hash','A PASS does not prove')]
out=[]
try:
    init=rpc('initialize',{'protocolVersion':'2025-11-25','capabilities':{},'clientInfo':{'name':'releasepacket-demo','version':'1.0.0'}}); assert init['serverInfo']['name']=='knolo',init
    send({'method':'notifications/initialized'})
    listed=rpc('tools/list'); assert {'knolo_search','knolo_get','knolo_verify','knolo_status'} <= {x['name'] for x in listed['tools']}
    for key,query,expected in queries:
        s=call('knolo_search',{'query':query,'imageIds':['skills']}); hit=s['hits'][0]; qr=s['receipts'][0]['receiptId']; assert qr.startswith('qr_')
        g=call('knolo_get',{k:hit[k] for k in ('imageId','objectId','stateRoot')})
        print(key,qr, str(g)[:190])
        assert expected in json.dumps(g), (expected,g)
        v=call('knolo_verify',{'imageId':'skills'}); assert v['results'][0]['valid'] and v['results'][0]['stateRoot']==hit['stateRoot']
        st=call('knolo_status',{}); assert st['mounts'][0]['stateRoot']==hit['stateRoot']
        assert json.loads(pathlib.Path(receiver,'audit',qr+'.json').read_text())['version']=='openclaw-knolo-query-v1'
        out.append({'key':key,'receiptId':qr,'search':s,'get':g,'verify':v,'status':st})
    pathlib.Path(evidence,'mcp-demo.json').write_text(json.dumps(out,indent=2)+'\n')
finally:
    p.terminate(); p.wait(timeout=10)
