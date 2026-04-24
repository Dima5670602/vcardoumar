const http = require('http');

const data = JSON.stringify({
  firstName: "Test",
  lastName: "User",
  phone: "+33123456789",
  email: "test@example.com",
  profession: "Developer",
  company: "TestCorp",
  filename: "test_user"
});

const options = {
  hostname: 'localhost',
  port: 3333,
  path: '/api/qrcode/generate',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    const result = JSON.parse(body);
    console.log('Status:', result.status);
    console.log('QR Code URL:', result.data?.qrcode?.png);
    console.log('SVG URL:', result.data?.qrcode?.svg);
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();