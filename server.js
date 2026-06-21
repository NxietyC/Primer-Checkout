const http = require('http');
const https = require('https');

const API_KEY = 'prs_sbx_djEuMTY0ZTdjNjk3NTk4LnhzUmsxWk9XWVM4ZjFaRk8uMDE3ODE5NjcxNDQ.JrHO3iTmAU-70jk1H3zTQntqTkbcUwPe3wUguCRra5Q'; 

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }
    
    if (req.method === 'POST' && req.url === '/client-session') {
        
        let data = JSON.stringify({
            "amount": 1000,
            "currencyCode": "ZAR",
            "orderId": "order-" + Date.now(),
            "order": {
                "lineItems": [{
                    "amount": 1000,
                    "itemId": "item-test",
                    "description": "Nocky Test Item",
                    "quantity": 1
                }],
                "countryCode": "ZA"
            },
            "customer": {
                "billingAddress": { "countryCode": "ZA" }
            }
        });

        let config = {
            hostname: 'api.sandbox.primer.io',
            path: '/client-session/',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': API_KEY,
                'Content-Length': Buffer.byteLength(data) 
            }
        };

        const primerReq = https.request(config, (primerRes) => {
            let responseBody = '';
            primerRes.on('data', chunk => responseBody += chunk);
            primerRes.on('end', () => {
                console.log("Primer Response Status:", primerRes.statusCode, responseBody);
                res.writeHead(primerRes.statusCode, { 
                    'Content-Type': 'application/json'
                });
                res.end(responseBody);
            });
        });

        primerReq.write(data);
        primerReq.end();
    }
}).listen(3000);