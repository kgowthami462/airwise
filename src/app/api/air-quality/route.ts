import { NextRequest, NextResponse } from 'next/server';
import { getStationAirQuality } from '@/services/cpcbService';
import { findNearestStation } from '@/constants/indianStations';
import { checkRateLimit, getClientIP } from '@/lib/rateLimiter';
import { validateCoordinates } from '@/lib/validation';
import { withSecurityHeaders } from '@/lib/apiHeaders';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Rate Limiting: max 120 calls per min per IP
    const clientIP = getClientIP(request);
    const rateCheck = checkRateLimit(`aq-${clientIP}`, 120, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded. Please slow down requests.' },
        { status: 429, headers: withSecurityHeaders() }
      );
    }

    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId');
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const mode = searchParams.get('mode') as 'live' | 'cached' | 'demo' | null;

    let targetStationId = stationId;

    if (!targetStationId && lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      if (validateCoordinates(latitude, longitude)) {
        const { station } = findNearestStation(latitude, longitude);
        targetStationId = station.id;
      } else {
        return NextResponse.json(
          { success: false, error: 'Invalid latitude/longitude coordinates supplied' },
          { status: 400, headers: withSecurityHeaders() }
        );
      }
    }

    if (!targetStationId) {
      targetStationId = 'delhi-anand-vihar';
    }

    const data = await getStationAirQuality(targetStationId, mode || undefined);
    return NextResponse.json({ success: true, data }, { headers: withSecurityHeaders() });
  } catch (err: unknown) {
    console.error('API /api/air-quality error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch air quality data' },
      { status: 500, headers: withSecurityHeaders() }
    );
  }
}
