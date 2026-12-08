import { useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GitBranch, Plus, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useActiveAnalysisLoader } from '../hooks/useActiveAnalysisLoader';
import { useProjects } from '../context/ProjectContext';
import api from '../services/api';

function layoutGraphNodes(rawNodes, rawEdges) {
  const inDegree = {};
  rawNodes.forEach((n) => {
    inDegree[n.id] = 0;
  });
  rawEdges.forEach((e) => {
    if (inDegree[e.target] !== undefined) inDegree[e.target] += 1;
  });

  // Simple topological column placement
  const levels = {};
  const queue = rawNodes.filter((n) => (inDegree[n.id] || 0) === 0).map((n) => n.id);
  queue.forEach((id) => {
    levels[id] = 0;
  });

  let guard = 0;
  while (queue.length > 0 && guard < 200) {
    guard += 1;
    const curr = queue.shift();
    rawEdges
      .filter((e) => e.source === curr)
      .forEach((e) => {
        const nextLevel = (levels[curr] || 0) + 1;
        if (levels[e.target] === undefined || nextLevel > levels[e.target]) {
          levels[e.target] = nextLevel;
        }
        queue.push(e.target);
      });
  }

  const columnRows = {};
  return rawNodes.map((n) => {
    const col = levels[n.id] ?? 0;
    const row = columnRows[col] || 0;
    columnRows[col] = row + 1;

    const statusColors = {
      confirmed: 'border-emerald-500/60 bg-[#0d1f1c]',
      unclear: 'border-[#F3C36D]/60 bg-[#211b10]',
      missing: 'border-rose-500/60 bg-[#241019]',
    };

    return {
      id: n.id,
      position: { x: col * 310 + 30, y: row * 125 + 30 },
      data: {
        label: (
          <div className="text-left">
            <div className="text-[10px] uppercase tracking-wider text-[#20B9E8] font-semibold">
              {n.category}
            </div>
            <div className="text-xs font-semibold text-white mt-0.5 leading-snug">{n.label}</div>
            <div className="text-[10px] text-[#A9ADC3] mt-1 capitalize">{n.status}</div>
          </div>
        ),
        raw: n,
      },
      style: {
        width: 245,
        borderRadius: 14,
        padding: 12,
        color: '#ffffff',
        background:
          n.status === 'confirmed'
            ? '#0E1F1C'
            : n.status === 'unclear'
            ? '#211B11'
            : '#231119',
        border:
          n.status === 'confirmed'
            ? '1px solid rgba(16, 185, 129, 0.55)'
            : n.status === 'unclear'
            ? '1px solid rgba(243, 195, 109, 0.6)'
            : '1px solid rgba(244, 63, 94, 0.6)',
        boxShadow: '0 8px 24px -8px rgba(0, 0, 0, 0.6)',
      },
      className: statusColors[n.status] || '',
    };
  });
}

