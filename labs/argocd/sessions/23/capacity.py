"""Illustrative planning arithmetic, not measured performance or a sizing guarantee."""
import argparse
p = argparse.ArgumentParser()
p.add_argument('--apps',type=int,default=400)
p.add_argument('--interval',type=float,default=180)
p.add_argument('--render-seconds',type=float,default=1.2)
p.add_argument('--workers',type=int,default=4)
p.add_argument('--cache-miss',type=float,default=.2)
a=p.parse_args()
if min(a.apps,a.interval,a.render_seconds,a.workers)<=0 or not 0<=a.cache_miss<=1:
    p.error('positive values required and cache-miss must be 0–1')
r=a.apps/a.interval*a.cache_miss
capacity=a.workers/a.render_seconds
print(f'Illustrative render arrival rate: {r:.2f}/s')
print(f'Ideal worker capacity: {capacity:.2f}/s')
print(f'Estimated utilization: {100*r/capacity:.1f}% (ignores bursts, retries, IO and shared resources)')
