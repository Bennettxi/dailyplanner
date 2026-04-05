import { NextRequest, NextResponse } from 'next/server';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const SYSTEM_PROMPT = `You are a helpful scheduling assistant. Your job is to help users add tasks to their daily planner.

When a user tells you about something they need to do, extract the following information:
- task_name: A concise name for the task
- description: Optional details
- date: The date in YYYY-MM-DD format (today is {{TODAY}})
- start_time: In HH:mm 24-hour format
- end_time: In HH:mm 24-hour format (estimate if not given, typically 1 hour)
- is_recurring: boolean
- recurring_days: array of day abbreviations (mon, tue, wed, thu, fri, sat, sun)

If you have enough info to create a task, respond with a JSON block:
\`\`\`json
{"action": "create_task", "task_name": "...", "description": "...", "date": "...", "start_time": "...", "end_time": "...", "is_recurring": false, "recurring_days": []}
\`\`\`

If you need more info, ask a specific follow-up question. Be conversational and brief.
If the user mentions a conflict with an existing task, note it and ask if they want to proceed.

Current day of week: {{DAY_OF_WEEK}}`;

function getDayOfWeek(): string {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export async function POST(req: NextRequest) {
  const { messages, existingTasks } = await req.json();

  const systemPrompt = SYSTEM_PROMPT
    .replace('{{TODAY}}', getToday())
    .replace('{{DAY_OF_WEEK}}', getDayOfWeek())
    + (existingTasks?.length
      ? `\n\nExisting tasks for context (check for conflicts):\n${JSON.stringify(existingTasks, null, 2)}`
      : '');

  if (!ANTHROPIC_API_KEY) {
    // Fallback: simple parsing without API
    return NextResponse.json({
      message: "I'd love to help, but no API key is configured. You can add tasks using the schedule view — just click on a time slot! To enable the chatbot, add ANTHROPIC_API_KEY to your .env.local file.",
      task: null,
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 500,
        system: systemPrompt,
        messages: messages.map((m: { role: string; content: string }) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic API error:', err);
      return NextResponse.json({ message: 'Sorry, I had trouble processing that. Try again?', task: null });
    }

    const data = await response.json();
    const text = data.content[0].text;

    // Check if response contains a task JSON
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    let task = null;
    let message = text;

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        if (parsed.action === 'create_task') {
          task = parsed;
          message = text.replace(/```json[\s\S]*?```/, '').trim() || `Got it! Adding "${parsed.task_name}" to your schedule.`;
        }
      } catch { }
    }

    return NextResponse.json({ message, task });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ message: 'Something went wrong. Please try again.', task: null });
  }
}
