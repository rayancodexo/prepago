# Homepage lab measurements

Chromium 149 via tests/qa/qa.py, local static serving, signed out, isolated network and reduced motion. Three alternating runs of 917988e and the released build per viewport, fresh contexts, sampled about 2.5 seconds after load. Median values follow.

| Metric | Before | After |
|---|---:|---:|
| Same-origin resource entries | 111 | 38 |
| Decoded resource bytes | 1,932,556 | 703,082 |
| 390 px LCP | 1,088 ms | 960 ms |
| 1366 px LCP | 1,044 ms | 852 ms |
| 390 px layout shift sum | 0.01865 | 0 |
| 1366 px layout shift sum | 0.01369 | 0.01369 |

The loader no longer prefetches 51 workspace scripts on idle. Workspace styles keep their document order and receive their URLs on entry. Students with a stored session still initiate loading immediately. First sign-in may now wait for resources that used to be prefetched.

Resource Timing counts exclude the HTML navigation. Decoded bytes are not wire transfer sizes. Layout shift sums exclude recent input. These short local samples do not represent a full Lighthouse run, field Core Web Vitals, INP, slow mobile networks or authenticated load times. Timings overlap between builds. The most reliable change is the smaller resource set.
