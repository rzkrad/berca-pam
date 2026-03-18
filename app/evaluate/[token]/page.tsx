'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import TPSForm from '@/components/TPSForm';
import PSForm from '@/components/PSForm';
import SDForm from '@/components/SDForm';

export default function EvaluatePage() {
  const params = useParams();
  const router = useRouter();
  const [tokenData, setTokenData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    validateToken();
  }, []);

  async function validateToken() {
    const token = params.token as string;
    
    const { data, error } = await supabase
      .from('access_tokens')
      .select('*, products(*)')
      .eq('token', token)
      .single();

    if (error || !data) {
      setError('Invalid token');
    } else if (data.is_used) {
      setError('This link has already been used');
    } else if (data.expires_at && new Date(data.expires_at) < new Date()) {
      setError('This link has expired');
    } else {
      setTokenData(data);
    }
    setLoading(false);
  }

  async function markAsUsed() {
    await supabase
      .from('access_tokens')
      .update({ is_used: true, used_at: new Date().toISOString() })
      .eq('token', params.token);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const role = tokenData?.role;
  const product = tokenData?.products;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">{product?.name}</h1>
          <p className="text-gray-600">
            Evaluation Form - <span className="font-semibold uppercase">{role}</span>
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {role === 'tps' && <TPSForm token={params.token} onComplete={markAsUsed} />}
        {role === 'ps' && <PSForm token={params.token} onComplete={markAsUsed} />}
        {role === 'sd' && <SDForm token={params.token} onComplete={markAsUsed} />}
      </main>
    </div>
  );
}
