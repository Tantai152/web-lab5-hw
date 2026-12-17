import { useState } from 'react';
import { EVIDENCE_TELEMETRY } from './data/evidenceData.js';
import CopilotInspector from './components/CopilotInspector.jsx';
import ConsentModal from './components/ConsentModal.jsx';

export default function App() {
  const [mounted, setMounted] = useState(true);
  const [consentPrompt, setConsentPrompt] = useState(null);

  const handleApprove = () => {
    setConsentPrompt(null);
  };

  const handleReject = () => {
    setConsentPrompt(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <header className="mb-6 flex items-center gap-2">
        <span className="text-amber-500">⚖️</span>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          #JusticeForHimassTanVuu — WebMCP Copilot
        </h1>
      </header>

      {/* Mount / Unmount toggle — proves unregisterTool() works */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => setMounted((prev) => !prev)}
          className={`px-4 py-2 rounded font-medium transition-colors ${
            mounted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {mounted ? 'Unmount Copilot Tools' : 'Mount Copilot Tools'}
        </button>
        <span className={`text-sm font-medium ${
          mounted ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
        }`}>
          WebMCP tools {mounted ? 'registered' : 'unregistered'}
        </span>
      </div>

      {/* Human evidence table */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
          Human Evidence Table — Sept 23, 2026 Ban Timeline
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Player
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Stage
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Ban Date
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  FPS
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Recoil (°)
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Sync (ms)
                </th>
                <th className="text-left p-3 font-semibold text-gray-600 dark:text-gray-400">
                  Endorsements
                </th>
              </tr>
            </thead>
            <tbody>
              {EVIDENCE_TELEMETRY.map((reel) => (
                <tr
                  key={reel._id}
                  className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.player}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.stage}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.banTimelineDate.toDateString()}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.telemetry.fps}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.telemetry.verticalRecoilDeg}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.telemetry.syncOffsetMs}
                  </td>
                  <td className="p-3 text-gray-900 dark:text-white">
                    {reel.endorsements}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dual-interface Copilot console (conditionally mounted) */}
      {mounted ? (
        <CopilotInspector />
      ) : (
        <div className="p-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            Copilot tools are unmounted. Click "Mount Copilot Tools" to register them.
          </p>
        </div>
      )}

      {/* Root-level Consent Modal (managed by App) */}
      <ConsentModal
        isOpen={!!consentPrompt}
        prompt={consentPrompt}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}