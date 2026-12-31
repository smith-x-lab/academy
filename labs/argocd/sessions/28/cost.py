"""Simple budget model; inputs are illustrative monthly amounts, not provider prices."""
import argparse
p=argparse.ArgumentParser()
p.add_argument('--monthly-compute',type=float,default=210)
p.add_argument('--monthly-storage',type=float,default=30)
p.add_argument('--monthly-network',type=float,default=20)
p.add_argument('--teams',type=int,default=10)
p.add_argument('--apps',type=int,default=100)
a=p.parse_args()
if min(a.teams,a.apps)<1 or min(a.monthly_compute,a.monthly_storage,a.monthly_network)<0: p.error('invalid inputs')
cost=a.monthly_compute+a.monthly_storage+a.monthly_network
print(f'Monthly platform budget: ${cost:.2f}; per team: ${cost/a.teams:.2f}; per app: ${cost/a.apps:.2f}')
