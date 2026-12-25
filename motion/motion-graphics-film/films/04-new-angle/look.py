import numpy as np
def grade(c):
    c=np.maximum(c,0)*.80;g=c@np.float32([.3,.55,.15]);c=np.maximum(g[...,None]+(c-g[...,None])*1.10,0);l=c.max(-1,keepdims=True)+1e-6
    n=np.where(l>.62,.62+.38*(1-np.exp(-(l-.62)/.38)),l)         # soft shoulder on the peak, keeps hue
    c=c/l*n;c=c+(n-c)*np.clip((l-1.1)/2.2,0,1)*.55                 # only real highlights go to white
    return np.clip(c,0,1)**(1/2.2)
