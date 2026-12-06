import * as hikeService from '../services/hike.service.js';

export async function list(req, res) {
  res.json({ data: await hikeService.listHikes(req.user.uid) });
}

export async function create(req, res) {
  res.status(201).json({ data: await hikeService.createHike(req.user.uid, req.validated.body) });
}

export async function update(req, res) {
  const hike = await hikeService.updateHike(
    req.user.uid,
    req.validated.params.id,
    req.validated.body,
  );
  res.json({ data: hike });
}

export async function remove(req, res) {
  await hikeService.deleteHike(req.user.uid, req.validated.params.id);
  res.status(204).end();
}

export async function stats(req, res) {
  res.json({ data: await hikeService.getStats(req.user.uid) });
}
