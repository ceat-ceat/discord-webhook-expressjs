import express, { type Request } from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

const port = 4922;

const app = express();

const headersToRemove = new Set([
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
    "host", // fetch will fill this in
]);

// proxy
app.all("/:channel/:token", async (
    req: Request<{ channel: string, token: string }>,
    res
) => {
    const channelId = req.params.channel;
    const webhookToken = req.params.token;
    const headers = new Headers();

    // copy headers
    for (const [key, value] of Object.entries(req.headers)) {
        if (!value || headersToRemove.has(key.toLowerCase())) {
            continue;
        }

        if (Array.isArray(value)) {
            value.forEach(subValue => headers.append(key, subValue));
        } else {
            headers.set(key, value);
        }
    }

    // duplex option is needed to stream the req body into the
    // node fetch body, but it isnt part of RequestInit def
    // right now

    const options: RequestInit & { duplex?: "half" } = {
        method: req.method,
        headers
    }

    // copy body
    if (req.method !== "GET" && req.method !== "HEAD") {
        options.body = req as unknown as BodyInit;
        options.duplex = "half";
    }

    // make and process the request
    try {
        const upstreamRes = await fetch(
            `https://discord.com/api/webhooks/${channelId}/${webhookToken}`,
            options
        );

        res.status(upstreamRes.status);

        // copy response headers
        for (const [key, value] of upstreamRes.headers.entries()) {
            // node decompressed the body already, so skip these
            if (
                key.toLowerCase() === "content-encoding" ||
                key.toLowerCase() === "content-length"
            ) {
                continue;
            }
            res.append(key, value);
        }

        // copy response body
        if (upstreamRes.body) {
            // prefer pipeline so that it can cleanup on client disconnects
            await pipeline(
                Readable.fromWeb(upstreamRes.body as NodeReadableStream),
                res
            );
            // Readable.fromWeb(upstreamRes.body as NodeReadableStream).pipe(res);
        } else {
            res.end();
        }
    } catch {
        res.status(502).send("unexpected failure").end();
    }
})

// show instructions to a request that misused the proxy
app.use((req, res) => {
    const message = `
uh oh! you did not provide webhook information correctly!

please do it like this:

discord.com/api/webhooks/[CHANNEL_ID]/[TOKEN] -> ${req.hostname}/[CHANNEL_ID]/[TOKEN]
`;
    res.append("content-type", "text/plain");
    res.status(400).send(message).end();
})

app.listen(port);