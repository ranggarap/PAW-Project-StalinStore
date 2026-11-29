// Helper ringan untuk membuat objek req/res tiruan pada unit test controller.
function createMockReq({ body = {}, query = {}, params = {}, session = {}, headers = {} } = {}) {
    return {
        body,
        query,
        params,
        session,
        headers,
        originalUrl: '/',
        path: '/',
        get(name) {
            return headers[name] || headers[name.toLowerCase()] || '';
        }
    };
}

function createMockRes() {
    const res = {
        statusCode: 200,
        payload: null,
        view: null,
        viewOptions: null,
        redirectUrl: null,
        sentBody: null,
        headers: {}
    };

    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (data) => { res.payload = data; return res; };
    res.render = (view, options) => { res.view = view; res.viewOptions = options; return res; };
    res.send = (body) => { res.sentBody = body; return res; };
    res.redirect = (url) => { res.redirectUrl = url; return res; };
    res.setHeader = (key, value) => { res.headers[key] = value; return res; };

    return res;
}

module.exports = { createMockReq, createMockRes };
