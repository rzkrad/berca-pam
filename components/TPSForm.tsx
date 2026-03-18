'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface TPSFormProps {
  token: string;
  onComplete: () => void;
}

export default function TPSForm({ token, onComplete }: TPSFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    technical_fit: 3,
    implementation_complexity: 3,
    learning_effort: 3,
    principal_support: 3,
    legal_tkdn: false,
    legal_iso: false,
    legal_pci_dss: false,
    legal_soc2: false,
    legal_gdpr: false,
    notes: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    // First get the product_id from token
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

    const { error } = await supabase.from('tps_evaluations').insert([{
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
          <h3 className="text-lg font-semibold mb-4">Technical Criteria (1-5)</h3>
          
          {[
            { key: 'technical_fit', label: 'Technical Fit', desc: 'How well does it fit our tech stack?' },
            { key: 'implementation_complexity', label: 'Implementation Complexity', desc: 'Ease of implementation (5=easy)' },
            { key: 'learning_effort', label: 'Learning Effort', desc: 'Team learning curve (5=easy)' },
            { key: 'principal_support', label: 'Principal Support', desc: 'Vendor support quality' },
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
                        ? 'bg-blue-600 text-white'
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
          <h3 className="text-lg font-semibold mb-4">Legal Checklist</h3>
          <p className="text-sm text-gray-600 mb-3">Select all certifications that apply</p>
          
          <div className="space-y-2">
            {[
              { key: 'legal_tkdn', label: 'TKDN' },
              { key: 'legal_iso', label: 'ISO Certification' },
              { key: 'legal_pci_dss', label: 'PCI DSS' },
              { key: 'legal_soc2', label: 'SOC 2' },
              { key: 'legal_gdpr', label: 'GDPR Compliant' },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData[item.key as keyof typeof formData] as boolean}
                  onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-gray-700">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Additional comments..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Evaluation'}
        </button>
      </div>
    </form>
  );
}
