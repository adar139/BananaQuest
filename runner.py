"""Banana Quest | Local Python challenge runner. Receives one JSON request on stdin.

Student code runs once from scratch per board. No reference solutions are used.
Events are [action, source_line, x, y, direction, energy, collected, keys].
"""
import ast
import builtins
import collections
import difflib
import heapq
import json
import math
import sys
from pathlib import Path
from types import SimpleNamespace

FILENAME = "my_quest.py"
DIRS = ((1, 0), (0, 1), (-1, 0), (0, -1))
BASIC = ('abs all any bin bool chr dict divmod enumerate filter float frozenset hex '
         'int isinstance len list map max min oct ord pow range repr reversed round '
         'set slice sorted str sum tuple zip next iter').split()
IMPORTS = {'heapq': ('heappush', 'heappop', 'heapify', 'heappushpop', 'nsmallest', 'nlargest'),
           'collections': ('deque', 'defaultdict', 'Counter'),
           'math': tuple(k for k in dir(math) if not k.startswith('_')),
           'itertools': ('permutations', 'combinations', 'product', 'chain', 'count', 'repeat')}

def local_import(name, globals=None, locals=None, fromlist=(), level=0):
    if name in IMPORTS and not level and all(k in IMPORTS[name] for k in (fromlist or ())):
        lib = builtins.__import__(name)
        return SimpleNamespace(**{k:getattr(lib,k) for k in IMPORTS[name]})
    raise Problem('אפשר לייבא כלי חישוב בלבד. ראה את מדריך המשחק.')

class Problem(Exception):
    def __init__(self, message, line=0):
        self.line = line
        super().__init__(message)

class Check(ast.NodeTransformer):
    """Reduce common accidents in a learning environment. Only run your own code."""
    def generic_visit(self, node):
        if isinstance(node, (ast.ClassDef, ast.AsyncFunctionDef, ast.AsyncFor, ast.With,
                             ast.AsyncWith, ast.Try, ast.Raise, ast.Delete)):
            raise Problem("המשחק תומך בפונקציות, לולאות ותנאים. המבנה הזה אינו זמין כאן.", node.lineno)
        if isinstance(node, ast.Name) and node.id.startswith('__'):
            raise Problem("בחר שם שאינו מתחיל בשני קווים תחתונים.", node.lineno)
        if isinstance(node, ast.Attribute) and node.attr.startswith('_'):
            raise Problem("השתמש רק בשיטות ציבוריות של פייתון.", node.lineno)
        if isinstance(node, ast.Import):
            if any(item.name not in IMPORTS for item in node.names):
                raise Problem("אפשר לייבא רק כלי חישוב מהמדריך.", node.lineno)
        if isinstance(node, ast.ImportFrom):
            if node.level or node.module not in IMPORTS or any(
                    item.name not in IMPORTS.get(node.module, ()) for item in node.names):
                raise Problem("הייבוא לא זמין במשחק. ראה את רשימת הכלים במדריך.", node.lineno)
        if isinstance(node, ast.Constant) and isinstance(node.value, str) and '__' in node.value:
            raise Problem("שמות פנימיים של פייתון אינם חלק משפת המשחק.", node.lineno)
        return super().generic_visit(node)

    def visit_For(self, node):
        self.generic_visit(node)
        tick = ast.Expr(ast.Call(func=ast.Name(id='__tick', ctx=ast.Load()), args=[], keywords=[]))
        node.body.insert(0, ast.copy_location(tick,node))
        return node

    visit_While = visit_For

def error_info(ex, names):
    line = getattr(ex,'line',0) or getattr(ex,'lineno',0)
    tb = ex.__traceback__
    while tb:
        if tb.tb_frame.f_code.co_filename == FILENAME: line = tb.tb_lineno
        tb = tb.tb_next
    reason = str(ex)[:230]
    if isinstance(ex, Problem):
        return line, reason
    if isinstance(ex, IndentationError):
        return line, 'בדוק הזחה. בתוך לולאה, תנאי או פונקציה מוסיפים ארבעה רווחים בתחילת השורה.'
    if isinstance(ex, SyntaxError):
        msg = ex.msg
        if "expected ':'" in msg:
            return line, 'חסרות נקודתיים בסוף השורה. לדוגמה  if front_is_clear():'
        if 'never closed' in msg or 'unmatched' in msg:
            return line, 'סוגריים לא תואמים. בדוק שלכל סוגר פותח יש סוגר סוגר.'
        return line, 'שגיאת תחביר. בדוק נקודתיים, סוגריים וסימני השוואה. ' + msg[:140]
    if isinstance(ex, NameError):
        bad = getattr(ex,'name','') or (reason.split("'")[1] if "'" in reason else '')
        match = difflib.get_close_matches(bad,names,n=1,cutoff=0.68)
        suggestion = (' אולי התכוונת ל־' + match[0] + '()') if match else ' בדוק איות ואת רשימת הפקודות בשלב.'
        return line, 'שם לא מוכר בקוד' + (' — '+bad[:60] if bad else '.') + suggestion
    if isinstance(ex, RecursionError):
        return line, 'עומק הרקורסיה גדול מדי. בדוק את תנאי העצירה ואת סימון האבנים שכבר ביקרת בהן.'
    if isinstance(ex, MemoryError):
        return line, 'נגמר הזיכרון שהוקצה לריצה. בדוק אם הנתונים נשמרים יותר מפעם אחת.'
    labels = {IndexError:'האינדקס מחוץ לטווח.',KeyError:'המפתח לא נמצא במילון.',
              TypeError:'בדוק את סוגי הערכים ואת מספר הארגומנטים.',
              ValueError:'ערך לא תקין.', ZeroDivisionError:'אי אפשר לחלק באפס.',
              AttributeError:'הפעולה לא זמינה עבור הערך הזה.'}
    return line, labels.get(type(ex),'הריצה נעצרה.')+' '+type(ex).__name__+': '+reason

