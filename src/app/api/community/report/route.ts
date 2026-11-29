import { NextRequest, NextResponse } from 'next/server';
import { PollutionReport } from '@/types';
import { checkRateLimit, getClientIP } from '@/lib/rateLimiter';
import { sanitizeString, validateImagePayload } from '@/lib/validation';
import { withSecurityHeaders } from '@/lib/apiHeaders';

export const dynamic = 'force-dynamic';

// In-memory store for citizen reports
let communityReports: PollutionReport[] = [
  {
    id: 'rep-1',
    ticketId: '#CPCB-2026-1049',
    category: 'biomass_trash_burning',
    locality: 'Anand Vihar ISBT Backside',
    city: 'Delhi',
    landmark: 'Behind Road No. 56 Flyover',
    severity: 'Severe',
    description: 'Open burning of municipal solid waste and dry leaves along railway tracks causing dense black smoke.',
    hasPhoto: true,
    timestamp: '2026-11-27T08:15:00.000Z',
    status: 'Assigned to Ward Inspector',
    actionAuthority: 'DPCC Flying Squad & EDMC Ward 42',
  },
  {
    id: 'rep-2',
    ticketId: '#CPCB-2026-1042',
    category: 'construction_dust',
    locality: 'Sector 62 Commercial Zone',
    city: 'Noida',
    landmark: 'Opposite Electronic City Metro Station',
    severity: 'Moderate',
    description: 'Commercial high-rise construction operating without anti-smog guns or green geotextile dust curtains.',
    hasPhoto: true,
    timestamp: '2026-11-26T14:30:00.000Z',
    status: 'Under Investigation',
    actionAuthority: 'Noida Authority Dust Mitigation Cell',
  },
  {
    id: 'rep-3',
    ticketId: '#CPCB-2026-1038',
    category: 'idling_commercial',
    locality: 'Central Silk Board Junction',
    city: 'Bengaluru',
    landmark: 'Towards Hosur Road Ramp',
    severity: 'Moderate',
    description: 'Over 30 interstate diesel freight trucks idling for more than 45 minutes in gridlock with visible soot.',
    hasPhoto: false,
    timestamp: '2026-11-25T19:40:00.000Z',
    status: 'Resolved',
    actionAuthority: 'Bengaluru Traffic Police / KSPCB Enforcement',
  },
];

export async function GET() {
  return NextResponse.json(
    {
      success: true,
      data: communityReports,
    },
    { headers: withSecurityHeaders() }
  );
}

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting: max 15 reports per minute per IP to prevent spamming
    const clientIP = getClientIP(request);
    const rateCheck = checkRateLimit(`report-${clientIP}`, 15, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many reports submitted. Please wait before submitting another report.',
        },
        { status: 429, headers: withSecurityHeaders() }
      );
    }

    const body = await request.json();
    const { category, locality, city, landmark, severity, description, hasPhoto, photoUrl } = body;

    // 2. Strict Input Validation
    if (!category || !locality || !city || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing required report fields (category, locality, city, description)' },
        { status: 400, headers: withSecurityHeaders() }
      );
    }

    const validCategories = [
      'biomass_trash_burning',
      'construction_dust',
      'idling_commercial',
      'unpaved_road_dust',
      'industrial_smoke',
      'other',
    ];

    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { success: false, error: 'Invalid pollution category specified' },
        { status: 400, headers: withSecurityHeaders() }
      );
    }

    // Validate photo if provided
    if (photoUrl) {
      const imgCheck = validateImagePayload(photoUrl, 5 * 1024 * 1024);
      if (!imgCheck.valid) {
        return NextResponse.json(
          { success: false, error: imgCheck.error || 'Invalid photo upload' },
          { status: 400, headers: withSecurityHeaders() }
        );
      }
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newReport: PollutionReport = {
      id: `rep-${Date.now()}`,
      ticketId: `#CPCB-2026-${randomNum}`,
      category,
      locality: sanitizeString(locality, 100),
      city: sanitizeString(city, 60),
      landmark: landmark ? sanitizeString(landmark, 150) : 'Local area',
      severity: ['Moderate', 'Severe', 'Critical Emergency'].includes(severity) ? severity : 'Moderate',
      description: sanitizeString(description, 1000),
      hasPhoto: Boolean(hasPhoto || photoUrl),
      photoUrl: photoUrl || undefined,
      timestamp: new Date().toISOString(),
      status: 'Received',
      actionAuthority: 'CPCB / State Pollution Control Board Field Dispatch',
    };

    communityReports = [newReport, ...communityReports.slice(0, 49)]; // maintain last 50 reports in memory

    return NextResponse.json(
      {
        success: true,
        data: newReport,
      },
      { headers: withSecurityHeaders() }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: 'Failed to submit pollution report' },
      { status: 500, headers: withSecurityHeaders() }
    );
  }
}
