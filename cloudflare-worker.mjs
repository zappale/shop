import storefront from "vinext/server/fetch-handler";

export default {
  fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.hostname === "www.zappale.com") {
      url.hostname = "zappale.com";
      return Response.redirect(url.href, 301);
    }

    if (request.method === "POST" && url.pathname === "/__forms.html") {
      const contentType = request.headers.get("content-type") ?? "";
      if (!contentType.startsWith("application/x-www-form-urlencoded")) {
        return new Response(null, { status: 415 });
      }
      return fetch("https://zappale-shop.netlify.app/__forms.html", {
        method: "POST",
        headers: { "content-type": contentType },
        body: request.body,
        redirect: "manual",
      });
    }

    return storefront.fetch(request, env, context);
  },
};
