import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(request: Request) {
  const body = await request.json();
  const { token, role, data } = body;

  // Validate token
  const { data: tokenData, error: tokenError } = await supabase
    .from('access_tokens')
    .select('product_id, is_used, expires_at')
    .eq('token', token)
    .single();

  if (tokenError || !tokenData) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
  }

  if (tokenData.is_used) {
    return NextResponse.json({ error: 'Token already used' }, { status: 400 });
  }

  if (tokenData.expires_at && new Date(tokenData.expires_at) < new Date()) {
    return NextResponse.json({ error: 'Token expired' }, { status: 400 });
  }

  // Insert evaluation based on role
  let error;
  if (role === 'tps') {
    const result = await supabase.from('tps_evaluations').insert([{
      product_id: tokenData.product_id,
      ...data
    }]);
    error = result.error;
  } else if (role === 'ps') {
    const result = await supabase.from('ps_evaluations').insert([{
      product_id: tokenData.product_id,
      ...data
    }]);
    error = result.error;
  } else if (role === 'sd') {
    const result = await supabase.from('sd_evaluations').insert([{
      product_id: tokenData.product_id,
      ...data
    }]);
    error = result.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Mark token as used
  await supabase
    .from('access_tokens')
    .update({ is_used: true, used_at: new Date().toISOString() })
    .eq('token', token);

  return NextResponse.json({ success: true });
}
