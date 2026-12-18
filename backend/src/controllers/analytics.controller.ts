import type { Request, Response } from "express";
import { Visit } from "../model/Visit.model.js";
import { ApiError } from "../utils/ApiError.js";
import {
  analyticsEventsSchema,
  analyticsSessionSchema,
  analyticsSessionUpdateSchema,
} from "../validators/schemas.js";
import {
  getClientIp,
  getDeviceModel,
  getRecordedIpAddress,
  getVisitGeo,
  hashIp,
  isSpecificDeviceModel,
  parseReferrerDomain,
} from "../utils/analytics.js";

const buildDateFilter = (from?: string, to?: string) => {
  const filter: Record<string, Date> = {};
  if (from) filter.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    filter.$lte = end;
  }
  return Object.keys(filter).length ? { startedAt: filter } : {};
};

export const createSession = async (req: Request, res: Response): Promise<void> => {
  const data = analyticsSessionSchema.parse(req.body);

  const rawIp = getClientIp(req);
  const geo = getVisitGeo(req, rawIp, data.locationHint);
  const deviceModel = getDeviceModel(data);

  const existing = await Visit.findOne({ sessionId: data.sessionId });
  if (existing) {
    existing.pageViews += 1;
    if (deviceModel && (!existing.deviceModel || isSpecificDeviceModel(deviceModel))) existing.deviceModel = deviceModel;
    const needsLocation = !existing.country || ["Unknown", "Local"].includes(existing.country);
    const hasLocation = !["Unknown", "Local"].includes(geo.country);
    if (needsLocation && hasLocation) {
      existing.set(geo);
    } else if (existing.country === geo.country) {
      existing.city ||= geo.city;
      existing.region ||= geo.region;
    }
    await existing.save();
    res.json({ success: true, data: existing });
    return;
  }

  const visit = await Visit.create({
    sessionId: data.sessionId,
    device: data.device,
    deviceModel,
    browser: data.browser,
    os: data.os,
    screenSize: data.screenSize,
    userAgent: data.userAgent,
    ip: hashIp(rawIp),
    ipAddress: getRecordedIpAddress(rawIp),
    country: geo.country,
    city: geo.city,
    region: geo.region,
    referrer: data.referrer ?? undefined,
    referrerDomain: parseReferrerDomain(data.referrer),
    utmSource: data.utmSource ?? undefined,
    utmMedium: data.utmMedium ?? undefined,
    utmCampaign: data.utmCampaign ?? undefined,
    customRef: data.customRef ?? undefined,
    landingUrl: data.landingUrl,
    pageViews: 1,
    clicks: [],
  });

  res.status(201).json({ success: true, data: visit });
};

export const addEvents = async (req: Request, res: Response): Promise<void> => {
  const data = analyticsEventsSchema.parse(req.body);

  const visit = await Visit.findOne({ sessionId: data.sessionId });
  if (!visit) throw new ApiError(404, "Session not found");

  const newClicks = data.clicks.map((click) => ({
    type: click.type,
    label: click.label,
    url: click.url,
    at: click.at ? new Date(click.at) : new Date(),
  }));

  visit.clicks.push(...newClicks);
  await visit.save();

  res.json({ success: true, data: visit });
};

export const updateSession = async (req: Request, res: Response): Promise<void> => {
  const data = analyticsSessionUpdateSchema.parse(req.body);
  const { sessionId } = req.params;

  const visit = await Visit.findOneAndUpdate(
    { sessionId },
    {
      durationSeconds: data.durationSeconds,
      endedAt: new Date(),
      ...(data.pageViews !== undefined ? { pageViews: data.pageViews } : {}),
    },
    { new: true }
  );

  if (!visit) throw new ApiError(404, "Session not found");
  res.json({ success: true, data: visit });
};

export const getSummary = async (req: Request, res: Response): Promise<void> => {
  const { from, to } = req.query;
  const dateFilter = buildDateFilter(from as string | undefined, to as string | undefined);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [totalVisits, visitsToday, avgResult, topCountry, topReferrer, directCount] =
    await Promise.all([
      Visit.countDocuments(dateFilter),
      Visit.countDocuments({ startedAt: { $gte: todayStart } }),
      Visit.aggregate([
        { $match: dateFilter },
        { $group: { _id: null, avg: { $avg: "$durationSeconds" } } },
      ]),
      Visit.aggregate([
        { $match: { ...dateFilter, country: { $exists: true, $ne: null } } },
        { $group: { _id: "$country", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      Visit.aggregate([
        { $match: dateFilter },
        { $group: { _id: "$referrerDomain", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      Visit.countDocuments({ ...dateFilter, referrerDomain: "direct" }),
    ]);

  const total = totalVisits || 1;
  const recentVisits = await Visit.find(dateFilter)
    .sort({ startedAt: -1 })
    .limit(5)
    .select("-userAgent -ip -clicks");

  res.json({
    success: true,
    data: {
      totalVisits,
      visitsToday,
      avgDurationSeconds: Math.round(avgResult[0]?.avg ?? 0),
      topCountry: topCountry[0]?._id ?? "—",
      topReferrer: topReferrer[0]?._id ?? "direct",
      directPercent: Math.round((directCount / total) * 100),
      referredPercent: Math.round(((totalVisits - directCount) / total) * 100),
      recentVisits,
    },
  });
};

export const getVisits = async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const { from, to } = req.query;
  const dateFilter = buildDateFilter(from as string | undefined, to as string | undefined);

  const [visits, total] = await Promise.all([
    Visit.find(dateFilter)
      .sort({ startedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-ip +ipAddress")
      .lean(),
    Visit.countDocuments(dateFilter),
  ]);

  res.set("Cache-Control", "no-store").json({
    success: true,
    data: {
      visits: visits.map(({ userAgent, ...visit }) => ({
        ...visit,
        deviceModel: getDeviceModel({ ...visit, userAgent }),
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
};

export const getReferrals = async (req: Request, res: Response): Promise<void> => {
  const { from, to } = req.query;
  const dateFilter = buildDateFilter(from as string | undefined, to as string | undefined);

  const [byDomain, byUtmSource, byCustomRef, directCount, total] = await Promise.all([
    Visit.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$referrerDomain", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]),
    Visit.aggregate([
      { $match: { ...dateFilter, utmSource: { $exists: true, $ne: null } } },
      { $group: { _id: "$utmSource", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]),
    Visit.aggregate([
      { $match: { ...dateFilter, customRef: { $exists: true, $ne: null } } },
      { $group: { _id: "$customRef", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]),
    Visit.countDocuments({ ...dateFilter, referrerDomain: "direct" }),
    Visit.countDocuments(dateFilter),
  ]);

  res.json({
    success: true,
    data: {
      byDomain: byDomain.map((r) => ({ domain: r._id, count: r.count })),
      byUtmSource: byUtmSource.map((r) => ({ source: r._id, count: r.count })),
      byCustomRef: byCustomRef.map((r) => ({ ref: r._id, count: r.count })),
      directVsReferred: {
        direct: directCount,
        referred: total - directCount,
      },
    },
  });
};
