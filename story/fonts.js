// Subtitle fonts, for the page and for the drawing helpers.
const F={en:['Fredoka','lib/fredoka.woff2','300 700'],ur:['Noto Nastaliq Urdu','lib/nastaliq.woff2','700'],ps:['Noto Naskh Arabic','lib/naskh.woff2','700']},got={};
export const loadFonts=lang=>Promise.all([F.en,F[lang]].filter(Boolean).map(f=>got[f[0]]||(got[f[0]]=(async()=>{const x=new FontFace(f[0],`url(${new URL(f[1],import.meta.url)})`,{weight:f[2]});await x.load();(self.fonts||document.fonts).add(x)})().catch(()=>{delete got[f[0]]}))));
