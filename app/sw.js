/* Offline service worker. The precache block is written by scripts/build-precache.mjs. */
importScripts('js/sw-range.js'); // taoRange: Range (206) answers for cached audio, and the recordings to keep
// <precache>
const VERSION = '8c5468f5fe10';
const ART_VERSION = '3cfa7432';
const SEARCH_VERSION = 'e5345616';
const MODEL_VERSION = 'a31ada72';
const BGE_VERSION = '0295ce0d94c263ed';
const AUDIO_VERSION = '8a56d051';
const FILES = [
 "./",
 "css/app.css",
 "css/journal-browser.css",
 "data/art.json",
 "data/culture.json",
 "data/echoes.json",
 "data/glossary.json",
 "data/index.json",
 "data/lexicon.json",
 "data/listen.json",
 "data/map.json",
 "data/parallels-meditations.json",
 "data/passages/01.json",
 "data/passages/02.json",
 "data/passages/03.json",
 "data/passages/04.json",
 "data/passages/05.json",
 "data/passages/06.json",
 "data/passages/07.json",
 "data/passages/08.json",
 "data/passages/09.json",
 "data/passages/10.json",
 "data/passages/11.json",
 "data/passages/12.json",
 "data/passages/13.json",
 "data/passages/14.json",
 "data/passages/15.json",
 "data/passages/16.json",
 "data/passages/17.json",
 "data/passages/18.json",
 "data/passages/19.json",
 "data/passages/20.json",
 "data/passages/21.json",
 "data/passages/22.json",
 "data/passages/23.json",
 "data/passages/24.json",
 "data/passages/25.json",
 "data/passages/26.json",
 "data/passages/27.json",
 "data/passages/28.json",
 "data/passages/29.json",
 "data/passages/30.json",
 "data/passages/31.json",
 "data/passages/32.json",
 "data/passages/33.json",
 "data/passages/34.json",
 "data/passages/35.json",
 "data/passages/36.json",
 "data/passages/37.json",
 "data/passages/38.json",
 "data/passages/39.json",
 "data/passages/40.json",
 "data/passages/41.json",
 "data/passages/42.json",
 "data/passages/43.json",
 "data/passages/44.json",
 "data/passages/45.json",
 "data/passages/46.json",
 "data/passages/47.json",
 "data/passages/48.json",
 "data/passages/49.json",
 "data/passages/50.json",
 "data/passages/51.json",
 "data/passages/52.json",
 "data/passages/53.json",
 "data/passages/54.json",
 "data/passages/55.json",
 "data/passages/56.json",
 "data/passages/57.json",
 "data/passages/58.json",
 "data/passages/59.json",
 "data/passages/60.json",
 "data/passages/61.json",
 "data/passages/62.json",
 "data/passages/63.json",
 "data/passages/64.json",
 "data/passages/65.json",
 "data/passages/66.json",
 "data/passages/67.json",
 "data/passages/68.json",
 "data/passages/69.json",
 "data/passages/70.json",
 "data/passages/71.json",
 "data/passages/72.json",
 "data/passages/73.json",
 "data/passages/74.json",
 "data/passages/75.json",
 "data/passages/76.json",
 "data/passages/77.json",
 "data/passages/78.json",
 "data/passages/79.json",
 "data/passages/80.json",
 "data/passages/81.json",
 "data/rare-glyphs.json",
 "data/strokes/4e0b.json",
 "data/strokes/4e3b.json",
 "data/strokes/4e45.json",
 "data/strokes/4ea1.json",
 "data/strokes/4ea4.json",
 "data/strokes/4ec1.json",
 "data/strokes/4f01.json",
 "data/strokes/4f0f.json",
 "data/strokes/4f10.json",
 "data/strokes/4fe1.json",
 "data/strokes/5109.json",
 "data/strokes/5146.json",
 "data/strokes/5148.json",
 "data/strokes/514c.json",
 "data/strokes/5175.json",
 "data/strokes/517c.json",
 "data/strokes/5203.json",
 "data/strokes/52c7.json",
 "data/strokes/5316.json",
 "data/strokes/5320.json",
 "data/strokes/53ad.json",
 "data/strokes/53cd.json",
 "data/strokes/53d6.json",
 "data/strokes/53f8.json",
 "data/strokes/540d.json",
 "data/strokes/5473.json",
 "data/strokes/548e.json",
 "data/strokes/54c0.json",
 "data/strokes/5584.json",
 "data/strokes/55aa.json",
 "data/strokes/55c7.json",
 "data/strokes/5668.json",
 "data/strokes/570b.json",
 "data/strokes/5716.json",
 "data/strokes/57a2.json",
 "data/strokes/5875.json",
 "data/strokes/5916.json",
 "data/strokes/5927.json",
 "data/strokes/5937.json",
 "data/strokes/5949.json",
 "data/strokes/5951.json",
 "data/strokes/596a.json",
 "data/strokes/59d3.json",
 "data/strokes/5a01.json",
 "data/strokes/5b30.json",
 "data/strokes/5b54.json",
 "data/strokes/5b57.json",
 "data/strokes/5b5d.json",
 "data/strokes/5b69.json",
 "data/strokes/5b6b.json",
 "data/strokes/5ba2.json",
 "data/strokes/5bb0.json",
 "data/strokes/5bcc.json",
 "data/strokes/5bd2.json",
 "data/strokes/5bf5.json",
 "data/strokes/5bf6.json",
 "data/strokes/5de6.json",
 "data/strokes/5e2b.json",
 "data/strokes/5ec9.json",
 "data/strokes/5f31.json",
 "data/strokes/5f35.json",
 "data/strokes/5f37.json",
 "data/strokes/5fa1.json",
 "data/strokes/5fb7.json",
 "data/strokes/6028.json",
 "data/strokes/60a3.json",
 "data/strokes/611a.json",
 "data/strokes/6148.json",
 "data/strokes/61f7.json",
 "data/strokes/6236.json",
 "data/strokes/62d9.json",
 "data/strokes/6559.json",
 "data/strokes/6613.json",
 "data/strokes/6642.json",
 "data/strokes/665a.json",
 "data/strokes/66f2.json",
 "data/strokes/672b.json",
 "data/strokes/679c.json",
 "data/strokes/67d4.json",
 "data/strokes/67e2.json",
 "data/strokes/6839.json",
 "data/strokes/68c4.json",
 "data/strokes/68d8.json",
 "data/strokes/6b63.json",
 "data/strokes/6b66.json",
 "data/strokes/6b78.json",
 "data/strokes/6b7b.json",
 "data/strokes/6bcd.json",
 "data/strokes/6c11.json",
 "data/strokes/6c23.json",
 "data/strokes/6c34.json",
 "data/strokes/6c5f.json",
 "data/strokes/6c96.json",
 "data/strokes/6cd5.json",
 "data/strokes/6d89.json",
 "data/strokes/6de1.json",
 "data/strokes/70ba.json",
 "data/strokes/70f9.json",
 "data/strokes/7121.json",
 "data/strokes/7136.json",
 "data/strokes/71d5.json",
 "data/strokes/722d.json",
 "data/strokes/725d.json",
 "data/strokes/72d7.json",
 "data/strokes/7368.json",
 "data/strokes/7384.json",
 "data/strokes/7389.json",
 "data/strokes/7518.json",
 "data/strokes/751f.json",
 "data/strokes/754f.json",
 "data/strokes/755c.json",
 "data/strokes/75c5.json",
 "data/strokes/76c8.json",
 "data/strokes/76ca.json",
 "data/strokes/76dc.json",
 "data/strokes/76f2.json",
 "data/strokes/77e5.json",
 "data/strokes/795e.json",
 "data/strokes/796d.json",
 "data/strokes/798f.json",
 "data/strokes/79ae.json",
 "data/strokes/79c1.json",
 "data/strokes/7a05.json",
 "data/strokes/7b11.json",
 "data/strokes/7cbe.json",
 "data/strokes/7cde.json",
 "data/strokes/7d00.json",
 "data/strokes/7d20.json",
 "data/strokes/7d93.json",
 "data/strokes/7db2.json",
 "data/strokes/7f6a.json",
 "data/strokes/7f8e.json",
 "data/strokes/7fa9.json",
 "data/strokes/7fd2.json",
 "data/strokes/807e.json",
 "data/strokes/80b2.json",
 "data/strokes/80fd.json",
 "data/strokes/81e3.json",
 "data/strokes/81ea.json",
 "data/strokes/81f3.json",
 "data/strokes/82bb.json",
 "data/strokes/856a.json",
 "data/strokes/864e.json",
 "data/strokes/865f.json",
 "data/strokes/8863.json",
 "data/strokes/88dc.json",
 "data/strokes/89c0.json",
 "data/strokes/8a25.json",
 "data/strokes/8c37.json",
 "data/strokes/8c61.json",
 "data/strokes/8c6b.json",
 "data/strokes/8cac.json",
 "data/strokes/8cb4.json",
 "data/strokes/8ce2.json",
 "data/strokes/8d64.json",
 "data/strokes/8db3.json",
 "data/strokes/8eca.json",
 "data/strokes/8f14.json",
 "data/strokes/8faf.json",
 "data/strokes/8fb1.json",
 "data/strokes/9053.json",
 "data/strokes/914d.json",
 "data/strokes/91cd.json",
 "data/strokes/9589.json",
 "data/strokes/9593.json",
 "data/strokes/967d.json",
 "data/strokes/96de.json",
 "data/strokes/9748.json",
 "data/strokes/975c.json",
 "data/strokes/9806.json",
 "data/strokes/98a8.json",
 "data/strokes/98df.json",
 "data/strokes/99ac.json",
 "data/strokes/99b3.json",
 "data/strokes/9a55.json",
 "data/strokes/9aa8.json",
 "data/strokes/9b3c.json",
 "data/strokes/9b5a.json",
 "data/strokes/9bae.json",
 "data/strokes/9ed1.json",
 "data/text.json",
 "data/wing.json",
 "data/zh-lines.json",
 "fonts/ebgaramond-italic.woff2",
 "fonts/ebgaramond.woff2",
 "fonts/notoseriftc.woff2",
 "fonts/wenkaitc.woff2",
 "icons/apple-touch-icon.png",
 "icons/favicon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable.png",
 "js/app.js",
 "js/applink.js",
 "js/audio.js",
 "js/brush.js",
 "js/build-stamp.js",
 "js/connections.js",
 "js/data.js",
 "js/deep.js",
 "js/drafts.js",
 "js/draw-steps.js",
 "js/draw.js",
 "js/journal-browser.js",
 "js/journal-items.js",
 "js/journal.js",
 "js/listen.js",
 "js/margin.js",
 "js/markup.js",
 "js/moved.js",
 "js/notes.js",
 "js/parallels.js",
 "js/passage-query.js",
 "js/search-core.js",
 "js/search-count.js",
 "js/search-deep.js",
 "js/search-labels.js",
 "js/search-load.js",
 "js/share-menu.js",
 "js/share.js",
 "js/sheet.js",
 "js/start-sw-update.js",
 "js/store.js",
 "js/sw-range.js",
 "js/sw-update.js",
 "js/sync.js",
 "js/theme.js",
 "js/track.js",
 "js/trail.js",
 "js/ui.js",
 "js/views/about.js",
 "js/views/browse.js",
 "js/views/draw-stage.js",
 "js/views/draw.js",
 "js/views/how.js",
 "js/views/journal.js",
 "js/views/library.js",
 "js/views/passage.js",
 "js/views/search.js",
 "js/views/sync-ui.js",
 "js/words.js",
 "manifest.webmanifest"
];
const SUMS = [
 "vkW1XEswNe48aZfH+P5iuKoLfobD6tSWQUB/NFtxfwc=",
 "RR4ncFlu7iuPBy6gB79AXAZ3yBlQ2MUgLkxu2vN0XNE=",
 "Jj7wv+Zfi2JjoAJryeLVmv+NEM7Md1/3voVQQA20N5c=",
 "rd1iYUllBG4Es7nKA3aY2+ahsOsQcaOUPCfnHm0wrqg=",
 "gkyEEWyaNrCoq2VsKUPtLzakZ6Rpe5XUwmTnnBHsBK4=",
 "KUP8p74iSGz5Gfg0XkwJWER8ByU/bSWhxfts3oy/w4c=",
 "xK0h64ImdFFcDkBUtAZ2KGwMNKRXah7JFIwMCOlHJ9E=",
 "NATFoGj4esmGH+9rlP1bO2FcfPy7VCAxGDdRiez9wAA=",
 "uSgHz7cCKu64B5V1c/gU/iYiS7cjNoC3WKugGwh6oY0=",
 "XzzhggJkCLzAF9arC2FR5X3FjMdrYthAaH3S/aDE0eY=",
 "EQZcuuaoDisIeO2CIAmekwG5rZWs+MEFxQdsDvcfsqI=",
 "sW8fGMDiS3Uy+bSLIxfurbUxWq2L7BKgKfwPVrWcYkI=",
 "TWZPjLHyuZg6rrLuBIRnxtBZuPCtjwBuAsmbo7TLOCM=",
 "seLnk6Q8ICRPgHiqcX4G0gZAg/2vnZUvWwDS47nbp4M=",
 "vZ9QhJn0R1TdqLdnMFWyyybX1Uf3inCOPuMkT3WA+MA=",
 "IDVkestfLyHIGoooI/ER6Ac5F5EQzO3dd/j6srws7OU=",
 "dVF5X5IpOcRrOY5MAG2t6n+WQ22rK0MBrfUtFhIY/Do=",
 "6fUWENh79Ka7x/kdMhLNGbW57YiNgDv/HP6Y2IGkZaA=",
 "T6kqFe6ZcEAE5Ii/G3mWzfwLaI/PcB1GlvSnoeapp7I=",
 "BC60615+a7/KVzOrAWZAwetyH83JJ03V6zdMJR4+atI=",
 "gUldWUYQPnW2T8xCmp8wN9Llr9ABRoInLBcb0Ef8kLk=",
 "lD6P8r7R6d6mpdsqQN+HXlemXTivClRG9uziNzWfjE8=",
 "YIQrjUgxihxtQmpi8pHuZjHIAkWIKCAzjZPOdqrBj+I=",
 "Zl4U1nCfjG7is6V0RmYcRWKxkxVkonQlLfXCDworDyo=",
 "rBAc9FCdhwqljFhTkwLuvY6r7UQu6uqJfO6ftVL3awk=",
 "C/kz4b5HOvb0+1NA/cyLjh9isprABSPHxachhgNXBDU=",
 "fss9DL3BkVY345I0XGMLFC+ah84lWPiyTPzQOabMQY0=",
 "SkHQuORuIWkhbL5pRDX81GrtPAKqMZHXvg3HrqqBIko=",
 "nUIhVBsgl0vGHFa0l0JvQaJeYh8KpAJrJ9keLwK5PCc=",
 "f3kqONsstjkbB190KMqheYQlM7fyWxdKBnzMVd/kJ6k=",
 "dcVuqEvn3Jv3ptidTsfjMREwHgKGLl7YlO/WlRRXeyE=",
 "s4YYS6sq8/j9UkD8I94z5AWuesftwcudpeI4lkaXbh8=",
 "MfsCtTo5LAGZr54ccNbWWBhvkSNgeV54MzF4pFc1HtA=",
 "ZWz6g2WmgCCQAc/qzwXzaZKjnZJifc8hl6vw3CiUMo4=",
 "dgaL3P+L4Uw50pZz0JydCtRtIEGl0JGgGwrEhu7cEpA=",
 "iUsVrbUF0DqOphsagYsowHbmMdmZX+yW7Y9RHrHvLPk=",
 "WPvXpOviDGuePjEAXJozs6oVzCTZTBGqnsFB1cwwh4I=",
 "jNiW+ylq9pdN3AvodamKyhqiSMZJcOgLymDrLOAWkzU=",
 "mbgmvoQJQeTTH7x5ESBQpd1woiutGb6MnT+HjNRjCTg=",
 "hBZZKubng6HS/J+Hx9BNMoMn6EsmO5iAdgCAiHjtsNM=",
 "IwG/gZnht7bPq42NxAVt0a9TeAN4Vwn1dln2V44fpK8=",
 "DCiDT2pLAkB3AjJms9CpdRzn0X9TD4eCSYoYjpNnPy0=",
 "Mw9e3UrVA2fARDCR/36wgqJChHXsLIOAFKxkJ5+Qzpk=",
 "Fs9qGQakruWg9dxn9oEiiW93IRG/GwO/zYN4tslhpM4=",
 "msp9wWJEiqYw0JW6+3FU6AlXp3hoXtbqAx/v2o+hRw0=",
 "Q+BhFnZCdCS2VroW9XVdfIhFL0cA4A3WAOy5zFq/Wkw=",
 "Angf3/sE5YTnQT1lOJHtQ2dI2QmCuyLgSIriP0Owj1s=",
 "4O/uwAEzubV6PvX3hYl2ZSyv+txMZALIjfsp96G7OcI=",
 "HHJI/cz3LqWJwrICBNeKTLFbMtpT+Ls4ItxVfEqox3E=",
 "IhZjtwrYwvcYfVPCBkit2SxIvBViHDyPavy5pqtHNDk=",
 "X0kP+jY5dl9NVxedRxAb3O+SvBWf/bekWhIBCi3+Kdo=",
 "BQTJRDV8ord3TOiMCuxQEIJoqXp1mSvJGTKS+pFlOkc=",
 "OBxfoBL7UeyMAa7Pc/aVlleq7yAWc01UcYtww+BZS3w=",
 "2JDIGsIgAIJDywEEP07UWFlF09QjKonhy5KWS9g+2s0=",
 "PtPRcXlSYB+rCOYbWqEJG9d7tBVguGNsNYZXl0vdn3o=",
 "jFPQ4TCjZzS7LASV6g8RLDQewKV4/NLJJbtidxJF/yQ=",
 "WpUuHvHKmqsVEHhuKPM9tEuGqutH2EyQqWY/2ursiro=",
 "zwsPCir7BJWQf2xxgIaOSay//lh+wgmLvokeo3YX7IY=",
 "/UULf3/osdrdAuv57AW6S2l2h8ze3m1VIuckRUa2RXM=",
 "NPDCzPVLVuT4UPDdysCqomG8poIpcyBGg10XCK3C2Ko=",
 "lY5S89b+yBMAOlZ2ByOzlgp5kUaRnomud7cxSwAJMlU=",
 "j16s4EE4wMsBCjARFDj9IrPPcHpSACSaO7lUw1dG5Yk=",
 "jtNRIypy5qEg85YBiDz84JxOtt3zIgWX7yXplAgeMrk=",
 "S2oBFyWLa0ARp/wWg9/de4S3WdHbDRFMmeKAs7X4IQY=",
 "I4xFxqSInqDRueV/ycEK8V45GOJr4j5qIUmTTbDC4xQ=",
 "fZ5gYbgUL2/B5OqIraQWpQ1cmQ10uCDrJpEarIirIK8=",
 "94HxbFcL5NmSciyDMtAaB0vfROrF+GWZwuK0MBr+fwk=",
 "esfKw0Sug1LABF/420txQq9hvIIX3c/MRtWVe+l68cw=",
 "ZQK+z9n/1vvK4Ckdl+KCqcMcXK9y31kWhS64cZyWM34=",
 "rW9zw2SIF1quKDYtCNVj2t2lwzbcvP+/SRp/Vypb3jw=",
 "bk8LPZmToYIqyTNOYptxYF0ZZ92MlxOKswawiZSR4wc=",
 "2WvO/tBNmmO5Fhi1quAX/eqhAm295KTeIbeMf2BL3j8=",
 "3ldh6B1cFRdaR7K+i61ml2MbB+4BvMEKbWmmu4ImKp4=",
 "Nq3HODBkrynz4PCBZYZcpV8mfRXYJr7dzU50jI5jLsg=",
 "r63PVhEKPc24d+7TRBEH9MxC3KGo7stRlwBMUrEnXAk=",
 "bvnWmDggsECQQYMfs4Qc8skfBbwAMshv8qjx+CtNnR8=",
 "rZ6k1hPzkXtCfGeNERryFj7oM/fJJ0nmVk8CHaPsbhg=",
 "As9AW72Hs34R/4mTrbIggvAq/dT5116IijNaAhBpfrI=",
 "kxDQ9/pCa8+vz/N+kChA40JDygF/doEyQvuLw4YpFwo=",
 "og1gk404ieHSEPrBDW+EXukzXaFWyZfhsUD9RPc5KDs=",
 "5MtOg5B/25dG6uObeFpx/PLdrEE0x57TA3GZ+7hf+Qk=",
 "RdjV0tXOb0u4wpEV/lQjJoBPaWYRirQBPzFbj8l30rw=",
 "aH8jPRpxgTwg+piXzlcMnzUYLg9bDkgUOpb8YP2Yo+A=",
 "ZKYPUMo19daUPsnNIzqn8YEZ/Af4Kb5yC1hrc63+8ng=",
 "MM02fsMCzjL9Tu21xGdfC87ZBMSii2FN5oi7/DgrinI=",
 "FaKRnEdb12CeJ0jN+h1RThisCYDly/GM1i6IZ3qsSg0=",
 "caez48rM68+yNvANnOucK1smCEJSWDBwJKblnmkjhz0=",
 "o13QAi5SDqoouygakAyTo0guqC9rghFEr4QOEtxfrl8=",
 "4dlnyMBiWZkW/7atuenG8TY1u29j5d5fBaFQRYSIzjs=",
 "9LgbUK8elY9fne2dM35S2KMbtUt40ghPcpg/rYWE+CE=",
 "wofwJ9wyQomzrglFrP+hILFcL0OVkClRp+GZD+kxUoQ=",
 "auJMZDDm926H/YVvpGAQCdcHydGEXHRNhTBUL7byXhQ=",
 "e2myNIo6cjolru5UgHSX5EualU+96H/reu/6PzJne8E=",
 "Wu9fLPAyyoLFETk4B2Fes4lRYT3ZhLjmm7Rhn6XFaXI=",
 "/VVlBYhJSMiRxUBHQ2LhP/z5kc+zyZOr4xWb4eq2+/k=",
 "0JQSqGnKDxwCh4+rlBhRqJtcSeFHFIEJKVdqeTx7iYI=",
 "Ur3sgdgBnbrkEVfkfbMKjhw4qGQW53DhlxmE7ZiOe7E=",
 "y3LEwcK1KO1BZeUumHqWWcOezo3qUPt+24XlBwHQ+Tg=",
 "cJ9X4YEEjI7TECVK9z4EKn4lUGFAPUDStOXz1TOrdSk=",
 "fqB4H6vqOHUYDpOBBnOnB53mR2J5HHdT7TEm0nkOctY=",
 "OStcsq8IisfMzC34fAbjY6Fyo+7xSaXb+88veyMfqzM=",
 "BMWgv5j5RG1hAvRneMhabywwTjqMUeMbIIgidXn+Lmo=",
 "dhiew44zeMkIcuWKZU8+gQjSzRVNa5sRqkYpyT3jfxE=",
 "miraEbnylylbfP+eF5WUBz7Q9E4UVXHmui9V3KpRSE8=",
 "HYcVbeR5XEdT67gZwEvTnGGkFbAywXKoTiix2QTvX54=",
 "Yp+Mm7XP2Rl+ypY5+aOe4FLITnfeUwkCEXGdc4ndlBE=",
 "mT5Ng+PYSTZlvPmxwzEPs/A5Dh8MCCCXrtct959sXq4=",
 "OO3ElLrhJxy5GeFMQLZ89WFt24Rg8hzuh7F9PGUsXPg=",
 "vLNqoybmXMMD86k65hiMUyUNH9P+pwxJmIAqqpAFG14=",
 "sRLvG+qjkiVBdVW/DvcYFWd8Tq3NXvBK7bJe5x+jvBY=",
 "XYlOO+As8PspI9PCEqdg3jjZnEEOrX7100/WHUADMRs=",
 "d36w3rKzfzdp289UjTgAXWcDmMzXYVyp1qj/fga06Wo=",
 "hTzUy1wIQnajom/U1TK/O1TonmL6HX/mh+lgIMqeBpI=",
 "z4xqrH2Iov6JpGVxm5fhxvULo25ky8TyZ4ANhkLxnqI=",
 "CXBJ7zoEUma5BRaLRTjb93JyIAIIkuYofxRLvG/rUpg=",
 "ARX0+CvnKtUmspd/p/7renl1BPpG7yLf1kp2vF2QxZs=",
 "v7WNa2kY4rmOXoVfSqzyQOKgxp3HlIwdUk+xryWIq2Q=",
 "RL1RhziibDdbcVbTlbbBQpQHVGRR9XM0EMNepgMLK80=",
 "fGg1aJaREHBVsE/AzpRB7ave5mivcB+huG2EYvV4APM=",
 "mPmptLV1lCtymWGxaB5BviE9TqyIMDFplESgITZbAPc=",
 "f3GTr2+eQJyABAUicvVJgaz3hQUrHSA/v5HcnA4IgII=",
 "3UB7x+iN5NPE3qoqC/p051y/DeiDyDBJXtdALmebjl0=",
 "A3PuBsrNwOyniNgazjRkk3sU0/pM9Obrshs5SWStlJA=",
 "nMvII5ARWo4C0LmIW7gZgVccdZiZZropnBBO2YcXbFQ=",
 "eyUxRRogBtRwgGUDSLbqwINep+wh2JkPSAYnFImy6uQ=",
 "rt10vdoWmJSuO3NOHLrJqIoTnJtVNu9acGyhp8FheCk=",
 "uZF+GCLCHNU56S8b+Kz2av1uz6et9ULf4ucjHk0HdZY=",
 "AHXn40OmMT72lC+q1TJyUm8ExfZ1OjbA+H4tH4qqsCA=",
 "YUmCZgp/ptpNj3sdwMVZeTX2hwzRbwhXO/jZSWxJNOI=",
 "ILnCpoNL8KgGoTDSE8pHR7SoxC2CUIieZslBrJrchK8=",
 "ldF+sZdKjT7tpN4bzjkbsVqJ4HS1TTzptuTIScrhL3Y=",
 "3AHIy5nmW21vu0/IC1OQvZqKzozP0FApNW72z7xTmBw=",
 "TV/CHyvZW9FoHXoziASySlApkw7EcTTcKWRIwDEm+/g=",
 "z9rNeb9Am67rCbqH7Ti0FHG9fKeiJ9K/6eO4eIWthkk=",
 "aC6kW5DQI3cPRZtVyvXYXGxrMSPpAbQDLReGvZQvhUo=",
 "Mpm++OliMLvndNCBinvVWvsd986CsAP92Omth1n0XpA=",
 "7ba4oHfEGy5UoSpg3U6X4HQO08GedeOv7ng8VL9V83w=",
 "OMzaWhf9YVXYPcDAZNuAzTnoSN8hZSZLytYAAKXEgYU=",
 "zs5GsByzTjtKbXWLpAI7y9E4gba8i6CZS7Ew2k0h5o0=",
 "IRZY1etPp+lICiXBzfV9RxgOZaqQSVmHtHuIT0v7ueU=",
 "xg2lhF7/Gkzni4/kIphnGVAZYEhF4HF+3EER2ViNQ5U=",
 "1BIqc7xkBn6uRrc8/IlFk1v1Uy25nTxDqanHo0ZPGr4=",
 "DFql4SrLtRx5dvBEig/aJ2JVg3sKggIwYzyUNB0eFmk=",
 "mPG7YhIPYYz6mA1gg3YXCxdCFQaz/9tlfJKl5S3FWhA=",
 "JajTcFXMjrITGDqaDSwdJE6zt28KUtuTE9zjAnXh+Lg=",
 "eDXKQZF5hGZ/8A9bEWsbar43hDgE7EWKtsZnJImQR3Y=",
 "nj/TXu0uj6sGjoejGirbih2M2J4kbvsGnuiN9i0md/g=",
 "+EQ/V9T3t0gCs8JeiQR1C9oeKydBUYUM3LuNFC3kX/A=",
 "vL8ls/AikK4nM4c181X2XOLtwyfTNHu7vJlcPLFQhQ4=",
 "wWD7TdU8XzXWjnBwCr1LR2dr8PFu8htsluU6wt5O+/I=",
 "+58gNpVd1X8Ua71i+YOrfhqik+JTmnz6ho6n4I4JUyQ=",
 "c66CPwKZgqFKRjyaJL33CpUk5wwYEeSahWXNoLgjlG0=",
 "uzTmeObzidRYQDLxeOUnaLODawpa1kw6zhmlatQpR1s=",
 "QzD4NBoJPgNK0wTFcLqw6+C1SwBYQUepgJVtAzze5zQ=",
 "gXLE102LqbO6/NMJ2Q9Xx/HSLwVNDe2IC/1/LQ3TDzM=",
 "TrISCGdsScHBOJMwurj/tOvM7WeGXHaS59XZJdmYAs0=",
 "JBpOpcGoaf738dH0MsFTwunTG+/APxSJr6rc/K3AefM=",
 "05kbx9VHfaT28K1aD8CQcUDojx6lqD8izERyF6pUYA4=",
 "5uKjuWMDfK+06ozDDDaNdsPDduq4fcHla9CvEaamg18=",
 "3mCq6A6kPshkoKK9GJf0sGzGkG/VKfRtTJNI5BIDMC0=",
 "25RF0RGqBsQmliiT+fpsYmAx65fhEmczmWgPjjLaYEA=",
 "pFET/MvKFSuqqKH4u2p9rsOJEApAiy4gShyl50OhqQE=",
 "2JGqBGYYfj8UkwiMTe6QeYrrjLPQKk0zx1hWxy4JAME=",
 "GgqMslTNwmjM7tu378ZjN1DLnvU23K+37xCM1Yvoic4=",
 "RTESy5YMlaUEKOdQsId2zy0bO3O6X0X4/ATAZqRvIGY=",
 "xi6pV83ZEsRalYFbrPGd1IwTa30g/+/ZrPGK/+IMv2Q=",
 "rOUQutuaEYKiVE7d+9Nepn3PbnnLry6JZAKrhsN88i4=",
 "RVcHu9l/6t5KoswcKQBWnIiHtCNVJE0Wg5vqH1h4m1o=",
 "abRXmaSdBh6HbP5TP4xOh89cE88uD6qY48QIQmgtqJo=",
 "yAVyi+TRjYdDDLpVz21Man2LG7E1BahTaxr377pXVBE=",
 "U1DE07TBRVA54tKQF2L1WS9r4sqx3SbWZ7jx5JAkCpg=",
 "EE++diUasKg2+oIikKhf2VOK4o6EPdOqwozVTxd7h5A=",
 "HULKAEM244s78j1Z56XqLy24Zu5kuI3fgnoqCEPlPGQ=",
 "rZVMMXgstlwh8rXEsvJ8n4FyGRzmP+uCCLxfQnPhfTI=",
 "6hpwKJJ7d8y2gvN293Gks90MauNPYoevdGybOLvoyqk=",
 "jnG+FTj4aPArYFkWXsCbe94yjrfcvXDZmgQ4GMK2Lfc=",
 "1KNvCRtsHw6MkFasdIGD/481d9/prTsyZn2gUyIGdU4=",
 "aUy4sYND9DwByWok9tHTbwxH7qTFxp+6jlkPxJxQUpQ=",
 "YUQcMNOrL4PxjaBzRdOksb5cJ2gQ7mn7/QcXcw3kTpw=",
 "C+QHxiaIQkHgzPAkfKMRK4YUhFM7T3kcRvYIhQD5mwg=",
 "7ez/JvdrFDbylG1Pev84fKTik6JuJjBKqJ8sjRZxpYI=",
 "pQNtrZhmoOkAvasJHMRWCBADse1NXcPMvpI4z7+D1pA=",
 "H2JqRSku4AbauU6UciODeSgFYX+e2mhig5TfqRC6o0E=",
 "CPibQKTQMUz8GqMJVVJWSWyxEavd6d558AQIfO64fLQ=",
 "TbDamDAHmh/vrc0pfcPmh4HC8kbtthEmO+JqDq1U0Xw=",
 "2Aks4uo1hligJwpt8zwpGsycHx46t1P2EKn862jXA8Y=",
 "vNBRyTj+d5cRM23BoyA7gbCyNQql/kTvBfC24aWhb0s=",
 "yNA5UwApw0Fmnf7YFaFcekefEzewRRSzcLbTs0cKnvE=",
 "Z6l5vRJTMXSXwsYtpt8GAyYBN+FC3AXuzoy2gjwOWQI=",
 "6l2SEGtfhyYnr1+dXCgt7pS0zRg6zhcBmo/PRB8bxec=",
 "vsx4UWUq4lbjbbKuADNMA16BEvN3iV2bobRJs3CxRzY=",
 "7MgGn8t/qD7DLNwtcWzQznSg9pAH74nPHmH5NV8BybE=",
 "0ybLamXfuRFS56AT+xJ3lZMh+8HMt2KIu09JSl09DGo=",
 "4p39VK/x1PxcxDdq3CYQ6mpmxX07DhL/nyAKk535pPk=",
 "c3zFArW/tytrmQumx4jA6KUInjo7RYFG6vVQVtcsaz4=",
 "AS8/aFACAkTO0ifrEhXaf8oFWAPW+2or07SLjvO2He8=",
 "T1vaoAk20GVqK5fyISr8h1AaA5LdXy3fuOIBfIkIPQI=",
 "if3tz4dPG2CBXVuN2i90u9ivX+dFC7XupO2Rv59H1Kc=",
 "nsdgJbF371RF9CLSvUODR7qelV3Lyuv3Tz32pKwoeJA=",
 "ZN6zGW4AYGyXX2Jg78I1SykiSlBJuOYHiyH+65w81Kw=",
 "SHBZNfVB/p1Z7t8ZVvB0qHOrtgaDLzwtM8gec/SgdAA=",
 "vOARKJECF6Ue7ByacShkWYnadwCo3uLbdjdoQ6Md7WQ=",
 "efWpN9V52DT7nCVMqaqgrTaC4jmiDBthwqhdxvXWEDU=",
 "6BCwdR2Jo8NJl4G3/3OZ7GZ83CLqJkzkewK0kIURRH4=",
 "HsFzcvUOjM6SGLFtjGmBQhrB5LfNiaFNQXsYmFd/ezA=",
 "WF+7AycdsnjnNxukdO/QO9erYAPE5+78gN6BmMhgAiw=",
 "12Ras/gjoJQAWR0F0PV8pL5g0a1eq+N/pA2Nn952yZk=",
 "+QTpdFXGGtuSTIQAIN282BFXdJQ1HGVZuvpKzBH7e98=",
 "Aqae7AHZGTK0Yb7mgwg2k6VjKzz8ly9M+7c5XBCwDA4=",
 "JRvLs0Uhr3M6WWkfTBdfISf0p7T7/IoV2+OdEBP94eM=",
 "6AtJnGQQKPCHjasksfKMIbNd12Xmw/RTGiI3ERGYtbI=",
 "AbDH52huns9fxbK1cDiAx1/zc0HYBAbaVk+sk2uahXI=",
 "Hvi1pI5JU5jFTe5H50Qg6oaxGvHCgkFfYyPLeSEtgEg=",
 "SbRSF/pfFF8j57AMfD6iHq98IJfLHfiUwznCAuN7Pbg=",
 "r4SOw9Ct7Uwnje4gAErDIti75G8nWpy6pbGm3/n5fXQ=",
 "j7oyOb9S+9fIYMQve5o2+FiOQUASFPZoRmgHjycDl0M=",
 "li7YEcb5aeER3pclAXBZhxvjFipRSHLqp3nzgNLjzCw=",
 "7GXQznZeJv843barhqipUjJpRvH5UzC4qoJtPcqMPKA=",
 "FQyS5JGDPy9AMzPxxyIpNEW8gsGCbbXlniSF3oaO+GQ=",
 "reb8IbiOASDCyKEjRMbJBVEbRo/njHmh+mEAauWKHwA=",
 "j9M7Qo1GRNx20u/PcmY74kTWZR3KeRZVKIBwMg4qfT4=",
 "/WHTGj+YLYffAcnLOCGa8YT9FPwFdjIp9QVWQt/hJdw=",
 "mH2g8FPRBpFouDRKQWcoeBSxXN6gvdAUgVoWp3LyEB0=",
 "Bl9W35AXH8KB9nYyqgJ5xfmiVJmqiXk4oQaiGJHalsk=",
 "IRMBJIK4QkUpaxoXBc0yS9mQepLEsh7gpZEf7v05OPs=",
 "1AkrBL3nFdctUXwre+WVN9VpNZrZ33G9BP+qQE8YLoc=",
 "dka/2yXguVwfjnGv7d5ghQ3ad0C64+3uxmKnz+rMarQ=",
 "SwKu/rIBxAqfNhCr5xywdFewH7C+j1xxJLk9AW/RJQ0=",
 "5T7dXPbTx+RsvyLtxi0EQud+j37xDpvN7NqOnNKPcsY=",
 "n7brfNRfScQwAtlIDPbaNf7ttZ2//N/diIW2ThiIvN8=",
 "VyIGs/9pnOTNWIzTf/z2LqC0OLEgwk9hOsKRW7vtXQw=",
 "EyWNgmEb3+A2fuzlqt4yGDwOfHUuWsH3hf9igpiMvqo=",
 "Z2aZ9uwwge8N2akGmeG41QOR9KSHSY46tv66ymhXTCo=",
 "lrq9KOAsZ4buAacIrjgX/82MFXDSEy3/6z5xc1TA0wk=",
 "/l01o6gq0W5H9ipjUBnPLJiQR7lDaAah6Z+xlNzlW+Q=",
 "DhywT8ykX9PE7q0ZGeK6MbFTrkuO2s7DZiSTUygYENk=",
 "JAFrux+zXqsFJBQTSWq3wqA4dTNx1OK9uMpJC1rCy5Y=",
 "uCIHTxSnyEx5qN/p3o4NfvgQ/r5qocHfO47weem6IcM=",
 "PCQWPSV5LW/hOAKTW1sUbzx8CdomKPDq2ETS8T6cn7s=",
 "7O/YxHmOSQbWU9XFWWYKt2IOGYbJVTr1zUzVlKTBgZU=",
 "Qq7s6B+ITQnozP8fJtSMXHSuGb6A7NksxFIBhW5pesA=",
 "e8rqHSZnn9edo5ZouVqXR6zmleFaOOHXDDhNe/x9+4k=",
 "IXYd3JyQ97dVcEyJLegCVnK9Y5dsrq7vMWBnvueUtM4=",
 "8yfuqr6C9YmxWHd9a3rydOVHNFIxJg+HsgYYJj7m8bQ=",
 "WwG1L3U2qRGqNM4zkarl5rTLD/Iv9hf3UAeehz2pbS8=",
 "f0iHyea7ou+jChW8mkhG/jgajKXOtqsTXhVwYkgmZwA=",
 "uJDs/Lrd0J+mKvKQD2hE5DjrhBrEncQ1rXFtpjta3XE=",
 "2iGLrgr+aet/8MeVaOXbTjNsFhEekkm0NO+p4CrQILc=",
 "Dxwrx2YmDMhOawH0GOFjHNRzstUcgk3S4awGTZzZxog=",
 "CxWPs/SRxlKtf/GshCiWLzYn8Tb8VzhwYIwN503Bjwc=",
 "kiwBBbatOtutmQheovMSJdNCUQhk3R1dqXiVgGSt+7c=",
 "s/OlGJ5KkkUqW4D8FvjdaD+89APPVHYa35oVq/4G4jA=",
 "4M7vbnh86f0VynqOHmylnPIp0ozmjs+kEsdt7/gM8aA=",
 "+9UBMhF0D2Svx0Uc8SOP3bLvjvBoOiBAC51nAiDfoqk=",
 "t18O80T7mtKPH6DH5hh7onk00/2er6A7YaczlCs2dMI=",
 "BEOFPq4Ml1brBcpr0hiGpkn+X1Sg52lAZ2ZYXw2qHC8=",
 "iAtG/ew4+Vqf8V/C1V146ZpQavenUIkXUftLG54VOgs=",
 "9HTH935GcMOCscpCp7Nq0o1XLmP51N+NyypX/retbcg=",
 "d/Jc4rT26WawebXZRFTsVh5QIl4Ugi3D4LaV8JEcB98=",
 "9tZ4v6YnrsmPWo9ltGciafTG1yZFCrVZdpQqh5MuUMU=",
 "txBdz+0fG+zwyVWKs7ZiGfgxMImHSGnwjH5Q8wYSH98=",
 "vh/giUkTTisTu96V4e65H0bb4dMPEXt1GpctHbWpVds=",
 "WNzs7dyBTbllhjkyNrNB4mQFIRtj6a8x0wZnerWf2lA=",
 "YGHpab7aUdYQI4k0ybTvsatQehncQRvXksBRIwVdxmc=",
 "WjoL3E5i0EfNjs+Ka72c4fFHSd8JpDiUDGbcyDEis08=",
 "Z75vy0WfO4W+8mh/CZr9NeK6j1PY/dDKQoFpSGGYS8o=",
 "IbYI3UiTG6nBjI9rCP9A4e6tGIptA1JkVrlNqpHibvM=",
 "bzKfH6sdeQ0bii+UlmYJWfzAqVhIhipY1yyQK66SyCk=",
 "SLzxf3zyUmSDthG5NB/YmgTk1Yxm/oFRJv3jH46POZw=",
 "cDbYmfyRDKxCIY8V/jvYs9bgvDcwVWGDSvejCKZ+uOc=",
 "Xu3C88rmXI4Pxtdx0tWJKU95SCrrKuClzSWC2cEOvZ0=",
 "k5icu1/EnEWzM4FaGO0VkSsDOkPq3HC3Kz8PJSLObC8=",
 "wHtnTBtfzXBatpCFhiAr3gZiELvCX9kkszFBJ1OpI/U=",
 "VSfVkTZcbUJvHaNreWRrdqD5onEgbTtwga8avA0tAyA=",
 "Mpwe2wqCL7cjz8fM7v30YWumXbGtxsULqcq7Km+aa1k=",
 "740c3W+u0zDlzDhgtXSIAZI38MMb1Cl5V7TIWxc3AAM=",
 "GrBwFNgHCO+h8SPMIGcaioqbeKaJ/YtdiApH5YZGqGk=",
 "4YejsvToKGdJ43zndTmXonQhX0VJUBwbzDsBRHWkaiQ=",
 "EsKLLs42eUbNgUL/QRK/XUTQ+62CohWgWFDvGKiEupY=",
 "6SXcEWkQoO1ik2yoOyl+6wwHfk/tsyW/3Ytzgj9VfOo=",
 "wYUgZLGonEce1SVpKnyLFM3UcnvccnD0lwH3C1YLoDY=",
 "dgUV+Y1cj452Ok4+kBwjOn3kodJ7Ki7AW79nh5DxQso=",
 "nxn/eUY3eeJ2KRBjFzKzpDRqzUBLbgc1Va9gwqkMyo4=",
 "WRLL43r74WUHPd1udfx4wTiZek1Y9y4/i7Qrc05li7M=",
 "Z8UsXjc2FQN78zcGwxADZLAlFMd29GEdcFOlvoBBwr0=",
 "I+Xil5hCGYw2aZWKbFx+a4TUv8rDBJ+8STdFCrkQz2o=",
 "IULL+Pkk6jDgCaT6QsQGYcWdIJOmJPDU7QZGajo8rTk=",
 "lZ3X2iJ06knLT6u6W1z1Le4Z0j7po6IjhwnzFisuzd4=",
 "UleqEesjCk+pshFb1lJ8hwgm6UJ4ai2jj0udan8oRE8=",
 "mW5g638l7aEo8bSGqW6PfpvDZGxE98PSNPbdTnos3Fw=",
 "yw2GvTEsrrWd5L2cP03eBZEvWpQDyBh0zoZVU+n031Y=",
 "8SigS2fpMVYeh+p/KQU4+TyR3YJEdewgYjZneN1xfnA=",
 "zoq9TVObehs2bfuL4WBOIzpdBmHnVjglaKldscUXD00=",
 "4aSmrNve5PxtmAAA77/K0GqKMle0KMWpxBdiXzCxaVY=",
 "xqPHsuWspXpXqaTDP0HItAYJxtcm42CNV2vfR8CHmS4=",
 "5Xt+Oxk8evEVFQbNtanbigdLE1uZ0jv3WRQt5EpwGbw=",
 "MfIvR/PDuHdkZ6ZjQAa4+pKm+rwnMIcfg+v1rgxBOrI=",
 "YQQbWgez+QUXSJf9l8sgvTSloJhopPnol38gewRygn4=",
 "vxmE8S4hbWZq4iWNNG10P7HLz0uuOGAuXVUsks5JzV4=",
 "McslUidh70Mv5Y1fNIQkCbaCMocdmuLqTCikyPFdQqY=",
 "/qap1qJP+ZcYuRtLSjnAOvwtPReRgG+65OLR90nYDQ0=",
 "dKIpoNIEYjg29DdaeFxnsUzlcYSdGWmsThTjQ+Dos0s=",
 "eGt5rXSMrL68RLJDJhytXMQosI0vRCn8YmPVmLbjlEo=",
 "FW7oKv1bUkRtEjh8RbGIZR1Ec20GEV4OC7gHSx+yanY=",
 "QVIm11ctmLBQTTmf8lNG4Xx8IKsBVg7Z/oc8/fzPE9A=",
 "7j8pWQuoH+oEVsaxNmGmkf0s1Y4MiJK9rzRVlIPGNLk=",
 "13KWrX4ZVJ+gjULV/c7yh+JShHbPoucP7RhlCiSCPoo=",
 "9GHUfPcDZfp2QJhK+Sn1mDNXJHC91yi4xnGU5D5d0YI=",
 "LO/F20SeRSDPc4idA/zqhq+I+r/sELbf00ZQwetGUds=",
 "nei41Q468s8aL95By2GpoX3NDNZSY+3EAZKK79IrZsw=",
 "e/A5kkDidrhD0rEuF42l+wU9DvIxrwAjPm+/MqRi8TU=",
 "KJvO72xRppdrB7kishQtW7eK8hAVnr52PDt/hVs3HbQ=",
 "A8OuwzPQVw3aSE3vyUjM8nM0nGDupVg3zXQSS6WhUOw=",
 "rpmFSz9e0NfPu+ZCdGIInwkok4oE8xwYoQH99BTUTqE=",
 "r4htLf/GxoZV9zZPo7BXJJGHhO/xAwFR7qT2xdivh58=",
 "SCPqdtjziiaTI9tx3DjM1whxvn7s4OkyomI/ou0/DTc=",
 "16Xnrtj43W6TVj+5RMPky79sA8IL7XRTT4bawSJekvc=",
 "vN/Mk9BD1S/BIenWfBXeIYkQMDrUrWZxij0oy65aKfU=",
 "v5T1wtp4uv8fMKpoGfUz2SBMAUpL8AYtLCfSfTEctX4=",
 "vyLeiPZ02gAU9DP8hi54T5wBoxYg79+lMc46XcI2/7o=",
 "d8LG1vKVXRkp1IsRq+9v4Lb0DZDbAV7D2rFKlnQBC1E=",
 "TTWsVZeL81es7JlUwKac18dC70KK5E3sXod2EsfBbDw=",
 "tjo8vdKOhSSuRUVJHzWo/Ai+2Hr69bQI4syev50lww4=",
 "VtZuUfN5HFjwu+gIItp3C75ANiL3uoEjfDZM+STwu+w=",
 "8eebD+h8rMrT+MA5+DSEiMWSwtTcaZtqGbpqU3EZkTU=",
 "itD/ZO5uNlg2/Qky+S9ARIJ/DT9ea9muACLjc9oF2fw=",
 "zKOFxDWesugEa4dW6EpSgJowKlTr98XAeyzIOUSIRpY=",
 "RCaTllF/l48Y05uR7m9Bn59z7hC/tVK+hbLBZu2mSnI=",
 "0Ufe+8w07G3rtYxgecBtVtX6BvwTYG+BYJE1S3zvkoo=",
 "y/zgJqUYE0vW20OE70BmDN9g5C1uI0JOyoNNmgr6xSk=",
 "FmAP2UXSJpXZBCqSZWQ+mB9kl7vg0ceA1fpUFoQzeIk=",
 "RvEkE526OwX8n/XEfCn0wo3Uy3mTJLTbg/fBECEpAnA=",
 "KHzmgf92nAkxlJiTPhLDk2HcwPmEQfYegceEAGtq3mg=",
 "TmRbKX/G2Kug43XtHWE47A2HlC6RJYrtYvFs1AGCb6w=",
 "frFOLSMug4vx0RYTifTte2QauNbDiASUuTiIA4LGEv8=",
 "4JmiITY0OC4dMgIR9MFk6j7HOLXoVtgEL9IMsUOsahs="
];
// </precache>
const CACHE = `tao-${VERSION}`;
const ART_CACHE = `tao-art-${typeof ART_VERSION === 'string' ? ART_VERSION : 'dev'}`; // paintings cached on first view; versioned so replaced art refreshes
// The search model (4 MB) and index load the first time Search opens; versioned like art.
const SEARCH_CACHE = `tao-search-${typeof SEARCH_VERSION === 'string' ? SEARCH_VERSION : 'dev'}`;
const MODEL_CACHE = `tao-model-${typeof MODEL_VERSION === 'string' ? MODEL_VERSION : 'dev'}`;
// Chapter search (model/bge/ and its runtime ort/, about 37 MB): loaded only after the reader taps Download.
const BGE_CACHE = `tao-bge-${typeof BGE_VERSION === 'string' ? BGE_VERSION : 'dev'}`;
const AUDIO_CACHE = `tao-audio-${typeof AUDIO_VERSION === 'string' ? AUDIO_VERSION : 'dev'}`;
// Passage recordings (Listen). Not versioned: activate prunes files no longer named in data/listen.json.
const LISTEN_CACHE = 'tao-listen';
// Order matters: the first match wins, so '/audio/passages/' comes before '/audio/', and '/model/bge/' before '/model/'.
const LAZY = [['/art/', ART_CACHE], ['/model/bge/', BGE_CACHE], ['/ort/', BGE_CACHE], ['/model/', MODEL_CACHE], ['/data/search/', SEARCH_CACHE], ['/audio/passages/', LISTEN_CACHE], ['/audio/', AUDIO_CACHE]];

