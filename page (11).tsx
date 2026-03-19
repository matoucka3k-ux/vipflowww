import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc('expire_subscriptions');
  return NextResponse.json({ expired: data, error: error?.message });
}
