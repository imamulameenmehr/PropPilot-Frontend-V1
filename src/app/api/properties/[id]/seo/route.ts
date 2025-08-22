import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
    const { id: propertyId } = await params;
    
    console.log('🔗 Property SEO API Proxy - Request received:', {
      propertyId,
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/properties/${propertyId}/seo`;
    console.log('🔗 Property SEO API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    console.log('🔗 Property SEO API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ Property SEO API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ Property SEO API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ Property SEO API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
