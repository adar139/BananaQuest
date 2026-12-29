"""Run with Python 3.9+ using python play.py. No pip packages or network access needed."""
import argparse
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT=Path(__file__).resolve().parent
STATIC=ROOT / 'ui'
TYPES={'.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
       '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.ttf':'font/ttf',
       '.txt':'text/plain; charset=utf-8'}
FILES={f.name:(f,TYPES[f.suffix]) for f in STATIC.iterdir() if f.is_file() and f.suffix in TYPES}
WORLDS=json.loads((ROOT/'worlds.json').read_text(encoding='utf-8'))
LOCK=threading.Lock()
JOBS=threading.BoundedSemaphore(2)

def valid_id(num):
    return type(num) is int and 1<=num<=len(WORLDS)

def read_progress():
    data={'current':1,'drafts':{},'solved':{},'hints':{},'speed':1,'sound':False}
    try:
        loaded=json.loads(SAVE.read_text(encoding='utf-8'))
        if valid_id(loaded['current']) and all(isinstance(loaded[k],dict) for k in ['drafts','solved','hints']):
            data.update({k:loaded[k] for k in data if k in loaded})
    except (OSError,KeyError,ValueError,TypeError):
        pass
    return data

def persist():
    try:
        SAVE.parent.mkdir(parents=True,exist_ok=True)
        temp=SAVE.with_suffix('.'+str(os.getpid())+'.tmp')
        temp.write_text(json.dumps(PROGRESS,ensure_ascii=True,indent=2),encoding='utf-8')
        temp.replace(SAVE)
        return True
    except OSError:
        return False

def execute(lev,code):
    if not JOBS.acquire(blocking=False):
        return {'problem':'כבר יש שתי ריצות פעילות. המתן לסיומן ונסה שוב.'}
    try:
        worker=[sys.executable,'-I','-S','-B',str(ROOT/'runner.py')]
        result=subprocess.run(worker,input=json.dumps(dict(id=lev,code=code)).encode('ascii'),
                              capture_output=True,cwd=str(ROOT),
                              timeout=40 if lev==10 else 15 if lev>=8 else 4)
        if result.returncode!=0:
            return {'problem':'הקוד נעצר. בדוק שימוש בזיכרון, רקורסיה או מבנה קוד חריג.'}
        response=json.loads(result.stdout)
        with LOCK:
            if response['ok']:
                score=sum(r['energy'] for r in response['results'])
                pos=str(lev)
                old=PROGRESS['solved'].get(pos)
                if not old or score<=old['score']:
                    PROGRESS['solved'][pos]=dict(code=code,score=score)
            response['best']=PROGRESS['solved'].get(str(lev))
            response['saved']=persist() if response['ok'] else True
        return response
    except subprocess.TimeoutExpired:
        return {'problem':'זמן החישוב נגמר. בדוק לולאות שלא מסתיימות או מצבים שכבר נבדקו.'}
    except (OSError,ValueError):
        return {'problem':'ההפעלה נכשלה. בדוק שהקבצים חולצו יחד ונסה שוב.'}
    finally:
        JOBS.release()

class GameServer(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def reply(self,payload,ctype='application/json; charset=utf-8',status=200):
        body=payload if isinstance(payload,bytes) else json.dumps(payload,ensure_ascii=True).encode('ascii')
        try:
            self.send_response(status)
            self.send_header('Content-Type',ctype)
            self.send_header('Content-Length',str(len(body)))
            self.send_header('Cache-Control','private, max-age=3600' if ctype in ('image/png','font/ttf') else 'no-store')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
            self.end_headers()
            self.wfile.write(body)
        except (ConnectionError, BrokenPipeError):
            pass

    def allowed(self):
        return self.headers.get('Host')==HOST and self.path.startswith(PREFIX)

    def do_GET(self):
        if not self.allowed():
            return self.reply({},status=404)
        name=self.path[len(PREFIX):] or 'index.html'
        if name=='init':
            with LOCK:
                return self.reply({'worlds':WORLDS,'progress':PROGRESS,'version':f'{sys.version_info.major}.{sys.version_info.minor}'})
        if name in FILES:
            asset,ctype=FILES[name]
            return self.reply(asset.read_bytes(),ctype)
        self.reply({},status=404)

    def do_POST(self):
        if not (self.allowed() and self.headers.get('Origin')=='http://'+HOST
                and self.headers.get_content_type()=='application/json'
                and self.headers.get('X-Banana-Quest')=='1'):
            return self.reply({},status=403)
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=350000:raise ValueError
            obj=json.loads(self.rfile.read(size))
            lev,code=obj['id'],obj['code']
            if not valid_id(lev) or type(code) is not str or len(code)>50000:raise ValueError
            method=self.path[len(PREFIX):]
            if method=='run':
                return self.reply(execute(lev,code))
            if method=='save':
                hint,speed,sound,current=obj['hint'],obj['speed'],obj['sound'],obj['current']
                if not (type(hint) is int and 0<=hint<=3 and type(sound) is bool
                        and speed in (0.5,1,2,4,8) and valid_id(current)):raise ValueError
                with LOCK:
                    PROGRESS['drafts'][str(lev)]=code
                    PROGRESS['hints'][str(lev)]=hint
                    PROGRESS.update(current=current,speed=speed,sound=sound)
                    return self.reply({'saved':persist()})
        except (ValueError,KeyError,TypeError,RecursionError):
            return self.reply({'problem':'הבקשה אינה תקינה. בדוק שהקוד קצר מ־50,000 תווים.'},status=400)
        self.reply({},status=404)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Banana Quest — learn Python by playing')
    parser.add_argument('--no-browser',action='store_true',help='print the address without opening a browser')
    parser.add_argument('--save-dir',type=Path,default=Path.home()/'.banana-quest',help='optional save directory')
    config=parser.parse_args()
    SAVE=config.save_dir/'progress.json'
    PROGRESS=read_progress()
    PREFIX='/'+secrets.token_urlsafe(22)+'/'
    with ThreadingHTTPServer(('127.0.0.1',0),GameServer) as server:
        HOST='127.0.0.1:'+str(server.server_port)
        url='http://'+HOST+PREFIX
        print('\n  BANANA QUEST   /   Python\n\n  '+url+'\n\n  Keep this window open while playing.\n  Press Ctrl+C to quit.\n',flush=True)
        if not config.no_browser:
            threading.Timer(0.2,lambda:webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print('\nSee you next time!')

