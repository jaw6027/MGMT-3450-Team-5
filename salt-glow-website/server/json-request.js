export const referencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function json(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

export async function readJsonPost(request, response, description) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    json(response, 405, { error: "Method not allowed." });
    return;
  }
  if (request.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
    json(response, 415, { error: "Expected JSON." });
    return;
  }

  const parts = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 16_384) {
      request.resume();
      json(response, 413, { error: `${description} details are too large.` });
      return;
    }
    parts.push(chunk);
  }

  try {
    return { input: JSON.parse(Buffer.concat(parts).toString("utf8")) };
  } catch {
    json(response, 400, { error: `Invalid ${description.toLowerCase()} details.` });
  }
}
