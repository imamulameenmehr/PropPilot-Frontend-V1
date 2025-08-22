import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const authHeader = request.headers.get('Authorization');
    
    // Debug logging
    console.log('🔍 Frontend Proxy - Request received');
    console.log('🔍 Frontend Proxy - Request body:', body);
    console.log('🔍 Frontend Proxy - Auth header present:', !!authHeader);
    console.log('🔍 Frontend Proxy - Auth header preview:', authHeader ? `${authHeader.substring(0, 30)}...` : 'None');
    
    // Forward the request to the backend server
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    console.log('🔍 Frontend Proxy - Forwarding to backend:', `${backendUrl}/api/organizations`);
    
    const response = await fetch(`${backendUrl}/api/organizations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader || '',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.log('❌ Frontend Proxy - Backend request failed');
      console.log('❌ Frontend Proxy - Status:', response.status);
      console.log('❌ Frontend Proxy - Error details:', errorData);
      return NextResponse.json(
        { error: 'Backend request failed', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error in organizations proxy route:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
