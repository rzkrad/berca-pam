'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface PSFormProps {
  token: string;
  onComplete: () => void;
}

export default function PSForm({ token, onComplete }: PSFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    strategic_alignment: 3,
    vendor_value: 3,
    portfolio_synergy: 3,
    growth_potential: 3,
    investment_vs_return: 3,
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

    const { error } = await supabase.from('ps_evaluations').insert([{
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
          <h3 className="text-lg font-semibold mb-4">Strategic Criteria (1-5)</h3>
          
          {[
            { key: 'strategic_alignment', label: 'Strategic Alignment', desc: 'Alignment with company strategy' },
            { key: 'vendor_value', label: 'Vendor Value', desc: 'Overall vendor reputation and value' },
            { key: 'portfolio_synergy', label: 'Portfolio Synergy', desc: 'Fit with existing portfolio' },
            { key: 'growth_potential', label: 'Growth Potential', desc: 'Market growth opportunities' },
            { key: 'investment_vs_return', label: 'Investment vs Return', desc: 'ROI potential' },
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
                        ? 'bg-green-600 text-white'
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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Additional comments..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Evaluation'}
        </button>
      </div>
    </form>
  );
}