// A surviving document keeps the lazy cache names it opened with. A navigation gets a new client ID.
const WINDOW_CACHE = 'tao-windows';
const generationKey = 'lazy-generations';
let windowCaches;

async function readGenerations() {
  const cache = await caches.open(WINDOW_CACHE);
  const saved = await cache.match(generationKey);
  return saved ? saved.json().catch(() => ({})) : {};
}

async function retireCaches() {
  const previous = await readGenerations();
  const names = await caches.keys();
  const windows = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
    .filter((client) => client.url?.startsWith(self.registration.scope));
  const active = Object.fromEntries(LAZY);
  const byClient = {};
  const keep = new Set([CACHE, WINDOW_CACHE, ...Object.values(active)]);

  for (const [dir, name] of LAZY) {
    if (name === LISTEN_CACHE) continue; // Listen URLs already identify their recording
    const family = name.slice(0, name.lastIndexOf('-') + 1);
    // Before generation records, activation kept at most one cache per lazy family.
    const legacy = names.filter((key) => key.startsWith(family));
    const prior = previous.active?.[dir] ?? (legacy.length === 1 ? legacy[0] : name);
    for (const { id } of windows) {
      const old = previous.byClient?.[id]?.[dir] ?? prior;
      if (old === name || typeof old !== 'string' || !old.startsWith(family)) continue;
      (byClient[id] ??= {})[dir] = old;
      keep.add(old);
    }
  }
  windowCaches = Promise.resolve(byClient);
  const cache = await caches.open(WINDOW_CACHE);
  await cache.put(generationKey, new Response(JSON.stringify({ active, byClient })));
  for (const name of names) if (name.startsWith('tao-') && !keep.has(name)) await caches.delete(name);
}

