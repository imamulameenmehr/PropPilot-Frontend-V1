import { NextRequest, NextResponse } from 'next/server';

export async function POST(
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

    // Get the form data (files)
    const formData = await request.formData();

    console.log('🔗 Property Images Upload API Proxy - Request received:', {
      propertyId,
      authHeader: authHeader ? 'Present' : 'Missing',
      filesCount: formData.getAll('images').length,
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/properties/${propertyId}/images`;
    console.log('🔗 Property Images Upload API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        // Don't set Content-Type for FormData - let fetch set it with boundary
      },
      body: formData,
    });

    const data = await response.json();

    console.log('🔗 Property Images Upload API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ Property Images Upload API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ Property Images Upload API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ Property Images Upload API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // Get the image URL to delete from query params
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('imageUrl');

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    console.log('🔗 Property Images Delete API Proxy - Request received:', {
      propertyId,
      imageUrl,
      authHeader: authHeader ? 'Present' : 'Missing',
      backendUrl: BACKEND_URL
    });

    // Forward the request to the backend
    const backendUrl = `${BACKEND_URL}/api/properties/${propertyId}/images?imageUrl=${encodeURIComponent(imageUrl)}`;
    console.log('🔗 Property Images Delete API Proxy - Forwarding to:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'DELETE',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    console.log('🔗 Property Images Delete API Proxy - Backend response:', {
      status: response.status,
      ok: response.ok,
      dataKeys: Object.keys(data)
    });

    if (response.ok) {
      console.log('✅ Property Images Delete API Proxy - Success');
      return NextResponse.json(data, { status: response.status });
    } else {
      console.log('❌ Property Images Delete API Proxy - Backend error:', data);
      return NextResponse.json(data, { status: response.status });
    }

  } catch (error) {
    console.error('❌ Property Images Delete API Proxy - Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
