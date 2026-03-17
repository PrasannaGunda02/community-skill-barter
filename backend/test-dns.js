const dns = require('dns');

dns.resolveSrv('_mongodb._tcp.prasanna.wlhsdem.mongodb.net', (err, addresses) => {
  if (err) {
    console.error('SRV lookup error:', err);
  } else {
    console.log('SRV records:', addresses);
  }
});

dns.resolveTxt('prasanna.wlhsdem.mongodb.net', (err, addresses) => {
  if (err) {
    console.error('TXT lookup error:', err);
  } else {
    console.log('TXT records:', addresses);
  }
});
