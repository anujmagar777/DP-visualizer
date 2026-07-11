const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const port = Number(process.env.PORT) || 8000;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function serveFile(filePath, res) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not Found');
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const contentType = mimeTypes[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    // Parse the URL safely
    let reqPath = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
    
    if (reqPath === '/') {
        reqPath = '/index.html';
    }
    
    // Security: Prevent directory traversal attacks
    const safePath = path.normalize(reqPath).replace(/^\/+/, '');
    const filePath = path.join(rootDir, safePath);

    if (!filePath.startsWith(rootDir)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
    }

    // Serve the file if it exists, otherwise fallback to index.html (good for routing)
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        serveFile(filePath, res);
    } else {
        serveFile(path.join(rootDir, 'index.html'), res);
    }
});

function start(portToUse) {
    server.listen(portToUse, () => {
        console.log(`✅ Local server running at http://localhost:${portToUse}`);
    });
}

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`Port ${port} is busy. Trying ${port + 1}...`);
        start(port + 1);
    } else {
        console.error(err);
        process.exit(1);
    }
});

start(port);