# يولّد قيماً مرجعية مستقلة من SciPy
import json, numpy as np
from scipy import stats
ref={"crit":[[a,d,stats.chi2.isf(a,d)] for a in (0.1,0.05,0.025,0.01,0.001) for d in (1,2,3,4,5,6,8,10,15,20,30,50,100)],
 "p":[[x,d,stats.chi2.sf(x,d)] for x in (0,0.001,0.5,1,3.84,8.8,20,50,200) for d in (1,2,3,4,10,30,100)]}
g=stats.chisquare([30,14,22,14]); t=[[20,15,5],[10,25,25]]; c=stats.chi2_contingency(t,correction=False)
ref["gof"]={"obs":[30,14,22,14],"chi2":g.statistic,"p":g.pvalue}
ref["ind"]={"table":t,"chi2":c.statistic,"p":c.pvalue,"df":int(c.dof),"expected":c.expected_freq.tolist()}
json.dump(ref,open("tests/reference.json","w"))
