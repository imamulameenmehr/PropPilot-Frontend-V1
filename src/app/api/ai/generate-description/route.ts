import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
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

    // Get the request body
    const body = await request.json();

    console.log('🔗 AI Generate Description API Proxy - Request received:', {
      authHeader: authHeader ? 'Present' : 'Missing',
      bodyKeys: Object.keys(body),
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/ai/generate-description`;
    console.log('🔗 AI Generate Description API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    console.log('🔗 AI Generate Description API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ AI Generate Description API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ AI Generate Description API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ AI Generate Description API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