// Read an old generation only for an existing client with a pin. Misses and explicit reloads
// take the current worker's path below, so network bytes cannot overwrite an older generation.
async function pinnedResponse(clientId, dir, req, audio) {
  if (!clientId || req.cache === 'reload') return;
  windowCaches ??= readGenerations().then((state) => state.byClient ?? {}).catch(() => ({}));
  const name = (await windowCaches)[clientId]?.[dir];
  if (!name) return;
  const cache = await caches.open(name);
  const hit = await cache.match(audio ? new Request(req.url) : req);
  if (hit) return audio ? taoRange.sliceResponse(hit, req.headers.get('Range')) : hit;
}

// Delete cached recordings that the current data/listen.json no longer names (as file or prev).
async function pruneListen() {
  // A page that stayed open can still name a recording older than the current manifest's prev.
  if ((await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).length) return;
  let listen;
  try {
    const res = await (await caches.open(CACHE)).match('data/listen.json');
    if (!res) return;
    listen = await res.json();
  } catch { return; }
  const keep = taoRange.listenKeep(listen, self.registration.scope);
  const c = await caches.open(LISTEN_CACHE);
  for (const key of await c.keys()) if (!keep.has(new URL(key.url).pathname)) await c.delete(key);
}

/**
 * Fetch every file of this release into the cache. For some minutes after a release a server can still send a file
 * of the one before, so each request carries the checksum (SUMS) and the browser refuses any other bytes. The files
 * refused or missed are asked for again, a few times; then the install fails, and the next visit tries again. There
 * is no exception: a file that never matches (a proxy that edits it) stops updates, and check-live.mjs reports it.
 */
