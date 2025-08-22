import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// POST /api/ai/rent-suggestions - AI rent pricing suggestions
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

    // This will be handled by the backend AI service directly
    // We'll create a dedicated endpoint for this in the future
    const response = await fetch(`${BACKEND_URL}/api/ai/rent-suggestions`, {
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
    console.error('AI rent suggestions API proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI rent suggestions' },
      { status: 500 }
    );
  }
}