class Jungle:
    def __init__(self, level, board):
        self.level = level['id']
        self.rows = tuple(board['grid'])
        self.h, self.w = len(self.rows), len(self.rows[0])
        self.limit = board.get('limit')
        self.home = level['home']
        self.fruit = set()
        self.next_to = {}
        for y,row in enumerate(self.rows):
            for x,c in enumerate(row):
                if c == 'S': self.start = (x,y)
                if c == 'B': self.fruit.add((x,y))
                if c != '#':
                    self.next_to[x,y] = tuple((x+i,y+j) for i,j in DIRS if
                        0<=x+i<self.w and 0<=y+j<self.h and self.rows[y+j][x+i]!='#')
        self.pos = self.start
        self.total = len(self.fruit)
        self.energy = self.facing = self.keys = 0
        self.steps = self.ticks = 0
        self.events, self.log = [], []
        self.commands = dict(move=self.move, pick=self.pick, turn_left=self.turn_left, turn_right=self.turn_right,
            on_banana=self.on_banana, front_is_clear=self.front_is_clear, left_is_clear=self.left_is_clear,
            right_is_clear=self.right_is_clear, at_start=self.at_start, bananas_left=self.bananas_left,
            facing=self.direction, print=self.output)
        if self.level >= 7:
            self.commands.update(position=self.position)
        if self.level >= 8:
            self.commands.update(grid=self.grid, neighbors=self.neighbors, go=self.go,
                                 energy_used=self.energy_used, energy_limit=self.energy_limit)
        if self.level == 10:
            self.commands.update(wait=self.wait, keys=self.held_keys)

    def tick(self):
        self.ticks += 1
        if self.ticks > (200_000 if self.level < 8 else 10_000_000):
            raise Problem('יותר מדי חזרות. בדוק אם תנאי העצירה משתנה בכל סיבוב.')

    def output(self, *values, sep=' ', end='\n'):
        if len(self.log) >= 100: return
        line = sep.join(str(v) for v in values)+end
        self.log.append([len(self.events),line[:1200]])

    def record(self, kind):
        if len(self.events)>=3500:
            raise Problem('עברת 3,500 פעולות. בדוק אם קוקו חוזר לאותו מצב שוב ושוב.')
        frame = sys._getframe(1)
        while frame and frame.f_code.co_filename != FILENAME:
            frame = frame.f_back
        line = frame.f_lineno if frame else 0
        self.events.append([kind,line,*self.pos,self.facing,self.energy,self.total-len(self.fruit),self.keys])

    def front_of(self, direction):
        dx,dy=DIRS[direction]
        x,y=self.pos
        return x+dx,y+dy

    def blocked(self, dest):
        if dest not in self.next_to[self.pos]:
            return 'כאן אין אבן צמודה. בדוק את כיוון החץ או השתמש ב־front_is_clear() לפני הצעד.'
        c = self.rows[dest[1]][dest[0]]
        if c == 'R' and not self.keys&1: return 'השער האדום נעול. צריך לעבור קודם במפתח האדום r.'
        if c == 'P' and not self.keys&2: return 'השער הסגול נעול. צריך לעבור קודם במפתח הסגול p.'
        if c == 'T' and (self.energy+1)%3: return 'שער הזמן סגור. האנרגיה אחרי הכניסה חייבת להתחלק ב־3. אפשר להמתין עם wait().'
        return ''

    def front_is_clear(self): return not self.blocked(self.front_of(self.facing))
    def left_is_clear(self): return not self.blocked(self.front_of((self.facing-1)%4))
    def right_is_clear(self): return not self.blocked(self.front_of((self.facing+1)%4))
    def at_start(self): return self.pos == self.start
    def on_banana(self): return self.pos in self.fruit
    def bananas_left(self): return len(self.fruit)
    def position(self): return self.pos
    def direction(self): return 'ESWN'[self.facing]
    def grid(self): return self.rows
    def energy_used(self): return self.energy
    def energy_limit(self): return self.limit
    def held_keys(self): return ('r' if self.keys&1 else '') + ('p' if self.keys&2 else '')

    def neighbors(self, cell):
        return self.next_to.get(tuple(cell), ())

    def turn_left(self):
        self.facing=(self.facing-1)%4
        self.record('l')

    def turn_right(self):
        self.facing=(self.facing+1)%4
        self.record('r')

    def spend(self, cost):
        if self.limit is not None and self.energy+cost>self.limit:
            raise Problem('הפעולה תחרוג מתקציב האנרגיה ('+str(self.limit)+'). חפש מסלול זול יותר לפני שתתחיל לנוע.')
        self.energy += cost

    def go(self, cell):
        dest = tuple(cell)
        if len(dest)!=2 or not all(type(v) is int for v in dest):
            raise Problem('העבר ל־go זוג מספרים שלמים, לדוגמה go((1, 2)).')
        reason = self.blocked(dest)
        if reason: raise Problem(reason)
        x,y = dest
        c = self.rows[y][x]
        self.spend(3 if c=='~' else 1)
        if c=='r': self.keys |= 1
        if c=='p': self.keys |= 2
        self.facing = DIRS.index((x-self.pos[0],y-self.pos[1]))
        self.pos = dest
        self.steps += 1
        self.record('m')

    def move(self):
        self.go(self.front_of(self.facing))

    def pick(self):
        if not self.on_banana():
            raise Problem('אין בננה על האבן של קוקו. עמוד על הבננה לפני האיסוף, או בדוק עם on_banana().')
        self.fruit.remove(self.pos)
        self.record('p')

    def wait(self):
        self.spend(1)
        self.record('w')

    def run(self, program, syntax):
        safe = {k:getattr(builtins,k) for k in BASIC}
        safe.update(__import__=local_import)
        scope = dict(__builtins__=safe, __tick=self.tick, deque=collections.deque,
                     heappush=heapq.heappush, heappop=heapq.heappop, **self.commands)
        error, line = '', 0
        try:
            if syntax: line,error=syntax
            else:
                exec(program,scope,scope)
                if self.on_banana():
                    error='הגעת לבננה! כדי להכניס אותה לתיק קרא ל־pick() על האבן הזו.'
                elif not self.events:
                    error='קוקו עדיין מחכה לפקודה. כתוב שם פקודה עם סוגריים, למשל move().'
                elif self.fruit:
                    error='הקוד הסתיים ונשארו בננות על המפה. בדוק היכן נעצר קוקו ונסה שוב.'
                elif self.home and not self.at_start():
                    error='כל הבננות בתיק! נשאר לחזור לאבן ההתחלה, המסומנת בדגל כחול.'
        except BaseException as ex:
            line,error=error_info(ex,list(self.commands)+BASIC)
        return dict(ok=not error, error=error, line=line, events=self.events, log=self.log,
                    steps=self.steps,energy=self.energy)

