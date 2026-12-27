#!/usr/bin/env python3
"""The notes players leave with N in the game (prompt 53): where they're kept, and the tool for working through them.

Each note is one file, feedback/notes/F-0001.json, with its picture beside it, F-0001.jpg. A note is open, in-progress, waiting
(on the user, with the reason in its summary) or resolved (with a short summary of what was done, and the version it was done in).

  python3 tools/feedback.py list [--all]          the notes still to do, or every one
  python3 tools/feedback.py show F-0003           one note, in full
  python3 tools/feedback.py start-run --by NAME   begin working through them: fails if another run is going, and prints what's to do
  python3 tools/feedback.py claim F-0003 --by NAME          this one is being worked on
  python3 tools/feedback.py resolve F-0003 --summary "..." [--version 0.262v] [--commit abc123]
  python3 tools/feedback.py wait F-0003 --summary "..."     it needs the user: say what for
  python3 tools/feedback.py duplicate F-0004 --of F-0003    the same thing as another note: it follows that one
  python3 tools/feedback.py reopen F-0003 [--summary "..."]
  python3 tools/feedback.py end-run --by NAME
  python3 tools/feedback.py watch                 waits until a new note comes in, prints which, and ends. One watcher at a time
"""
import argparse, base64, json, os, re, sys, time
from datetime import datetime, timezone

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOX = os.path.join(GAME, 'feedback')
NOTES = os.path.join(BOX, 'notes')
TRIGGER = os.path.join(BOX, 'trigger')     # the ids of notes that have come in since the last run began
RUN = os.path.join(BOX, 'run.lock')        # who is working through the notes, and since when
WATCH = os.path.join(BOX, 'watch.pid')     # the process waiting for the next note
STALE = 3 * 3600                           # a run or a claim older than this was dropped, and its notes are open again
STATUSES = ('open', 'in-progress', 'waiting', 'resolved')


def now():
    return datetime.now(timezone.utc).astimezone().isoformat(timespec='seconds')


def path_of(note_id):
    if not re.fullmatch(r'F-\d{4,}', note_id):
        sys.exit(f'{note_id} is not a note id, like F-0003')
    return os.path.join(NOTES, note_id + '.json')


def read(note_id):
    with open(path_of(note_id), encoding='utf-8') as f:
        return json.load(f)


def write(note):
    tmp = path_of(note['id']) + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(note, f, indent=1, ensure_ascii=False)
    os.replace(tmp, path_of(note['id']))


def every():
    if not os.path.isdir(NOTES):
        return []
    out = []
    for name in sorted(os.listdir(NOTES)):
        if re.fullmatch(r'F-\d{4,}\.json', name):
            try:
                out.append(read(name[:-5]))
            except (ValueError, OSError):
                pass
    return out


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except (OSError, ValueError):
        return False


def listening():
    """Whether something is waiting for the next note."""
    try:
        return alive(int(open(WATCH).read().split()[0]))
    except (OSError, ValueError, IndexError):
        return False


def add(body):
    """A new note, from the game. body: what the game sent. Gives back the note as kept."""
    os.makedirs(NOTES, exist_ok=True)
    shot = body.get('shot') or ''
    for _ in range(50):
        taken = [int(n[2:-5]) for n in os.listdir(NOTES) if re.fullmatch(r'F-\d{4,}\.json', n)]
        note_id = f'F-{max(taken, default=0) + 1:04d}'
        try:
            os.close(os.open(path_of(note_id), os.O_CREAT | os.O_EXCL | os.O_WRONLY))   # nobody else can take this number now
            break
        except FileExistsError:
            continue
    else:
        raise RuntimeError('could not find a free number')
    picture = None
    if shot.startswith('data:image/jpeg;base64,'):
        picture = note_id + '.jpg'
        with open(os.path.join(NOTES, picture), 'wb') as f:
            f.write(base64.b64decode(shot.split(',', 1)[1]))
    note = {
        'id': note_id, 'created': now(), 'status': 'open', 'test': bool(body.get('test')),
        'choices': [str(c)[:40] for c in (body.get('choices') or [])][:12], 'note': str(body.get('note') or '')[:2000],
        'picture': picture, 'context': body.get('context') or {}, 'summary': '', 'version': '', 'by': '',
        'history': [{'at': now(), 'status': 'open', 'by': 'the game'}],
    }
    write(note)
    if not note['test']:
        with open(TRIGGER, 'a', encoding='utf-8') as f:
            f.write(note_id + '\n')
    return note


def move(note_id, status, by='', summary=None, **more):
    note = read(note_id)
    note['status'] = status
    note['by'] = by
    if summary is not None:
        note['summary'] = summary
    note.update({k: v for k, v in more.items() if v})
    note['history'].append({k: v for k, v in {'at': now(), 'status': status, 'by': by, 'summary': summary}.items() if v})
    write(note)
    return note


def brief(note):
    """A note in a few lines, for a list."""
    c = note.get('context') or {}
    p = c.get('player') or {}
    where = f"{p.get('region') or '?'} ({p.get('x', '?')}, {p.get('y', '?')}) on {p.get('vehicle', '?')}"
    words = (note['note'] or '').replace('\n', ' ')
    tail = f" -> {note['summary']}" if note.get('summary') else ''
    return f"{note['id']}  {note['status']:<11}  {note['created'][:16]}  {c.get('version', '?'):<22}  [{', '.join(note['choices'])}]  {where}\n         {words[:200] or '(no words)'}{tail}"