export default function DependencyMappingPage() {
  const { loading, error, project, analysis } = useActiveAnalysisLoader('analysis');
  const { setActiveAnalysis } = useProjects();

  const graph = analysis?.dependencyGraph || { nodes: [], edges: [], unresolvedIds: [] };
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);

  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!analysis) return;
    const rawNodes = graph.nodes || [];
    const rawEdges = graph.edges || [];
    setNodes(layoutGraphNodes(rawNodes, rawEdges));
    setEdges(
      rawEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.unresolved ? 'Unresolved' : 'Linked',
        animated: Boolean(e.unresolved),
        style: {
          stroke: e.unresolved ? '#F3C36D' : '#20B9E8',
          strokeWidth: 2,
        },
        labelStyle: { fill: '#A9ADC3', fontSize: 10 },
        labelBgStyle: { fill: '#080912' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: e.unresolved ? '#F3C36D' : '#20B9E8',
        },
        data: e,
      }))
    );
    if (rawNodes.length >= 2) {
      setSourceId((prev) => prev || rawNodes[0].id);
      setTargetId((prev) => prev || rawNodes[1].id);
    }
  }, [analysis]);

  const inspectorDetails = useMemo(() => {
    if (!selectedNode) return null;
    const upstream = (graph.edges || []).filter((e) => e.target === selectedNode.id);
    const downstream = (graph.edges || []).filter((e) => e.source === selectedNode.id);
    return { upstream, downstream };
  }, [selectedNode, graph.edges]);

  const handleAddEdge = async (e) => {
    e.preventDefault();
    if (!sourceId || !targetId || sourceId === targetId || !reason.trim()) return;
    setSaving(true);
    try {
      const srcNode = (graph.nodes || []).find((n) => n.id === sourceId);
      const newEdge = {
        id: `edge_custom_${Date.now()}`,
        source: sourceId,
        target: targetId,
        reason: reason.trim(),
        ruleSource: 'user_defined',
        unresolved: srcNode ? srcNode.status !== 'confirmed' : false,
      };
      const updatedGraph = {
        ...graph,
        edges: [...(graph.edges || []), newEdge],
      };
      const { data } = await api.put(`/analysis/${analysis._id}`, {
        dependencyGraph: updatedGraph,
        decisionNote: {
          requirementId: sourceId,
          requirementTitle: 'Dependency Edge Added',
          newValue: `${sourceId} -> ${targetId}`,
          decisionStatus: 'modified',
          notes: reason.trim(),
        },
      });
      setActiveAnalysis(data.analysis);
      setReason('');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Dependency Mapping">
        <LoadingState label="Building interactive dependency graph..." />
      </DashboardLayout>
    );
  }

  if (error || !analysis) {
    return (
      <DashboardLayout title="Dependency Mapping">
        <EmptyState
          icon={GitBranch}
          title={error || 'No Dependency Graph Available'}
          description="Analyse a project request first to explore requirement dependencies."
          actionLabel="Start New Analysis"
          actionTo="/new-analysis"
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Requirement Dependency Mapping"
      subtitle={`${project?.title || 'Project'} — Click any node to inspect upstream prerequisites and downstream impacts`}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glass-panel rounded-2xl overflow-hidden border border-[#9275FF]/25">
          <div className="h-[540px] w-full bg-[#080912]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={(_, node) => setSelectedNode(node.data.raw)}
              fitView
            >
              <Background color="#1e2444" gap={24} />
              <Controls />
              <MiniMap nodeColor="#7652EF" maskColor="rgba(8, 9, 18, 0.8)" />
            </ReactFlow>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold">Node Inspector</h3>
            {!selectedNode ? (
              <p className="text-xs text-[#A9ADC3]">
                Select any node in the React Flow canvas to inspect upstream dependencies, downstream impacts, and why
                each connection exists.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{selectedNode.label}</span>
                  <StatusBadge status={selectedNode.status} />
                </div>
                <p className="text-xs text-[#A9ADC3]">{selectedNode.description}</p>
                <div className="text-xs space-y-2 pt-2 border-t border-white/10">
                  <div>
                    <span className="text-[#20B9E8] font-semibold">
                      Upstream Prerequisites ({inspectorDetails.upstream.length}):
                    </span>
                    {inspectorDetails.upstream.map((u) => (
                      <div key={u.id} className="text-[#A9ADC3] mt-1">
                        &bull; {u.reason}
                      </div>
                    ))}
                  </div>
                  <div>
                    <span className="text-[#F3C36D] font-semibold">
                      Downstream Impacts ({inspectorDetails.downstream.length}):
                    </span>
                    {inspectorDetails.downstream.map((d) => (
                      <div key={d.id} className="text-[#A9ADC3] mt-1">
                        &bull; {d.reason}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Add Custom Dependency */}
          <form onSubmit={handleAddEdge} className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#20B9E8]" />
              Add Custom Dependency
            </h3>
            <div>
              <label className="block text-[11px] text-[#A9ADC3] mb-1">Upstream Requirement</label>
              <select
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080912] border border-white/15 text-xs text-white"
              >
                {(graph.nodes || []).map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#A9ADC3] mb-1">Dependent Activity</label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080912] border border-white/15 text-xs text-white"
              >
                {(graph.nodes || []).map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#A9ADC3] mb-1">Why does this dependency exist?</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Tax rules depend on confirmed shipping regions"
                className="w-full px-3 py-2 rounded-xl bg-[#080912] border border-white/15 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7652EF] to-[#20B9E8] text-xs font-semibold"
            >
              {saving ? 'Saving...' : 'Add Dependency Link'}
            </button>
          </form>

          {(graph.unresolvedIds || []).length > 0 && (
            <div className="rounded-2xl bg-[#F3C36D]/10 border border-[#F3C36D]/30 p-4 text-xs text-[#F3C36D] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {graph.unresolvedIds.length} node(s) have unresolved upstream dependencies highlighted with animated
                amber connectors.
              </span>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
