import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { FiSpinner, FiAlertTriangle, FiFileText, FiCheck, FiSliders, FiClock, FiHeart, FiArrowLeft,FiEye } from 'react-icons/fi';

const PredictionResults: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const navigate = useNavigate();
  const { complaintId } = useParams<{ complaintId: string }>();
  const [prediction, setPrediction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { executeApi } = useApi();

  useEffect(() => {
    const fetchPrediction = async () => {
      if (!complaintId) {
        setError('Invalid complaint ID');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await executeApi(`/predictions/${complaintId}`, {
          method: 'GET',
        });
        setPrediction(result);
      } catch (err: any) {
        setError(err.message || 'Failed to load prediction results');
        console.error('Prediction fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrediction();
  }, [complaintId, executeApi]);

  const severityColors: Record<string, string> = {
    low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    critical: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  };

  const statusColors: Record<string, string> = {
    resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <FiSpinner className="h-8 w-8 animate-spin text-primary-600 dark:text-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <div className="text-center max-w-md px-4">
          <FiAlertTriangle className="h-10 w-10 text-red-600 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Prediction</h2>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <div className="text-center max-w-md px-4">
          <FiFileText className="h-10 w-10 text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Prediction Available</h2>
          <p className="text-gray-600 dark:text-gray-400">
            The AI analysis for this complaint is still pending or could not be generated.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Complaint Analysis Results</h1>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => navigate(-1)}
                  className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  <FiArrowLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate(`/complaint/${complaintId}`)}
                  className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  <FiEye className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Prediction Details */}
          <div className="p-6">
            {/* Severity Indicator */}
            <div className="flex items-center mb-6">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                severityColors[prediction.severity || 'low'] || severityColors.low
              }`}>
                {prediction.severity?.charAt(0).toUpperCase() + prediction.severity?.slice(1) || 'Unknown'} Severity
              </div>
              <div className="ml-4 text-sm text-gray-500 dark:text-gray-400">
                Confidence: {(prediction.confidence || 0) * 100}%{" "}
                <span className="font-medium">{prediction.confidence >= 0.8 ? 'High' : prediction.confidence >= 0.6 ? 'Medium' : 'Low'}</span>
              </div>
            </div>

            {/* Outcome */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Predicted Outcome</h3>
              <p className="text-base text-gray-700 dark:text-gray-300">
                {prediction.predictedOutcome?.replace(/_/g, ' ') || 'Pending'}
              </p>
            </div>

            {/* Summary */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">AI Summary</h3>
              <p className="text-base text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {prediction.summary || 'No summary available'}
              </p>
            </div>

            {/* Recommendations */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Recommended Actions</h3>
              <ul className="space-y-2 list-disc pl-5">
                {(prediction.recommendations || []).map((rec: string, index: number) => (
                  <li key={index} className="text-gray-700 dark:text-gray-300">{rec}</li>
                ))}
                {(prediction.recommendations || []).length === 0 && (
                  <li className="text-gray-500 dark:text-gray-400 italic">No specific recommendations provided</li>
                )}
              </ul>
            </div>

            {/* Next Steps */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Next Steps</h3>
              <p className="text-gray-700 dark:text-gray-300">
                {prediction.nextSteps || 'Please review the complaint details and take appropriate action based on the predicted outcome.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => navigate(-1)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => navigate(`/complaint/${complaintId}`)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                >
                  View Original Complaint
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionResults;