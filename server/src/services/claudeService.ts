import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  location?: string;
  isOutdoor?: boolean;
  category?: string;
}

export interface EventChange {
  eventId: string;
  newStart: string;
  newEnd: string;
  newDate: string;
}

export interface RescheduleProposal {
  id: string;
  description: string;
  changes: EventChange[];
}

export interface RescheduleRequest {
  overrunEvent: CalendarEvent;
  conflictingEvents: CalendarEvent[];
  allEvents: CalendarEvent[];
  excludeProposals?: RescheduleProposal[];
}

export interface RescheduleResponse {
  proposals: RescheduleProposal[];
  message: string;
}

function formatEventForPrompt(event: CalendarEvent): string {
  return `- ID: ${event.id} | "${event.title}" on ${event.date} from ${event.startTime} to ${event.endTime}${event.location ? ` at ${event.location}` : ''}${event.category ? ` [${event.category}]` : ''}`;
}

export async function getReschedulingSuggestions(
  req: RescheduleRequest
): Promise<RescheduleResponse> {
  const { overrunEvent, conflictingEvents, allEvents, excludeProposals } = req;

  const allEventsText = allEvents
    .filter((e) => e.id !== overrunEvent.id)
    .map(formatEventForPrompt)
    .join('\n');

  const conflictText = conflictingEvents.map(formatEventForPrompt).join('\n');
  const overrunText = formatEventForPrompt(overrunEvent);

  const excludeText =
    excludeProposals && excludeProposals.length > 0
      ? `\n\nDo NOT suggest the same rescheduling as these already-proposed plans:\n${excludeProposals
          .map((p) => `- ${p.description}`)
          .join('\n')}`
      : '';

  const systemPrompt = `You are an intelligent calendar assistant for a student named Maryann. Your job is to propose practical rescheduling solutions when events conflict. You understand that:
- Meals (breakfast, lunch, dinner) are flexible but important
- Workout time matters for health
- Academic classes have fixed times and CANNOT be moved
- Lab work and assignments can be rescheduled within the same week
- Recreation time can be moved or shortened if needed
- Events like career fairs and zoo visits have fixed external times and CANNOT be moved

Be practical and considerate of the student's workload. Propose 1-3 concrete alternatives.`;

  const userPrompt = `An event has been extended and now conflicts with other events.

OVERRUN EVENT (extended):
${overrunText}

CONFLICTING EVENTS (need to be rescheduled):
${conflictText}

ALL EVENTS THIS WEEK (for context — these times are occupied):
${allEventsText}
${excludeText}

Please propose 1-3 rescheduling plans for the conflicting events. For each plan:
1. Check that the new time slot is not already occupied by another event
2. Keep events on the same day if possible, otherwise suggest another day this week
3. Try to maintain logical ordering (e.g., don't schedule workout at midnight unless necessary)
4. Classes, career fairs, and external events with fixed times CANNOT be moved

Respond with ONLY valid JSON in this exact format:
{
  "proposals": [
    {
      "id": "plan_1",
      "description": "Brief human-readable description of what moves where",
      "changes": [
        {
          "eventId": "the-exact-event-id-from-above",
          "newDate": "YYYY-MM-DD",
          "newStart": "HH:MM",
          "newEnd": "HH:MM"
        }
      ]
    }
  ],
  "message": "Brief summary of the conflict and what you're proposing"
}

If no feasible slot exists, return:
{
  "proposals": [],
  "message": "I couldn't find space for all displaced tasks. Please review these manually."
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      system: systemPrompt,
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Extract JSON from the response
    let jsonText = content.text.trim();

    // Handle code blocks if Claude wraps in ```json
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    const parsed = JSON.parse(jsonText) as RescheduleResponse;

    // Validate the structure
    if (!Array.isArray(parsed.proposals)) {
      throw new Error('Invalid response structure');
    }

    // Add IDs if missing
    parsed.proposals = parsed.proposals.map((p, i) => ({
      ...p,
      id: p.id || `plan_${Date.now()}_${i}`,
    }));

    return parsed;
  } catch (err) {
    console.error('Claude API error:', err);
    throw err;
  }
}
