class Router {
    constructor() {
        this.endpoints = {};
    }

    request(method, path, handler) {
        if (!this.endpoints[method]) {
            this.endpoints[method] = [];
        }
        this.endpoints[method].push({
            path,
            handler
        });
    }

    get(path, handler) { this.request('GET', path, handler); }
    post(path, handler) { this.request('POST', path, handler); }
    put(path, handler) { this.request('PUT', path, handler); }
    patch(path, handler) { this.request('PATCH', path, handler); }
    delete(path, handler) { this.request('DELETE', path, handler); }

    findRoute(method, url) {
        let routes = this.endpoints[method];
        if (!routes) return null;

        for (let route of routes) {
            let routeParts = route.path.split('/').filter(Boolean);
            let urlParts = url.split('/').filter(Boolean);

            if (routeParts.length !== urlParts.length) continue;

            let match = true;
            let params = {};

            for (let i = 0; i < routeParts.length; i++) {
                if (routeParts[i].startsWith(':')) {
                    let paramName = routeParts[i].slice(1);
                    params[paramName] = urlParts[i];
                } else if (routeParts[i] !== urlParts[i]) {
                    match = false;
                    break;
                }
            }

            if (match) {
                return { handler: route.handler, params };
            }
        }
        return null;
    }
}

module.exports = Router;