def todo(include_test=False):
    """What a run should look at: open notes, and ones claimed so long ago that whoever had them has gone."""
    out = []
    for note in every():
        if note.get('test') and not include_test:
            continue
        if note['status'] == 'open':
            out.append(note)
        elif note['status'] == 'in-progress':
            last = note['history'][-1]['at']
            if time.time() - datetime.fromisoformat(last).timestamp() > STALE:
                out.append(move(note['id'], 'open', 'feedback.py', 'Claimed over three hours ago and never finished: open again.'))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='what', required=True)
    p = sub.add_parser('list'); p.add_argument('--all', action='store_true'); p.add_argument('--json', action='store_true')
    p = sub.add_parser('show'); p.add_argument('id')
    p = sub.add_parser('start-run'); p.add_argument('--by', required=True)
    p = sub.add_parser('end-run'); p.add_argument('--by', required=True)
    p = sub.add_parser('claim'); p.add_argument('id'); p.add_argument('--by', required=True)
    p = sub.add_parser('resolve'); p.add_argument('id'); p.add_argument('--summary', required=True); p.add_argument('--version', default=''); p.add_argument('--commit', default=''); p.add_argument('--by', default='')
    p = sub.add_parser('wait'); p.add_argument('id'); p.add_argument('--summary', required=True); p.add_argument('--by', default='')
    p = sub.add_parser('duplicate'); p.add_argument('id'); p.add_argument('--of', required=True); p.add_argument('--by', default='')
    p = sub.add_parser('reopen'); p.add_argument('id'); p.add_argument('--summary', default='Opened again.'); p.add_argument('--by', default='')
    sub.add_parser('watch')
    a = ap.parse_args()
    os.makedirs(NOTES, exist_ok=True)

    if a.what == 'list':
        notes = every() if a.all else [n for n in every() if n['status'] != 'resolved']
        if a.json:
            print(json.dumps(notes, indent=1, ensure_ascii=False))
        else:
            print('\n'.join(brief(n) for n in notes) or 'No notes to do.')
    elif a.what == 'show':
        note = read(a.id)
        print(json.dumps(note, indent=1, ensure_ascii=False))
        if note.get('picture'):
            print('picture:', os.path.join(NOTES, note['picture']))
    elif a.what == 'start-run':
        # one run at a time: the lock is a file only one process can make
        try:
            fd = os.open(RUN, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            who = open(RUN).read().strip()
            if time.time() - os.path.getmtime(RUN) < STALE:
                sys.exit(f'Another run is going: {who}. Leave it to that one.')
            os.remove(RUN)
            fd = os.open(RUN, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            print(f'(took over from a run that stopped: {who})')
        os.write(fd, f'{a.by} since {now()}\n'.encode())
        os.close(fd)
        open(TRIGGER, 'w').close()
        notes = todo()
        waiting = [n for n in every() if n['status'] == 'waiting' and not n.get('test')]
        print(f'{len(notes)} to do' + (f', {len(waiting)} waiting on the user (leave those)' if waiting else '') + ':')
        print('\n'.join(brief(n) for n in notes))
    elif a.what == 'end-run':
        try:
            if open(RUN).read().startswith(a.by + ' '):
                os.remove(RUN)
                print('Run ended.')
            else:
                print('The run lock is somebody else\'s: left alone.')
        except OSError:
            print('No run was going.')
    elif a.what == 'claim':
        note = read(a.id)
        if note['status'] == 'in-progress' and note.get('by') and note['by'] != a.by:
            sys.exit(f"{a.id} is already being worked on by {note['by']}.")
        if note['status'] == 'resolved':
            sys.exit(f'{a.id} is resolved already.')
        move(a.id, 'in-progress', a.by)
        print(f'{a.id} is yours.')
    elif a.what == 'resolve':
        move(a.id, 'resolved', a.by, a.summary, version=a.version, commit=a.commit)
        # anything marked as the same as this one is done with it
        for other in every():
            if other.get('duplicate_of') == a.id and other['status'] != 'resolved':
                move(other['id'], 'resolved', a.by, f'The same as {a.id}: {a.summary}', version=a.version, commit=a.commit)
        print(f'{a.id} resolved.')
    elif a.what == 'wait':
        move(a.id, 'waiting', a.by, a.summary)
        print(f'{a.id} is waiting on the user.')
    elif a.what == 'duplicate':
        read(a.of)
        move(a.id, 'in-progress', a.by, f'The same as {a.of}.', duplicate_of=a.of)
        print(f'{a.id} follows {a.of}.')
    elif a.what == 'reopen':
        move(a.id, 'open', a.by, a.summary)
        print(f'{a.id} is open again.')
    elif a.what == 'watch':
        if listening():
            print('Another watcher is already waiting. This one is not needed.')
            return
        with open(WATCH, 'w') as f:
            f.write(f'{os.getpid()} since {now()}\n')
        try:
            while True:
                if os.path.exists(TRIGGER) and os.path.getsize(TRIGGER) > 0 and not os.path.exists(RUN):
                    time.sleep(20)    # a little while, so that notes sent one after another are done together
                    print('New notes: ' + ' '.join(open(TRIGGER).read().split()))
                    return
                time.sleep(2)
        finally:
            try:
                if open(WATCH).read().split()[0] == str(os.getpid()):
                    os.remove(WATCH)
            except (OSError, IndexError):
                pass


if __name__ == '__main__':
    main()
