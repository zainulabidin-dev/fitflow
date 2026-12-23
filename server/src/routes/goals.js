import { Router } from "express";

export function goalsRouter(service) {
  const router = Router();
  router.get("/", async (req, res, next) => {
    try { res.json({ goals: await service.listGoals() }); } catch (err) { next(err); }
  });
  router.post("/", async (req, res, next) => {
    try { res.status(201).json({ goal: await service.createGoal(req.body || {}) }); } catch (err) { next(err); }
  });
  router.patch("/:id", async (req, res, next) => {
    try { res.json({ goal: await service.updateGoal(req.params.id, req.body || {}) }); } catch (err) { next(err); }
  });
  router.post("/:id/progress", async (req, res, next) => {
    try { res.json({ goal: await service.adjustGoalProgress(req.params.id, req.body?.delta) }); } catch (err) { next(err); }
  });
  router.delete("/:id", async (req, res, next) => {
    try { res.json(await service.deleteGoal(req.params.id)); } catch (err) { next(err); }
  });
  return router;
}
