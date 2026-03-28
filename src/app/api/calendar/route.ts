import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !(session as any).accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const timeMin = now.toISOString();
    
    // Set timeMax to the very end of the current day (11:59:59 PM local time of server/browser)
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const timeMax = endOfDay.toISOString();
    
    // Fetch top 1 upcoming event STRICTLY for today
    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&maxResults=1&singleEvents=true&orderBy=startTime`, {
      headers: {
        Authorization: `Bearer ${(session as any).accessToken}`
      }
    });

    if (!res.ok) {
        const err = await res.text();
        return NextResponse.json({ error: 'Google Calendar API error: ' + err }, { status: 500 });
    }

    const data = await res.json();
    
    if (data.items && data.items.length > 0) {
      const event = data.items[0];
      return NextResponse.json({ 
        title: event.summary, 
        startTime: event.start.dateTime || event.start.date 
      });
    }

    return NextResponse.json({ title: null });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
