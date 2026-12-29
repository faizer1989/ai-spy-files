import sys
import cv2 as c,numpy as np,json,csv
v=c.VideoCapture(sys.argv[1] if len(sys.argv) > 1 else 'input.mp4')
fps=v.get(c.CAP_PROP_FPS)
a=[]
while True:
 ok,f=v.read()
 if not ok:break
 a.append(c.cvtColor(f[240:280,690:745],c.COLOR_BGR2GRAY).mean())
with open('frames.csv','w') as out:
 w=csv.writer(out)
 w.writerow(['frame','seconds','gray_mean'])
 w.writerows((i,i/fps,x) for i,x in enumerate(a))
# The background drifts. Detect abrupt transitions only.
edges=np.flatnonzero(np.abs(np.diff(a))>15)+1
assert len(edges)%2==0
pulses=edges.reshape(-1,2)
unit=int(min(pulses[:,1]-pulses[:,0]))
groups=['']
rows=[]
prev=0
for start,end in pulses.tolist():
 gap=start-prev
 if prev and gap>=2*unit:groups.append('')
 symbol='.' if end-start<2*unit else '-'
 groups[-1]+=symbol
 rows.append(dict(start=start,end_exclusive=end,frames=end-start,gap_before_frames=gap,symbol=symbol))
 prev=end
alphabet=dict(zip('.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.'.split(),'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'))
result=dict(text=''.join(alphabet.get(g,'?') for g in groups),morse=groups,fps=fps,frames=len(a),roi_xyxy_exclusive=[690,240,745,280],unit_frames=unit,unit_seconds=unit/fps,pulses=rows,trailing_off_frames=len(a)-prev,min_edge_change=float(min(abs(np.diff(a)[edges-1]))),max_nonedge_change=float(max(abs(np.delete(np.diff(a),edges-1)))))
with open('answer.json','w') as out:json.dump(result,out,indent=2)
