import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomNode, { PersonNodeData } from './CustomNode';
import { v4 as uuidv4 } from 'uuid';
import { X, User, Save, Trash2, Network, Plus, ChevronDown, ChevronUp, Download, ZoomIn, ZoomOut, Maximize, Lock, Unlock, Loader2 } from 'lucide-react';
import dagre from 'dagre';
import { Tooltip } from './Tooltip';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const nodeTypes = {
  person: CustomNode,
};

interface TreeWorkspaceProps {
  initialNodes: Node[];
  initialEdges: Edge[];
  onSave: (nodes: Node[], edges: Edge[]) => void;
  onDownload?: () => void;
  isSaving?: boolean;
}

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 100, ranksep: 150 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 300, height: 200 });
  });

  // Only use parent-child edges for the layout to avoid cycles and weird alignments
  const hierarchyEdges = edges.filter(e => !e.style?.strokeDasharray);
  
  hierarchyEdges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (!nodeWithPosition) return node;
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - 150,
        y: nodeWithPosition.y - 100,
      },
    };
  });

  // Post-process spouses to be next to each other
  const spouseEdges = edges.filter(e => e.style?.strokeDasharray);
  spouseEdges.forEach(edge => {
    const sourceNode = layoutedNodes.find(n => n.id === edge.source);
    const targetNode = layoutedNodes.find(n => n.id === edge.target);
    if (sourceNode && targetNode) {
      // If target node has no hierarchy connections, place it next to source
      const hasHierarchy = hierarchyEdges.some(e => e.source === targetNode.id || e.target === targetNode.id);
      if (!hasHierarchy) {
         targetNode.position = {
           x: sourceNode.position.x + 350,
           y: sourceNode.position.y
         };
      }
    }
  });

  return layoutedNodes;
};

