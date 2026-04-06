const https = require('https');
const crypto = require('crypto');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const customerId = '2905718';
  const accessLicense = process.env.NAVER_AD_ACCESS_LICENSE;
  const secretKey = process.env.NAVER_AD_SECRET_KEY;
  const { keyword } = req.query;
  if (!keyword) return res.status(400).json({ errorMessage: '키워드를 입력해주세요.' });
  try {
    const timestamp = Date.now().toString();
    const message = `${timestamp}.GET./keywordstool`;
    const signature = crypto.createHmac('sha256', Buffer.from(secretKey,'utf-8')).update(Buffer.from(message,'utf-8')).digest('base64');
    const data = await new Promise((resolve, reject) => {
      function doReq(opts) {
        https.request(opts, (r) => {
          if ([301,302,308].includes(r.statusCode)) {
            const u = new URL(r.headers.location);
            doReq({ hostname:u.hostname, port:443, path:u.pathname+u.search, method:'GET', headers:opts.headers });
            return;
          }
          let b=''; r.on('data',c=>b+=c); r.on('end',()=>resolve({status:r.statusCode,body:b}));
        }).on('error',reject).end();
      }
      doReq({ hostname:'api.naver.com', port:443, path:`/keywordstool?hintKeywords=${encodeURIComponent(keyword)}&showDetail=1`, method:'GET',
        headers: { 'Content-Type':'application/json; charset=UTF-8', 'X-Timestamp':timestamp, 'X-API-KEY':accessLicense, 'X-Customer':customerId, 'X-Signature':signature }
      });
    });
    res.status(data.status).send(data.body);
  } catch(e) { res.status(500).json({ errorMessage: e.message }); }
};
