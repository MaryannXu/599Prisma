import { Router, Request, Response } from 'express';
import { getSmartSchedule, ScheduleRequest } from '../services/autoScheduleService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as ScheduleRequest;

    if (!body.taskTitle || !body.deadline || !body.currentDate) {
      return res.status(400).json({
        error: 'Missing required fields: taskTitle, deadline, currentDate',
      });
    }

    const result = await getSmartSchedule(body);
    return res.json(result);
  } catch (err: any) {
    console.error('Schedule route error:', err);

    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: "Couldn't parse AI response. Please try again." });
    }

    return res.status(500).json({ error: 'Failed to generate schedule. Please try again.' });
  }
});

export default router;
