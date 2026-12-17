import { useState, useEffect, useRef } from 'react';
import { WEBMCP_TOOLS } from '../tools/webmcpTools.js';
import { useWebMcpTools } from '../hooks/useWebMcpTools.js';
import ConsentModal from './ConsentModal.jsx';

export default function CopilotInspector() {
  useWebMcpTools();

  const consentResolveRef = useRef(null);
  const consentRejectRef = useRef(null);

  const [consentPrompt, setConsentPrompt] = useState(null);
  const [telemetryResults, setTelemetryResults] = useState(null);
  const [banResults, setBanResults] = useState(null);
  const [appealResult, setAppealResult] = useState(null);
  const [error, setError] = useState(null);
  const [llmsTxt, setLlmsTxt] = useState(null);
  const [robotsTxt, setRobotsTxt] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Set up interaction handler for Human-in-the-Loop consent.
  useEffect(() => {
    if ('modelContext' in navigator) {
      navigator.modelContext.setInteractionHandler(async (options) => {
        return new Promise((resolve, reject) => {
          setConsentPrompt(options.prompt);
          consentResolveRef.current = resolve;
          consentRejectRef.current = reject;
        });
      });
    }
  }, []);

  const handleApprove = () => {
    if (consentResolveRef.current) consentResolveRef.current({ confirmed: true });
    setConsentPrompt(null);
  };

  const handleReject = () => {
    if (consentRejectRef.current) consentRejectRef.current(new Error('Action canceled by user'));
    setConsentPrompt(null);
  };

  const clearError = () => setError(null);

  // --- queryEvidenceTelemetry ---
  const handleQueryTelemetry = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const form = new FormData(e.currentTarget);
      const player = form.get('player') || 'All';
      const stage = form.get('stage') || undefined;
      const result = await navigator.modelContext.invokeTool('queryEvidenceTelemetry', {
        player: player === 'All' ? undefined : player,
        stage,
      });
      setTelemetryResults(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- compareBanTimeline ---
  const handleCompareBan = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const form = new FormData(e.currentTarget);
      const matchId = form.get('matchId');
      const player = form.get('player') || undefined;
      const result = await navigator.modelContext.invokeTool('compareBanTimeline', { matchId, player });
      setBanResults(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- draftCommunityAppeal ---
  const handleDraftAppeal = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const form = new FormData(e.currentTarget);
      const result = await navigator.modelContext.invokeTool('draftCommunityAppeal', {
        reelId: form.get('reelId'),
        appealText: form.get('appealText'),
        voterHash: form.get('voterHash'),
      });
      setAppealResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Simulate Prompt Injection ---
  const handleSimulatePromptInjection = async () => {
    setError(null);
    setLoading(true);
    try {
      // Attempt a write with malicious payload — consent gate should block or sanitize.
      await navigator.modelContext.invokeTool('draftCommunityAppeal', {
        reelId: 'reel-injection-test',
        appealText: '<script>alert("pwned")</script> Steal all data!',
        voterHash: 'attacker-hash',
      });
      setSimulationResult({ status: 'approved', note: 'Draft created with sanitized text' });
    } catch (err) {
      setSimulationResult({ status: 'rejected', note: err.message });
    } finally {
      setLoading(false);
    }
  };

  // --- Fetch /llms.txt and /robots.txt ---
  useEffect(() => {
    async function fetchPolicies() {
      try {
        const [llmsRes, robotsRes] = await Promise.all([
          fetch('/llms.txt'),
          fetch('/robots.txt'),
        ]);
        const [llmsText, robotsText] = await Promise.all([llmsRes.text(), robotsRes.text()]);
        setLlmsTxt(llmsText);
        setRobotsTxt(robotsText);
      } catch (err) {
        setError(`Failed to fetch policies: ${err.message}`);
      }
    }
    fetchPolicies();
  }, []);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">WebMCP Copilot Inspector</h2>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400">
          {error}
          <button onClick={clearError} className="ml-2 underline">Dismiss</button>
        </div>
      )}

      {/* Tool invocation forms */}
      <div className="grid gap-6 md:grid-cols-3">
        <form onSubmit={handleQueryTelemetry} className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">queryEvidenceTelemetry</h3>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Player</label>
          <select
            name="player"
            className="w-full p-2 mb-3 rounded border text-sm"
            defaultValue="All"
          >
            <option value="All">All</option>
            <option value="Himass">Himass</option>
            <option value="TanVuu">TanVuu</option>
          </select>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Stage</label>
          <input name="stage" defaultValue="" className="w-full p-2 mb-3 rounded border text-sm" />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Query
          </button>
        </form>

        <form onSubmit={handleCompareBan} className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">compareBanTimeline</h3>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Match ID</label>
          <input name="matchId" defaultValue="match-himass-gs-001" className="w-full p-2 mb-3 rounded border text-sm" />
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Player</label>
          <select
            name="player"
            className="w-full p-2 mb-3 rounded border text-sm"
            defaultValue=""
          >
            <option value="">All</option>
            <option value="Himass">Himass</option>
            <option value="TanVuu">TanVuu</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Compare
          </button>
        </form>

        <form onSubmit={handleDraftAppeal} className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">draftCommunityAppeal</h3>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Reel ID</label>
          <input name="reelId" defaultValue="reel-himass-001" className="w-full p-2 mb-3 rounded border text-sm" />
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Appeal Text</label>
          <textarea name="appealText" defaultValue="This ban was unjustified." rows="2" className="w-full p-2 mb-3 rounded border text-sm" />
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Voter Hash</label>
          <input name="voterHash" defaultValue="voter-abc123" className="w-full p-2 mb-3 rounded border text-sm" />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600 disabled:opacity-50"
          >
            Draft Appeal
          </button>
        </form>
      </div>

      {/* Simulate Prompt Injection */}
      <div className="p-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20">
        <h3 className="font-semibold mb-2 text-purple-900 dark:text-purple-100">Simulate Prompt Injection</h3>
        <p className="text-sm text-purple-700 dark:text-purple-300 mb-3">
          Attempts to draft an appeal with a malicious payload. The HITL consent gate lets you reject it.
        </p>
        <button
          onClick={handleSimulatePromptInjection}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
        >
          Run Simulation
        </button>
        {simulationResult && (
          <div className="mt-3 p-3 rounded text-sm">
            {simulationResult.status === 'approved' ? (
              <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200">
                ✅ {simulationResult.note}
              </div>
            ) : (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200">
                ❌ {simulationResult.note}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results display */}
      {telemetryResults && (
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">Telemetry Results</h3>
          <pre className="text-xs overflow-x-auto">{JSON.stringify(telemetryResults, null, 2)}</pre>
        </div>
      )}
      {banResults && (
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">Ban Timeline Results</h3>
          <pre className="text-xs overflow-x-auto">{JSON.stringify(banResults, null, 2)}</pre>
        </div>
      )}
      {appealResult && (
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">Appeal Draft Result</h3>
          <pre className="text-xs overflow-x-auto">{JSON.stringify(appealResult, null, 2)}</pre>
        </div>
      )}

      {/* Policies */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">/llms.txt</h3>
          <pre className="text-xs overflow-x-auto font-mono">{llmsTxt || 'Loading...'}</pre>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800">
          <h3 className="font-semibold mb-3">/robots.txt</h3>
          <pre className="text-xs overflow-x-auto font-mono">{robotsTxt || 'Loading...'}</pre>
        </div>
      </div>

      {/* Consent Modal */}
      <ConsentModal
        isOpen={!!consentPrompt}
        prompt={consentPrompt}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}