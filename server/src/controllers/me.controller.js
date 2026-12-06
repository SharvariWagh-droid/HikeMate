import { deleteMyData } from '../services/me.service.js';

export async function deleteData(req, res) {
  res.json({ data: { deleted: await deleteMyData(req.user.uid) } });
}
