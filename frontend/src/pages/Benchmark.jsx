import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Info, Play } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  fetchBenchmarkResults,
  runBenchmark,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

const FULL_SIZES = [1000, 5000, 10000, 50000, 100000];
const QUICK_SIZES = [1000, 5000, 10000];

function Benchmark() {
  const [report, setReport] = useState(null);
  const [preset, setPreset] = useState("full");
  const [maxDistance, setMaxDistance] = useState(2);

  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const runAbortRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function loadLatest() {
      setIsLoadingInitial(true);
      try {
        const data = await fetchBenchmarkResults({ signal: controller.signal });
        if (isCurrent && data.hasResults) {
          setReport(data);
        }
      } catch (error) {
        if (isCurrent && !isRequestCanceled(error)) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isCurrent) {
          setIsLoadingInitial(false);
        }
      }
    }

    loadLatest();

    return () => {
      isCurrent = false;
      controller.abort();
      runAbortRef.current?.abort();
    };
  }, []);

  const handleRunBenchmark = async () => {
    runAbortRef.current?.abort();
    const controller = new AbortController();
    runAbortRef.current = controller;

    setIsRunning(true);
    setErrorMessage("");

    try {
      const sizes = preset === "quick" ? QUICK_SIZES : FULL_SIZES;
      const data = await runBenchmark(
        { sizes, maxDistance },
        { signal: controller.signal }
      );
      if (!controller.signal.aborted) {
        setReport(data);
      }
    } catch (error) {
      if (!isRequestCanceled(error)) {
        setErrorMessage(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsRunning(false);
      }
    }
  };

  const latestRow = report?.results?.[report.results.length - 1] ?? null;
  const maxSpeedup =
    latestRow && latestRow.optimized.executionTimeMs > 0
      ? (latestRow.naive.executionTimeMs / latestRow.optimized.executionTimeMs).toFixed(2)
      : null;
  const cellReductionPct =
    latestRow && latestRow.naive.dpCellsAllocated > 0
      ? (
          ((latestRow.naive.dpCellsAllocated - latestRow.optimized.dpCellsAllocated) /
            latestRow.naive.dpCellsAllocated) *
          100
        ).toFixed(1)
      : null;
  const allMatch = Boolean(report?.results?.length) && report.results.every((row) => row.outputsMatch);

  const chartData = (report?.results ?? []).map((row) => ({
    sizeLabel: `${row.dictionarySize.toLocaleString()}`,
    naiveTimeMs: row.naive.executionTimeMs,
    optimizedTimeMs: row.optimized.executionTimeMs,
    naiveCellsK: Number((row.naive.dpCellsAllocated / 1000).toFixed(1)),
    optimizedCellsK: Number((row.optimized.dpCellsAllocated / 1000).toFixed(1))
  }));

  return (
    <section className="page-container benchmark-page">
      <div className="section-header-bar">
        <div>
          <h1>Algorithm Benchmark</h1>
          <p className="dictionary-subtitle">
            Compare Naive 2D Matrix DP vs Rolling-Row Optimized DP across dictionary sizes.
          </p>
        </div>
      </div>

      <div className="panel-card benchmark-controls">
        <div className="control-group">
          <label htmlFor="benchmark-preset">Dictionary Scale</label>
          <select
            id="benchmark-preset"
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            disabled={isRunning}
          >
            <option value="full">Full Suite (1k – 100k terms)</option>
            <option value="quick">Quick Suite (1k – 10k terms)</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="benchmark-threshold">Max Edit Distance (k)</label>
          <select
            id="benchmark-threshold"
            value={maxDistance}
            onChange={(e) => setMaxDistance(Number(e.target.value))}
            disabled={isRunning}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </div>

        <button
          type="button"
          className="primary-action-button"
          onClick={handleRunBenchmark}
          disabled={isRunning}
        >
          <Play size={16} aria-hidden="true" />
          <span>{isRunning ? "Running Benchmark..." : "Run Benchmark"}</span>
        </button>
      </div>

      {errorMessage && <ErrorMessage message={errorMessage} />}

      {(isLoadingInitial || isRunning) && (
        <Loading
          message={
            isRunning
              ? "Running naive vs optimized DP benchmark..."
              : "Loading latest benchmark results..."
          }
        />
      )}

      {!isLoadingInitial && !isRunning && !report && (
        <div className="status-box empty-box">
          <Info size={18} aria-hidden="true" />
          <span>
            No benchmark results recorded yet. Click <strong>Run Benchmark</strong> to compare execution time, auxiliary memory, and output parity.
          </span>
        </div>
      )}

      {!isRunning && report && report.results?.length > 0 && (
        <div className="benchmark-results-stack">
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">
                Speedup ({latestRow.dictionarySize.toLocaleString()} terms)
              </span>
              <strong className="kpi-value">{maxSpeedup ? `${maxSpeedup}×` : "—"}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">DP Cell Allocation Reduction</span>
              <strong className="kpi-value">
                {cellReductionPct ? `${cellReductionPct}%` : "—"}
              </strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Algorithm Output Parity</span>
              <strong className="kpi-value">{allMatch ? "100% Match" : "Mismatch"}</strong>
            </div>
          </div>

          <div className="complexity-banner">
            <CheckCircle2 size={18} aria-hidden="true" />
            <div>
              <strong>Complexity Note:</strong> {report.complexityNote}
              {Array.isArray(report.queries) && report.queries.length > 0 && (
                <div className="benchmark-meta">
                  Queries tested: {report.queries.join(", ")} · Threshold k = {report.maxDistance}
                </div>
              )}
            </div>
          </div>

          <div className="charts-grid">
            <div className="panel-card chart-card">
              <h2>Execution Time (ms)</h2>
              <p className="chart-caption">Lower is faster across identical query sets</p>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" minWidth={0} height={280}>
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="sizeLabel" />
                    <YAxis unit=" ms" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="naiveTimeMs" name="Naive DP (ms)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="optimizedTimeMs" name="Optimized DP (ms)" fill="#0f766e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel-card chart-card">
              <h2>DP Cells Allocated (Thousands)</h2>
              <p className="chart-caption">
                Deterministic auxiliary memory: O(mn) vs O(min(m, n))
              </p>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" minWidth={0} height={280}>
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="sizeLabel" />
                    <YAxis unit="k" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="naiveCellsK" name="Naive Cells (k)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="optimizedCellsK" name="Optimized Cells (k)" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="panel-card table-card">
            <h2>Detailed Benchmark Metrics</h2>
            <div className="table-responsive">
              <table className="benchmark-table">
                <thead>
                  <tr>
                    <th>Terms</th>
                    <th>Naive (ms)</th>
                    <th>Optimized (ms)</th>
                    <th>Naive DP Cells</th>
                    <th>Opt DP Cells</th>
                    <th>DP Calls</th>
                    <th>Pruned (|m-n|&gt;k)</th>
                    <th>Parity</th>
                  </tr>
                </thead>
                <tbody>
                  {report.results.map((row) => (
                    <tr key={row.dictionarySize}>
                      <td>{row.dictionarySize.toLocaleString()}</td>
                      <td>{row.naive.executionTimeMs}</td>
                      <td>{row.optimized.executionTimeMs}</td>
                      <td>{row.naive.dpCellsAllocated.toLocaleString()}</td>
                      <td>{row.optimized.dpCellsAllocated.toLocaleString()}</td>
                      <td>{row.optimized.dpComputations.toLocaleString()}</td>
                      <td>{row.optimized.candidatesFiltered.toLocaleString()}</td>
                      <td>
                        <span className={`parity-badge ${row.outputsMatch ? "parity-ok" : "parity-fail"}`}>
                          {row.outputsMatch ? "Exact Match" : "Mismatch"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Benchmark;
