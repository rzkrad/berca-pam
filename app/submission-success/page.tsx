import Link from 'next/link';

export default function SubmissionSuccess() {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Thank You!
        </h1>
        
        <p className="text-gray-600 mb-8">
          Your evaluation has been successfully submitted. The scores will be calculated and reflected in the dashboard.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <p className="text-sm text-gray-500 mb-2">What happens next?</p>
          <ul className="text-left text-gray-700 space-y-2">
            <li>✓ Your scores are saved</li>
            <li>✓ Weighted final score is calculated</li>
            <li>✓ Decision status is updated</li>
            <li>✓ Dashboard ranking is refreshed</li>
          </ul>
        </div>
        
        <Link
          href="/"
          className="inline-block bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
