// dao.windupworkshop.com: the pinyin name of the book, as a second address for the app. It only redirects (301)
// to tao.windupworkshop.com, with the same path and query; the browser keeps the #hash. The app is served from
// one origin only: passkeys are bound to RP_ID tao.windupworkshop.com, and each origin has its own
// localStorage, so a second serving origin would split a reader's journal and break sync.
export const TARGET = 'https://tao.windupworkshop.com';

export default {
  fetch(request) {
    const url = new URL(request.url);
    return new Response(null, {
      status: 301,
      headers: { location: TARGET + url.pathname + url.search, 'cache-control': 'public, max-age=86400' },
    });
  },
};
