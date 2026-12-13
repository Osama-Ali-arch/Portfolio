export default function handler(request, response) {
  response.setHeader("Cache-Control", "private, no-store");
  response.setHeader("X-Robots-Tag", "noindex");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).end();
  }

  const countryCode = request.headers["x-vercel-ip-country"];
  const encodedCity = request.headers["x-vercel-ip-city"];
  if (typeof countryCode !== "string" || typeof encodedCity !== "string") {
    return response.status(204).end();
  }

  let city;
  try {
    city = decodeURIComponent(encodedCity).trim();
  } catch {
    return response.status(204).end();
  }
  if (!city || city.length > 120 || !/^[A-Z]{2}$/.test(countryCode) || countryCode === "XX") {
    return response.status(204).end();
  }

  return response.status(200).json({ city, countryCode });
}
