import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
    const { id: propertyId } = await params;
    
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header is required' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '30d';

    console.log('🔗 Property Analytics API Proxy - Request received:', {
      propertyId,
      timeRange,
      authHeader: authHeader ? 'Present' : 'Missing',
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/analytics/property/${propertyId}?timeRange=${timeRange}`;
    console.log('🔗 Property Analytics API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    console.log('🔗 Property Analytics API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ Property Analytics API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ Property Analytics API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ Property Analytics API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
