import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: currentMember } = await supabase.from('members').select('id').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  const { data: notifications } = await supabase.from('notifications').select('*').eq('member_id', currentMember.id).order('created_at', { ascending: false });
  return NextResponse.json({ notifications: notifications ?? [] });
}

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { memberId, type, title, message, language } = body as { memberId: string; type: string; title: string; message: string; language?: string };
  if (!memberId || !type || !title || !message) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const { data: notification, error } = await supabase.from('notifications').insert({ member_id: memberId, type, title, message, language: language ?? 'en', is_read: false }).select('*').single();

  if (error || !notification) return NextResponse.json({ error: error?.message ?? 'Unable to create notification' }, { status: 500 });
  return NextResponse.json({ notification });
}