def evaluate(level, code):
    syntax = None
    program = None
    try:
        tree = ast.parse(code,filename=FILENAME)
        if len(code)>50000 or sum(1 for node in ast.walk(tree))>12000:
            raise Problem("הקוד ארוך מדי למשחק. נסה לפרק את הפתרון לפונקציות.")
        if level['id']==3 and not any(isinstance(n,(ast.For,ast.While)) for n in ast.walk(tree)):
            raise Problem('בשלב הזה צריך לתרגל לולאה. חפש רצף שחוזר והשתמש ב־for או ב־while.')
        commands=Jungle(level,level['maps'][0]).commands
        for node in ast.walk(tree):
            if isinstance(node, (ast.While,ast.If)):
                test=node.test
                if isinstance(test,ast.UnaryOp): test=test.operand
                if isinstance(test,ast.Name) and test.id in commands:
                    raise Problem('כדי להפעיל חיישן הוסף סוגריים לשם שלו, למשל '+test.id+'().',node.lineno)
            if isinstance(node,ast.Expr) and isinstance(node.value,ast.Name) and node.value.id in commands:
                raise Problem('כתבת את שם הפקודה. כדי להפעיל אותה הוסף סוגריים, למשל '+node.value.id+'().',node.lineno)
        checked=Check().visit(tree)
        program=compile(ast.fix_missing_locations(checked),FILENAME,'exec',dont_inherit=True)
    except BaseException as ex:
        syntax=error_info(ex,[])
    results=[Jungle(level,board).run(program,syntax) for board in level['maps']]
    return {'ok': all(r['ok'] for r in results), 'results':results}

def main():
    try:
        import resource
        size = 512*1024*1024
        if sys.platform.startswith('linux'):
            resource.setrlimit(resource.RLIMIT_AS,(size,size))
    except (ImportError,ValueError,OSError):
        pass
    request=json.load(sys.stdin.buffer)
    levels=json.loads(Path(__file__).with_name('worlds.json').read_text(encoding='utf-8'))
    reply=evaluate(levels[request['id']-1], request['code'])
    sys.stdout.buffer.write(json.dumps(reply,ensure_ascii=True).encode('ascii'))

if __name__=='__main__':
    main()

