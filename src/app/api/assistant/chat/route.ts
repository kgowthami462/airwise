import { NextRequest, NextResponse } from 'next/server';
import { askFamilySafetyAssistant } from '@/services/geminiService';
import { checkRateLimit, getClientIP } from '@/lib/rateLimiter';
import { sanitizeString } from '@/lib/validation';
import { withSecurityHeaders } from '@/lib/apiHeaders';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Check: max 30 requests per minute per IP
    const clientIP = getClientIP(request);
    const rateCheck = checkRateLimit(`chat-${clientIP}`, 30, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Rate limit exceeded. Please wait a moment before sending another query.',
          retryAfterSeconds: Math.ceil(rateCheck.resetMs / 1000)
        },
        { 
          status: 429,
          headers: withSecurityHeaders({ 'Retry-After': String(Math.ceil(rateCheck.resetMs / 1000)) })
        }
      );
    }

    const body = await request.json();
    const { message, airQuality, householdMembers, plannedActivity, timeOfDay, conversationHistory } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Query message is required' },
        { status: 400, headers: withSecurityHeaders() }
      );
    }

    if (!airQuality) {
      return NextResponse.json(
        { success: false, error: 'Air quality metrics are required for grounded advice' },
        { status: 400, headers: withSecurityHeaders() }
      );
    }

    // 2. Input Sanitization
    const sanitizedMessage = sanitizeString(message, 1500);

    const result = await askFamilySafetyAssistant(sanitizedMessage, {
      airQuality,
      householdMembers: householdMembers || [],
      plannedActivity: plannedActivity ? sanitizeString(plannedActivity, 100) : undefined,
      timeOfDay: timeOfDay ? sanitizeString(timeOfDay, 50) : undefined,
      conversationHistory: Array.isArray(conversationHistory)
        ? conversationHistory.slice(-6).map((h: { role: string; content: string }) => ({
            role: h.role === 'user' ? 'user' as const : 'assistant' as const,
            content: sanitizeString(h.content, 1500),
          }))
        : [],
    });

    return NextResponse.json({
      success: true,
      data: result,
    }, { headers: withSecurityHeaders() });
  } catch (err: unknown) {
    console.error('API /api/assistant/chat error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal AI assistant error. Fallback protection active.' },
      { status: 500, headers: withSecurityHeaders() }
    );
  }
}
