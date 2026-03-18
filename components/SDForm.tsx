'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface SDFormProps {
  token: string;
  onComplete: () => void;
}

export default function SDForm({ token, onComplete }: SDFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    market_demand: 3,
    strategic_gain: 3,
    revenue_potential: 3,
    competitive_position: 3,
    sales_complexity: 3,
    notes: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const { data: tokenData } = await supabase
      .from('access_tokens')
      .select('product_id')
      .eq('token', token)
      .single();

    if (!tokenData) {
      alert('Invalid token');
      setSubmitting(false);
      return;
    }

    const { error } = await supabase.from('sd_evaluations').insert([{
      product_id: tokenData.product_id,
      ...formData,
    }]);

    if (error) {
      alert('Error submitting: ' + error.message);
    } else {
      await onComplete();
      router.push('/submission-success');
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Sales Criteria (1-5)</h3>
          
          {[
            { key: 'market_demand', label: 'Market Demand', desc: 'Current market need' },
            { key: 'strategic_gain', label: 'Strategic Gain', desc: 'Competitive advantage' },
            { key: 'revenue_potential', label: 'Revenue Potential', desc: 'Expected revenue generation' },
            { key: 'competitive_position', label: 'Competitive Position', desc: 'Market positioning' },
            { key: 'sales_complexity', label: 'Sales Complexity', desc: 'Ease of selling (5=easy)' },
          ].map((field) => (
            <div key={field.key} className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
              </label>
              <p className="text-xs text-gray-500 mb-2">{field.desc}</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setFormData({ ...formData, [field.key]: score })}
                    className={`w-10 h-10 rounded-lg font-medium transition ${
                      formData[field.key as keyof typeof formData] === score
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Additional comments..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Evaluation'}
        </button>
      </div>
    </form>
  );
}
