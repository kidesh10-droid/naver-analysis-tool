const https = require('https');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const clientId = process.env.NAVER_DATALAB_CLIENT_ID;
  const clientSecret = process.env.NAVER_DATALAB_CLIENT_SECRET;
  const { cid, startDate, endDate, timeUnit, keyword } = req.query;

  // 쇼핑 키워드 트렌드
  const body = JSON.stringify({
    startDate: startDate || (() => { const d=new Date(); d.setMonth(d.getMonth()-1); return d.toISOString().slice(0,10); })(),
    endDate: endDate || new Date().toISOString().slice(0,10),
    timeUnit: timeUnit || 'date',
    category: cid || '50000000',
    keyword: keyword ? [{ name: keyword, param: [keyword] }] : undefined,
    device: '',
    ages: [],
    gender: ''
  });

  try {
    const data = await new Promise((resolve, reject) => {
      const req2 = https.request({
        hostname: 'openapi.naver.com',
        path: '/v1/datalab/shopping/categories',
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'X-Naver-Client-Id':clientId, 'X-Naver-Client-Secret':clientSecret }
      }, (r) => { let d=''; r.on('data',c=>d+=c); r.on('end',()=>resolve({status:r.statusCode,body:d})); });
      req2.on('error',reject); req2.write(body); req2.end();
    });
    res.status(data.status).send(data.body);
  } catch(e) { res.status(500).json({ errorMessage: e.message }); }
};
