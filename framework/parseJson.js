module.exports = (req) => new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });
    req.on('end', () => {
        if (!body) {
            resolve({});
        } else {
            try {
                resolve(JSON.parse(body));
            } catch (e) {
                console.error("Invalid JSON");
                resolve({});
            }
        }
    });
});