async function fillShell(cache) {
  let left = FILES.map((file, i) => ({ file, integrity: `sha256-${SUMS[i]}` }));
  for (const wait of [2000, 5000, 10000, 0]) {
    const missed = [];
    await Promise.all(left.map(async (x) => {
      const res = await fetch(new Request(x.file, { cache: 'no-cache', integrity: x.integrity })).catch(() => null);
      if (res?.ok) await cache.put(x.file, res);
      else missed.push(x);
    }));
    if (!missed.length) return;
    if (!wait || self.navigator?.onLine === false) throw new Error(`${missed.length} files missing or not of this release`);
    left = missed;
    await new Promise((done) => setTimeout(done, wait));
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // A release that changes only a lazy version keeps the shell's name, so CACHE can be the cache the running
    // worker serves: delete it on failure only when this install made it (what a failed one put there has the same bytes).
    const existed = await caches.has(CACHE);
    const cache = await caches.open(CACHE);
    try {
      await fillShell(cache);
    } catch (e) {
      if (!existed) await caches.delete(CACHE);
      // With a worker already running, the reader has a whole offline copy of the release before: nothing to say.
      const clients = self.registration.active ? [] : await self.clients.matchAll({ includeUncontrolled: true });
      clients.forEach((c) => c.postMessage('incomplete'));
      throw e;
    }
    await self.skipWaiting(); // only a complete offline copy may replace the running worker
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await retireCaches().catch(() => {}); // keep existing caches if generation storage fails
    await pruneListen().catch(() => {}); // never block activation on pruning
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // sync and session: never cached
  if (req.mode === 'navigate') event.waitUntil(pruneListen().catch(() => {}));
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Any navigation gets the app shell (hash routing).
    if (req.mode === 'navigate') {
      const shell = await cache.match('./');
      if (shell) return shell;
      return fetch(req);
    }
    const lazy = LAZY.find(([dir]) => url.pathname.includes(dir));
    if (lazy) {
      const audio = taoRange.isRangedAudio(url.pathname);
      const pinned = await pinnedResponse(event.clientId, lazy[0], req, audio);
      if (pinned) return pinned;
      const c = await caches.open(lazy[1]);
      if (audio) return taoRange.audioFetch(req, c, fetch);
      // cache 'reload' (the search pair after a mismatch): the page wants the server's copy, not this one.
      const got = req.cache === 'reload' ? null : await c.match(req);
      if (got) return got;
      const res = await fetch(req);
      if (res.ok) event.waitUntil(c.put(req, res.clone()).catch(() => {})); // keep the worker alive until stored
      return res;
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    return fetch(req);
  })());
});
