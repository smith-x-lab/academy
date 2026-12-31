"""Small illustrative pre-review check, not a complete admission or security policy."""
from pathlib import Path
import sys,yaml
errors=[]
target=Path(sys.argv[1] if len(sys.argv)>1 else 'sessions/21')
for f in sorted(target.rglob('*.yaml')):
    for o in yaml.safe_load_all(f.read_text()):
        if not isinstance(o,dict): continue
        kind=o.get('kind')
        if kind=='Secret': errors.append(f'{f}: raw Secret needs review')
        if kind=='Application': specs=[o.get('spec',{})]
        elif kind=='ApplicationSet': specs=[o.get('spec',{}).get('template',{}).get('spec',{})]
        else: specs=[]
        for s in specs:
            if s.get('project') in ('default',None,''): errors.append(f'{f}: explicit non-default project required')
            if not s.get('destination',{}).get('namespace'): errors.append(f'{f}: explicit destination required')
            if (s.get('syncPolicy',{}).get('automated') or {}).get('allowEmpty') is True: errors.append(f'{f}: allowEmpty is unsafe by course policy')
print('\n'.join(errors) if errors else 'Review checks passed; human review still required.')
sys.exit(bool(errors))
