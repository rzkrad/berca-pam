'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase, Product } from '@/lib/supabase';
import { getDecisionStatus, getStatusColor } from '@/lib/scoring';
import Link from 'next/link';

export default function ProductDetail() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [inviteLinks, setInviteLinks] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchProduct();
  }, []);

  async function fetchProduct() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', params.id)
      .single();

    if (data) setProduct(data);
    setLoading(false);
  }

  async function generateInvite(role: 'tps' | 'ps' | 'sd') {
    setGenerating(role);
    
    const { data, error } = await supabase
      .from('access_tokens')
      .insert([{
        product_id: product!.id,
        role: role,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }])
      .select()
      .single();

    if (data) {
      const link = `${window.location.origin}/evaluate/${data.token}`;
      setInviteLinks({ ...inviteLinks, [role]: link });
      
      // Copy to clipboard
      navigator.clipboard.writeText(link);
      alert(`${role.toUpperCase()} link copied to clipboard!`);
    }
    
    setGenerating(null);
  }

  if (loading || !product) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/dashboard" className="text-blue-600 hover:underline">&larr; Back to Dashboard</Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">{product.name}</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Product Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Product Information</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-500">Vendor</dt>
                  <dd className="font-medium">{product.vendor_name || '-'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Category</dt>
                  <dd className="font-medium">{product.category || '-'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Description</dt>
                  <dd className="font-medium">{product.description || '-'}</dd>
                </div>
              </dl>
            </div>

            {/* Scores */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Evaluation Scores</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">TPS Score</p>
                  <p className="text-2xl font-bold text-blue-700">{product.avg_tps_score?.toFixed(2) || '-'}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">PS Score</p>
                  <p className="text-2xl font-bold text-green-700">{product.avg_ps_score?.toFixed(2) || '-'}</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">Sales Score</p>
                  <p className="text-2xl font-bold text-purple-700">{product.avg_sales_score?.toFixed(2) || '-'}</p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium">Final Weighted Score</span>
                  <span className="text-3xl font-bold text-blue-600">
                    {product.weighted_final_score?.toFixed(2) || 'Pending'}
                  </span>
                </div>
                {product.decision_status && (
                  <div className="mt-3">
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(getDecisionStatus(product.weighted_final_score || 0))}`}>
                      {getDecisionStatus(product.weighted_final_score || 0)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Invite Panel */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Generate Evaluation Links</h2>
              <p className="text-sm text-gray-600 mb-4">
                Click to generate and copy unique evaluation links for each team.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={() => generateInvite('tps')}
                  disabled={generating !== null}
                  className="w-full py-3 px-4 bg-blue-100 text-blue-700 rounded-lg font-medium hover:bg-blue-200 disabled:opacity-50 flex justify-between items-center"
                >
                  <span>TPS Evaluation</span>
                  <span>{generating === 'tps' ? '...' : '→'}</span>
                </button>
                
                <button
                  onClick={() => generateInvite('ps')}
                  disabled={generating !== null}
                  className="w-full py-3 px-4 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 disabled:opacity-50 flex justify-between items-center"
                >
                  <span>PS Evaluation</span>
                  <span>{generating === 'ps' ? '...' : '→'}</span>
                </button>
                
                <button
                  onClick={() => generateInvite('sd')}
                  disabled={generating !== null}
                  className="w-full py-3 px-4 bg-purple-100 text-purple-700 rounded-lg font-medium hover:bg-purple-200 disabled:opacity-50 flex justify-between items-center"
                >
                  <span>SD Evaluation</span>
                  <span>{generating === 'sd' ? '...' : '→'}</span>
                </button>
              </div>

              {Object.entries(inviteLinks).map(([role, link]) => (
                <div key={role} className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase">{role.toUpperCase()} Link</p>
                  <p className="text-sm text-blue-600 break-all">{link}</p>
                </div>
              ))}
            </div>

            {/* Decision Criteria */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Decision Criteria</h2>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>Sales Weight</span>
                  <span className="font-medium">40%</span>
                </li>
                <li className="flex justify-between">
                  <span>TPS Weight</span>
                  <span className="font-medium">30%</span>
                </li>
                <li className="flex justify-between">
                  <span>PS Weight</span>
                  <span className="font-medium">30%</span>
                </li>
              </ul>
              <hr className="my-4" />
              <ul className="space-y-2 text-sm">
                <li><span className="text-green-600">●</span> ≥ 4.0: Acquire & Invest</li>
                <li><span className="text-blue-600">●</span> ≥ 3.0: Selective</li>
                <li><span className="text-yellow-600">●</span> ≥ 2.0: Opportunistic</li>
                <li><span className="text-red-600">●</span> &lt; 2.0: Reject</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
