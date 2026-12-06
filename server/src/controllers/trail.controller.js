import * as trailService from '../services/trail.service.js';
import { getTrailWeather } from '../services/weather.service.js';

export async function list(req, res) {
  res.json(await trailService.listTrails(req.validated.query));
}

export async function regions(_req, res) {
  res.json({ data: await trailService.listRegions() });
}

export async function getOne(req, res) {
  res.json({ data: await trailService.getTrail(req.validated.params.idOrSlug) });
}

export async function weather(req, res) {
  const trail = await trailService.getTrail(req.validated.params.idOrSlug);
  res.json({ data: await getTrailWeather(trail) });
}
