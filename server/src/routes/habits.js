import { Router } from "express";

export function habitsRouter(service) {
  const router = Router();
  router.get("/", async (req, res, next) => {
    try { res.json({ habits: await service.listHabits({ search: req.query.search || "", category: req.query.category || "" }) }); }
    catch (err) { next(err); }
  });
  router.post("/", async (req, res, next) => {
    try { res.status(201).json({ habit: await service.createHabit(req.body || {}) }); }
    catch (err) { next(err); }
  });
  router.get("/:id", async (req, res, next) => {
    try { res.json({ habit: await service.getHabit(req.params.id) }); }
    catch (err) { next(err); }
  });
  router.patch("/:id", async (req, res, next) => {
    try { res.json({ habit: await service.updateHabit(req.params.id, req.body || {}) }); }
    catch (err) { next(err); }
  });
  router.delete("/:id", async (req, res, next) => {
    try { res.json(await service.deleteHabit(req.params.id)); }
    catch (err) { next(err); }
  });
  router.post("/:id/checkins", async (req, res, next) => {
    try { res.json({ habit: await service.toggleCheckin(req.params.id, req.body?.date) }); }
    catch (err) { next(err); }
  });
  return router;
}
