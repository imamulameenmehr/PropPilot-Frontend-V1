import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const { searchParams } = new URL(request.url);
    
    console.log('🔗 Properties API Proxy - Request received:', {
      authHeader: authHeader ? 'Present' : 'Missing',
      searchParams: searchParams.toString(),
      backendUrl: BACKEND_URL
    });
    
    if (!authHeader) {
      console.log('❌ Properties API Proxy - No auth header');
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    // Forward all query parameters
    const queryString = searchParams.toString();
    const url = `${BACKEND_URL}/api/properties${queryString ? `?${queryString}` : ''}`;
    
    console.log('🔗 Properties API Proxy - Forwarding to:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    console.log('🔗 Properties API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (!response.ok) {
      console.log('❌ Properties API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

    console.log('✅ Properties API Proxy - Success');
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Properties API proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const body = await request.json();
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/properties`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Properties create API proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to create property' },
      { status: 500 }
    );
  }
}
