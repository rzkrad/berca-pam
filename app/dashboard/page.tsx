'use client';

import { useEffect, useState } from 'react';
import { supabase, Product } from '@/lib/supabase';
import { getDecisionStatus, getStatusColor } from '@/lib/scoring';
import Link from 'next/link';

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('weighted_final_score', { ascending: false });

    if (data) setProducts(data);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <Link
              href="/products/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              + Add Product
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500 text-sm">Total Products</p>
            <p className="text-3xl font-bold">{products.length}</p>
          </div>
          <div className="bg-green-50 p-6 rounded-xl shadow">
            <p className="text-green-600 text-sm">Acquire & Invest</p>
            <p className="text-3xl font-bold text-green-700">
              {products.filter(p => (p.weighted_final_score || 0) >= 4).length}
            </p>
          </div>
          <div className="bg-blue-50 p-6 rounded-xl shadow">
            <p className="text-blue-600 text-sm">Selective</p>
            <p className="text-3xl font-bold text-blue-700">
              {products.filter(p => (p.weighted_final_score || 0) >= 3 && (p.weighted_final_score || 0) < 4).length}
            </p>
          </div>
          <div className="bg-yellow-50 p-6 rounded-xl shadow">
            <p className="text-yellow-600 text-sm">Opportunistic</p>
            <p className="text-3xl font-bold text-yellow-700">
              {products.filter(p => (p.weighted_final_score || 0) >= 2 && (p.weighted_final_score || 0) < 3).length}
            </p>
          </div>
        </div>

        {/* Product Ranking Table */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Product Ranking</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">TPS (30%)</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">PS (30%)</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Sales (40%)</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Final Score</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Decision</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product, index) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-gray-700">#{index + 1}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-900">{product.name}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {product.vendor_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-gray-700">{product.avg_tps_score?.toFixed(2) || '-'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-gray-700">{product.avg_ps_score?.toFixed(2) || '-'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-gray-700">{product.avg_sales_score?.toFixed(2) || '-'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-lg font-bold text-blue-600">
                        {product.weighted_final_score?.toFixed(2) || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {product.decision_status && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(getDecisionStatus(product.weighted_final_score || 0))}`}>
                          {getDecisionStatus(product.weighted_final_score || 0)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <Link
                        href={`/products/${product.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                      No products yet. <Link href="/products/new" className="text-blue-600 hover:underline">Add your first product</Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
