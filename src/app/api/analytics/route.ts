import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
    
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

    console.log('🔗 Analytics API Proxy - Request received:', {
      timeRange,
      authHeader: authHeader ? 'Present' : 'Missing',
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/analytics?timeRange=${timeRange}`;
    console.log('🔗 Analytics API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    console.log('🔗 Analytics API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ Analytics API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ Analytics API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ Analytics API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
