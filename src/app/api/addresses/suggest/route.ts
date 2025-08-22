import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// GET /api/addresses/suggest - Google Places autocomplete (requires auth)
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const { searchParams } = new URL(request.url);
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    // Forward all query parameters, but map 'input' to 'q' for backend compatibility
    const input = searchParams.get('input');
    const q = searchParams.get('q');
    const queryParam = input ? `q=${encodeURIComponent(input)}` : q ? `q=${encodeURIComponent(q)}` : '';
    const url = `${BACKEND_URL}/api/addresses/suggest${queryParam ? `?${queryParam}` : ''}`;

    console.log('🔗 Frontend API Proxy - Forwarding to:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('🔗 Backend response error:', response.status, data);
      return NextResponse.json(data, { status: response.status });
    }

    console.log('🔗 Backend response success:', data);
    return NextResponse.json(data);
  } catch (error) {
    console.error('🔗 Addresses API proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch address suggestions' },
      { status: 500 }
    );
  }
}
