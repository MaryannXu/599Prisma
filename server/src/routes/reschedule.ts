import { Router, Request, Response } from 'express';
import { getReschedulingSuggestions, RescheduleRequest } from '../services/claudeService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as RescheduleRequest;

    if (!body.overrunEvent || !body.conflictingEvents || !body.allEvents) {
      return res.status(400).json({
        error: 'Missing required fields: overrunEvent, conflictingEvents, allEvents',
      });
    }

    if (body.conflictingEvents.length === 0) {
      return res.json({
        proposals: [],
        message: 'No conflicts detected.',
      });
    }

    const result = await getReschedulingSuggestions(body);
    return res.json(result);
  } catch (err: any) {
    console.error('Reschedule route error:', err);

    if (err.message?.includes('API')) {
      return res.status(503).json({
        proposals: [],
        message: 'AI service temporarily unavailable. Please try again.',
      });
    }

    if (err instanceof SyntaxError) {
      return res.status(500).json({
        proposals: [],
        message: "Couldn't parse AI response. Please try again.",
      });
    }

    return res.status(500).json({
      proposals: [],
      message: 'An error occurred while generating suggestions.',
    });
  }
});

export default router;
