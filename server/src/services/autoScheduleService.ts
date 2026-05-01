import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ScheduleRequest {
  taskTitle: string;
  deadline: string; // YYYY-MM-DD
  estimatedHours?: number;
  notes?: string;
  currentDate: string; // YYYY-MM-DD
  existingEvents: ExistingEvent[];
}

export interface ExistingEvent {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category?: string;
}

export interface TaskChunk {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  chunkNumber: number;
  totalChunks: number;
}

export interface ScheduleResponse {
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  chunks: TaskChunk[];
  reasoning: string;
  message: string;
}

export async function getSmartSchedule(req: ScheduleRequest): Promise<ScheduleResponse> {
  const eventsByDay: Record<string, string[]> = {};
  req.existingEvents.forEach((e) => {
    if (!eventsByDay[e.date]) eventsByDay[e.date] = [];
    eventsByDay[e.date].push(
      `  ${e.startTime}-${e.endTime}: ${e.title}${e.category ? ` [${e.category}]` : ''}`
    );
  });

  const scheduleText = Object.entries(eventsByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, evts]) => `${date}:\n${evts.join('\n')}`)
    .join('\n\n');

  const systemPrompt = `You are an intelligent scheduling assistant for a university student. Your job is to find optimal time slots for new tasks.

Rules:
- Prefer evening slots (19:00-22:00) for assignments and studying
- Keep sessions 1.5-3 hours to avoid burnout
- Spread work across multiple days when deadline allows
- Never schedule during typical meal times (08:00-09:00, 14:00-14:30, 22:00-23:00)
- Never schedule during workout blocks (17:00-18:30)
- Never schedule during fixed classes (they have category "class")
- Only use dates between currentDate and the deadline (inclusive)
- All times must be between 08:00 and 23:00
- DO NOT overlap with any existing event`;

  const userPrompt = `Schedule this task:

Task: "${req.taskTitle}"
Deadline: ${req.deadline}
${req.estimatedHours ? `Estimated hours: ${req.estimatedHours}` : 'Estimate hours needed (typical CS assignment: 4-8 hours)'}
${req.notes ? `Notes: ${req.notes}` : ''}
Current date: ${req.currentDate}

Existing schedule (DO NOT overlap):
${scheduleText || '(no events yet)'}

Respond with ONLY valid JSON (no markdown, no explanation outside JSON):
{
  "priority": "High",
  "estimatedHours": 6,
  "chunks": [
    {
      "title": "${req.taskTitle} (Part 1/2)",
      "date": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "chunkNumber": 1,
      "totalChunks": 2
    }
  ],
  "reasoning": "Brief explanation of why you chose these time slots",
  "message": "I'll schedule [task] across [N] sessions totaling [X] hours."
}`;

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude');

  let jsonText = content.text.trim();
  const match = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) jsonText = match[1].trim();

  const parsed = JSON.parse(jsonText) as ScheduleResponse;

  if (!Array.isArray(parsed.chunks)) throw new Error('Invalid response: missing chunks array');

  parsed.chunks = parsed.chunks.map((c, i) => ({
    ...c,
    chunkNumber: c.chunkNumber ?? i + 1,
    totalChunks: c.totalChunks ?? parsed.chunks.length,
  }));

  return parsed;
}
