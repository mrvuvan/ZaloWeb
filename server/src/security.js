const crypto=require('crypto');
function timingSafeEqual(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y)}
function isAuthorized(req,token){if(!token)return false;const h=String(req.headers.authorization||'');return h.startsWith('Bearer ')&&timingSafeEqual(h.slice(7),token)}
function allowedOrigin(origin,configured){const list=String(configured||'https://mrvuvan.github.io').split(',').map(s=>s.trim()).filter(Boolean);return list.includes(origin)?origin:null}
function classifyStatus({url='',text='',hasQr=false}={}){const u=String(url).toLowerCase(),t=String(text).toLowerCase();if(/hết hạn|expired|mã qr đã hết/.test(t))return 'expired';if(hasQr||/quét mã|đăng nhập bằng mã qr/.test(t))return 'waiting_qr';if(u.includes('chat.zalo.me')&&!/login|qr/.test(u)&&t.length>20)return 'logged_in';return 'starting'}
module.exports={isAuthorized,allowedOrigin,classifyStatus};