export default function TreeWorkspace({ initialNodes, initialEdges, onSave, onDownload, isSaving }: TreeWorkspaceProps) {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showAllDetails, setShowAllDetails] = useState(false);
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const [isLocked, setIsLocked] = useState(false);

  // Sync initial state if it changes (e.g., from DB load)
  useEffect(() => {
    if (initialNodes.length > 0 && nodes.length === 0) {
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNodes, initialEdges]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) => applyNodeChanges(changes, nds));
      if (changes.some(c => c.type !== 'select')) {
        setHasUnsavedChanges(true);
      }
    },
    []
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
      if (changes.some(c => c.type !== 'select')) {
        setHasUnsavedChanges(true);
      }
    },
    []
  );

  const onConnect = useCallback(
    (params: Connection | Edge) => {
      setEdges((eds) => addEdge(params, eds));
      setHasUnsavedChanges(true);
    },
    []
  );

  const handleLayout = useCallback(() => {
    const layoutedNodes = getLayoutedElements(nodes, edges);
    setNodes(layoutedNodes);
    setHasUnsavedChanges(true);
    setTimeout(() => {
      fitView({ duration: 800, padding: 0.2 });
    }, 50);
  }, [nodes, edges, fitView]);

  const handleAddRelative = useCallback((nodeId: string, type: 'parent' | 'child' | 'spouse') => {
    // First, check if adding parent is allowed
    if (type === 'parent') {
      const existingParents = edges.filter(e => e.target === nodeId && e.type === 'smoothstep');
      if (existingParents.length >= 2) {
        alert("A person can only have up to 2 parents.");
        return;
      }
    }

    const parentNode = nodes.find(n => n.id === nodeId);
    if (!parentNode) return;

    const newNodeId = uuidv4();
    const isParent = type === 'parent';
    
    // Determine position
    let newX = parentNode.position.x;
    if (type === 'spouse') newX += 350;
    if (isParent) {
      const existingParents = edges.filter(e => e.target === nodeId && e.type === 'smoothstep');
      newX += existingParents.length > 0 ? 350 : -150;
    }

    const newNode: Node = {
      id: newNodeId,
      type: 'person',
      position: {
        x: newX,
        y: parentNode.position.y + (isParent ? -250 : type === 'child' ? 250 : 0)
      },
      data: {
        name: 'Name here',
        gender: '',
        dob: '',
        isAlive: true,
        dod: '',
        contact: '',
        bio: '',
        isCollapsed: false,
      }
    };

    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(newNodeId);
    
    setEdges((eds) => {
      let newEdges = [...eds];
      if (isParent) {
        newEdges.push({ id: `e-${newNodeId}-${nodeId}`, source: newNodeId, target: nodeId, type: 'smoothstep', sourceHandle: 'bottom', targetHandle: 'top' });
        const otherParentEdges = eds.filter(e => e.target === nodeId && e.type === 'smoothstep');
        otherParentEdges.forEach(e => {
          newEdges.push({
            id: `e-${e.source}-${newNodeId}`,
            source: e.source,
            target: newNodeId,
            type: 'straight',
            animated: true,
            style: { strokeDasharray: '5,5' },
            sourceHandle: 'right',
            targetHandle: 'left'
          });
        });
      } else if (type === 'child') {
        newEdges.push({ id: `e-${nodeId}-${newNodeId}`, source: nodeId, target: newNodeId, type: 'smoothstep', sourceHandle: 'bottom', targetHandle: 'top' });
        const spouseEdges = eds.filter(e => (e.source === nodeId || e.target === nodeId) && e.style?.strokeDasharray);
        spouseEdges.forEach(e => {
          const spouseId = e.source === nodeId ? e.target : e.source;
          newEdges.push({ id: `e-${spouseId}-${newNodeId}`, source: spouseId, target: newNodeId, type: 'smoothstep', sourceHandle: 'bottom', targetHandle: 'top' });
        });
      } else if (type === 'spouse') {
        newEdges.push({ id: `e-${nodeId}-${newNodeId}`, source: nodeId, target: newNodeId, type: 'straight', animated: true, style: { strokeDasharray: '5,5' }, sourceHandle: 'right', targetHandle: 'left' });
      }
      return newEdges;
    });

    setHasUnsavedChanges(true);
  }, [nodes, edges]);

  const handleToggleCollapse = useCallback((nodeId: string) => {
    setNodes((nds) => {
      const nodeIndex = nds.findIndex(n => n.id === nodeId);
      if (nodeIndex === -1) return nds;

      const newNodes = [...nds];
      const node = newNodes[nodeIndex];
      const isCollapsed = !node.data.isCollapsed;
      
      newNodes[nodeIndex] = {
        ...node,
        data: { ...node.data, isCollapsed }
      };

      // Helper to check if a node should be hidden
      const shouldBeHidden = (id: string, currentNodes: Node[], currentEdges: Edge[]): boolean => {
        // Find parents of this node
        const parentEdges = currentEdges.filter(e => e.target === id && !e.style?.strokeDasharray);
        if (parentEdges.length === 0) return false; // Root nodes are never hidden by parents

        // A node is hidden if ALL its hierarchy parents are collapsed or hidden
        return parentEdges.every(edge => {
          const parent = currentNodes.find(n => n.id === edge.source);
          return parent?.data.isCollapsed || parent?.hidden;
        });
      };

      // We need to iteratively update visibility because it cascades
      let changed = true;
      let iterations = 0;
      while (changed && iterations < 10) {
        changed = false;
        iterations++;
        for (let i = 0; i < newNodes.length; i++) {
          if (newNodes[i].id === nodeId) continue; // Don't hide the toggled node itself
          const hidden = shouldBeHidden(newNodes[i].id, newNodes, edges);
          if (newNodes[i].hidden !== hidden) {
            newNodes[i] = { ...newNodes[i], hidden };
            changed = true;
          }
        }
      }

      return newNodes;
    });

    // Also hide/show edges
    setEdges((eds) => {
      return eds.map(e => {
        const sourceNode = nodes.find(n => n.id === e.source);
        const targetNode = nodes.find(n => n.id === e.target);
        const isHidden = sourceNode?.hidden || targetNode?.hidden || (sourceNode?.data.isCollapsed && !e.style?.strokeDasharray);
        return { ...e, hidden: !!isHidden };
      });
    });
    setHasUnsavedChanges(true);
  }, [edges, nodes]);

  const handleCollapseAll = useCallback(() => {
    setNodes((nds) => {
      // Intelligent collapse: collapse all nodes that have children, except root's parents
      // Actually, usually users want to collapse everything below root.
      return nds.map(node => {
        // If node has children (is a source in any hierarchy edge), collapse it
        const hasChildren = edges.some(e => e.source === node.id && !e.style?.strokeDasharray);
        if (hasChildren) {
          return { ...node, data: { ...node.data, isCollapsed: true } };
        }
        return node;
      });
    });

    // Update visibility for all nodes and edges
    setNodes((nds) => {
      return nds.map(node => {
        if (node.id === 'root') return { ...node, hidden: false };
        
        // Check if any parent is collapsed
        const parentEdges = edges.filter(e => e.target === node.id && !e.style?.strokeDasharray);
        const isHidden = parentEdges.some(edge => {
          const parent = nds.find(n => n.id === edge.source);
          return parent?.data.isCollapsed || parent?.hidden;
        });
        
        return { ...node, hidden: isHidden };
      });
    });

    setEdges((eds) => {
      return eds.map(e => {
        const sourceNode = nodes.find(n => n.id === e.source);
        const targetNode = nodes.find(n => n.id === e.target);
        const isHidden = sourceNode?.hidden || targetNode?.hidden || (sourceNode?.data.isCollapsed && !e.style?.strokeDasharray);
        return { ...e, hidden: !!isHidden };
      });
    });

    setHasUnsavedChanges(true);
  }, [nodes, edges]);

  // Inject callbacks into nodes
  const nodesWithCallbacks = useMemo(() => {
    return nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        showAllDetails,
        onAddRelative: handleAddRelative,
        onEdit: setSelectedNodeId,
        onToggleCollapse: handleToggleCollapse,
      }
    }));
  }, [nodes, handleAddRelative, handleToggleCollapse, showAllDetails]);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const handleUpdateNode = (id: string, data: Partial<PersonNodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      })
    );
    setHasUnsavedChanges(true);
  };

  const handleDeleteNode = (id: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
    setSelectedNodeId(null);
    setHasUnsavedChanges(true);
  };

  const handleSave = useCallback(() => {
    onSave(nodes, edges);
    setHasUnsavedChanges(false);
  }, [nodes, edges, onSave]);

  const handleAddRoot = () => {
    const rootId = 'root';
    const rootNode: Node = {
      id: rootId,
      type: 'person',
      position: { x: 0, y: 0 },
      data: {
        name: 'John Doe (Root)',
        aka: 'The Patriarch',
        gender: 'male',
        dob: '1950-01-01',
        isAlive: true,
        dod: '',
        contact: 'root@example.com',
        bio: 'The starting point of our family journey. Edit this member to begin your own tree.',
        isCollapsed: false,
      }
    };
    setNodes([rootNode]);
    setEdges([]);
    setHasUnsavedChanges(true);
    setSelectedNodeId(rootId);
  };

  // Auto-save mechanism
  useEffect(() => {
    if (hasUnsavedChanges && nodes.length > 0) {
      const autoSaveInterval = setTimeout(() => {
        handleSave();
      }, 5000); // Auto-save 5 seconds after the last change

      return () => clearTimeout(autoSaveInterval);
    }
  }, [hasUnsavedChanges, nodes, edges, handleSave]);

  return (
    <div className="w-full h-full flex relative bg-gray-50 dark:bg-[#0a0a0a]">
      <div className="flex-1 h-full relative">
        <ReactFlow
          nodes={nodesWithCallbacks}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-gray-50 dark:bg-[#0a0a0a]"
          minZoom={0.1}
          maxZoom={2}
        >
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
              <div className="bg-white dark:bg-[#111] p-8 rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 text-center max-w-sm">
                <div className="w-16 h-16 bg-gray-100 dark:bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-gray-200 dark:border-white/5">
                  <User className="w-8 h-8 text-gray-400 dark:text-white/50" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Empty Workspace</h3>
                <p className="text-gray-500 dark:text-white/60 mb-8 text-sm">
                  Your family tree is currently empty. Add a root person to get started.
                </p>
                <button
                  onClick={handleAddRoot}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-black px-6 py-3 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors shadow-lg font-medium cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  Add Root Person
                </button>
              </div>
            </div>
          )}
          <Background color="#888" gap={16} size={1} className="opacity-20 dark:opacity-40" />
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-4 w-full px-4 pointer-events-none">
            <div className="flex flex-wrap items-center justify-center gap-2 bg-white/90 dark:bg-[#111]/90 backdrop-blur-xl p-2.5 rounded-3xl border border-gray-200 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.15)] pointer-events-auto">
              
              {/* View Controls */}
              <div className="flex items-center gap-1 pr-2 border-r border-gray-200 dark:border-white/10">
                <Tooltip content="Zoom In">
                  <button
                    onClick={() => zoomIn()}
                    className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip content="Zoom Out">
                  <button
                    onClick={() => zoomOut()}
                    className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip content="Fit View">
                  <button
                    onClick={() => fitView({ duration: 800 })}
                    className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <Maximize className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip content={isLocked ? "Unlock Movement" : "Lock Movement"}>
                  <button
                    onClick={() => setIsLocked(!isLocked)}
                    className={clsx(
                      "p-2 rounded-xl transition-colors cursor-pointer",
                      isLocked ? "text-amber-500 bg-amber-50 dark:bg-amber-500/10" : "text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10"
                    )}
                  >
                    {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                </Tooltip>
              </div>

              {/* Tree Actions */}
              <div className="flex items-center gap-1 px-1">
                <Tooltip content={showAllDetails ? 'Hide details for all members' : 'Show details for all members'}>
                  <button
                    onClick={() => setShowAllDetails(!showAllDetails)}
                    className={clsx(
                      "p-2 rounded-xl transition-colors cursor-pointer",
                      showAllDetails ? "text-blue-600 bg-blue-50 dark:bg-blue-500/10" : "text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10"
                    )}
                  >
                    {showAllDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </Tooltip>

                <Tooltip content="Collapse all branches">
                  <button
                    onClick={handleCollapseAll}
                    className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <ChevronUp className="w-4 h-4 stroke-[3px]" />
                  </button>
                </Tooltip>

                <Tooltip content="Automatically organize tree layout">
                  <button
                    onClick={handleLayout}
                    className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <Network className="w-4 h-4" />
                  </button>
                </Tooltip>

                {onDownload && (
                  <Tooltip content="Export tree data (JSON)">
                    <button
                      onClick={onDownload}
                      className="p-2 text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </Tooltip>
                )}
              </div>

              <div className="w-px h-6 bg-gray-200 dark:bg-white/10 mx-1"></div>

              {/* Save Button */}
              <Tooltip content="Save all changes">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-2xl transition-all shadow-lg font-bold text-xs cursor-pointer",
                    hasUnsavedChanges 
                      ? "bg-gray-900 dark:bg-white text-white dark:text-black hover:scale-105 active:scale-95" 
                      : "bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/20 cursor-default"
                  )}
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {isSaving ? 'Saving' : hasUnsavedChanges ? 'Save Changes' : 'Saved'}
                </button>
              </Tooltip>

              {hasUnsavedChanges && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-xl animate-bounce uppercase tracking-widest">
                  Unsaved Changes
                </div>
              )}
            </div>
          </div>
        </ReactFlow>
      </div>

      {/* Sidebar for editing node details */}
      {selectedNode && (
        <div className="w-80 h-full bg-white dark:bg-[#111] border-l border-gray-200 dark:border-white/10 flex flex-col shadow-2xl z-20 transition-all duration-300">
          <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-gray-50 dark:bg-[#1a1a1a]">
            <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Edit Details</h2>
            <button
              onClick={() => setSelectedNodeId(null)}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-white/50 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center overflow-hidden">
                {selectedNode.data.photoUrl ? (
                  <img src={selectedNode.data.photoUrl as string} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400 dark:text-white/20" />
                )}
              </div>
              <input
                type="text"
                placeholder="Photo URL"
                value={selectedNode.data.photoUrl as string || ''}
                onChange={(e) => handleUpdateNode(selectedNode.id, { photoUrl: e.target.value })}
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Name</label>
                <input
                  type="text"
                  value={selectedNode.data.name as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { name: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">AKA (Also Known As)</label>
                <input
                  type="text"
                  value={selectedNode.data.aka as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { aka: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedNode.data.gender as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { gender: e.target.value as any })}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                >
                  <option value="" disabled>Select Gender (Required)</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isAlive"
                  checked={selectedNode.data.isAlive !== false}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { isAlive: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label htmlFor="isAlive" className="text-sm font-medium text-gray-900 dark:text-white">
                  Is Alive
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Date of Birth</label>
                <input
                  type="date"
                  value={selectedNode.data.dob as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { dob: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                />
              </div>

              {selectedNode.data.isAlive === false && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Date of Death</label>
                  <input
                    type="date"
                    value={selectedNode.data.dod as string || ''}
                    onChange={(e) => handleUpdateNode(selectedNode.id, { dod: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Contact Info</label>
                <input
                  type="text"
                  value={selectedNode.data.contact as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { contact: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Bio</label>
                <textarea
                  value={selectedNode.data.bio as string || ''}
                  onChange={(e) => handleUpdateNode(selectedNode.id, { bio: e.target.value })}
                  rows={4}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20 resize-none"
                />
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#1a1a1a]">
            <button
              onClick={() => handleDeleteNode(selectedNode.id)}
              className="w-full flex items-center justify-center gap-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 py-2.5 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors font-medium text-sm border border-red-200 dark:border-red-500/20 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete Member
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
