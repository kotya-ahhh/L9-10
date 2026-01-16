const http = require('http');
const EventEmitter = require('events');
const parseJson = require('./parseJson');

class Application {
    constructor() {
        this.emitter = new EventEmitter();
        this.server = this._createServer();
        this.middlewares = [];
        this.router = null; // Будет установлен извне или встроен
    }

    use(middleware) {
        this.middlewares.push(middleware);
    }

    addRouter(router) {
        this.router = router;
        // Прокидываем методы роутера в приложение для удобства
        ['get', 'post', 'put', 'patch', 'delete'].forEach(method => {
            this[method] = (path, handler) => {
                this.router[method](path, handler);
            };
        });
    }

    listen(port, callback) {
        this.server.listen(port, callback);
    }

    _createServer() {
        return http.createServer(async (req, res) => {
            // 1. Расширение req/res 
            
            // req.body (асинхронно читаем) 
            req.body = await parseJson(req);
            
            // req.query
            const urlObj = new URL(req.url, `http://${req.headers.host}`);
            req.query = Object.fromEntries(urlObj.searchParams);
            req.pathname = urlObj.pathname;

            // res.send
            res.send = (data) => {
                res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end(data);
            };

            // res.json 
            res.json = (data) => {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(data));
            };

            // res.status 
            res.status = (code) => {
                res.statusCode = code;
                return res;
            };

            // 2. Middleware цепочка 
            this.middlewares.forEach(mw => mw(req, res));

            // 3. Маршрутизация 
            if (this.router) {
                const route = this.router.findRoute(req.method, req.pathname);
                if (route) {
                    req.params = route.params;
                    try {
                        route.handler(req, res);
                    } catch (e) {
                        res.status(500).send('Internal Server Error');
                    }
                } else {
                    res.status(404).send('Not Found');
                }
            }
        });
    }
}

module.exports = Application;