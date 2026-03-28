'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { doc, onSnapshot, updateDoc, addDoc, collection } from 'firebase/firestore';
import { Workspace } from '@/lib/types';
import { ArrowLeft, Save, Download, Loader2, User, Info, MessageSquare } from 'lucide-react';
import TreeWorkspace from '@/components/TreeWorkspace';
import { ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ThemeToggle } from '@/components/ThemeToggle';
import { InfoModal, FeedbackModal, AlertModal } from '@/components/Dialogs';
import { Tooltip } from '@/components/Tooltip';

export default function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [treeData, setTreeData] = useState<{ nodes: any[], edges: any[] }>({ nodes: [], edges: [] });

  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.currentUser) {
      router.push('/');
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'workspaces', id), (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Workspace;
        setWorkspace(data);
        setEditNameValue(data.name);
        try {
          setTreeData(JSON.parse(data.data));
        } catch (e) {
          console.error("Failed to parse tree data", e);
        }
      } else {
        router.push('/');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id, router]);

  const handleSaveName = async () => {
    if (!workspace || !editNameValue.trim() || editNameValue === workspace.name) {
      setIsEditingName(false);
      setEditNameValue(workspace?.name || '');
      return;
    }
    
    try {
      await updateDoc(doc(db, 'workspaces', workspace.id), {
        name: editNameValue.trim()
      });
      setIsEditingName(false);
    } catch (error) {
      console.error("Failed to update name", error);
      setEditNameValue(workspace.name);
      setIsEditingName(false);
    }
  };

  const handleSave = async (nodes: any[], edges: any[]) => {
    if (!workspace) return;
    setSaving(true);
    try {
      const newData = JSON.stringify({ nodes, edges });
      await updateDoc(doc(db, 'workspaces', workspace.id), {
        data: newData
      });
      // Update local state to avoid jumping
      setTreeData({ nodes, edges });
    } catch (error) {
      console.error("Failed to save", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    if (!workspace) return;
    const blob = new Blob([workspace.data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workspace.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFeedbackSubmit = async (feedback: string) => {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'feedback'), {
        userId: auth.currentUser.uid,
        email: auth.currentUser.email,
        feedback,
        createdAt: Date.now(),
        source: `workspace_${id}`
      });
      setAlertMessage("Thank you for your feedback!");
    } catch (error) {
      console.error("Failed to submit feedback", error);
      setAlertMessage("Failed to submit feedback. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-white/50" />
      </div>
    );
  }

  if (!workspace) return null;

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white overflow-hidden transition-colors duration-300">
      <header className="bg-white dark:bg-[#111] border-b border-gray-200 dark:border-white/10 px-4 py-3 flex items-center justify-between z-10 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-4">
          <Tooltip content="Back to Dashboard">
            <button
              onClick={() => router.push('/')}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-white/60 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Tooltip>
          <div>
            {isEditingName ? (
              <input
                type="text"
                value={editNameValue}
                onChange={(e) => setEditNameValue(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                  if (e.key === 'Escape') {
                    setEditNameValue(workspace.name);
                    setIsEditingName(false);
                  }
                }}
                className="text-lg font-semibold tracking-tight bg-transparent border-b border-blue-500 focus:outline-none w-48 dark:text-white"
                autoFocus
              />
            ) : (
              <Tooltip content="Click to edit name">
                <h1 
                  className="text-lg font-semibold tracking-tight cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  onClick={() => setIsEditingName(true)}
                >
                  {workspace.name}
                </h1>
              </Tooltip>
            )}
            <p className="text-xs text-gray-500 dark:text-white/40">Workspace</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {auth.currentUser && (
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-white/70 mr-2">
              {auth.currentUser.photoURL ? (
                <img src={auth.currentUser.photoURL} alt="Profile" className="w-6 h-6 rounded-full" />
              ) : (
                <div className="w-6 h-6 bg-gray-200 dark:bg-white/10 rounded-full flex items-center justify-center">
                  <User className="w-3 h-3" />
                </div>
              )}
              <span>{auth.currentUser.displayName || auth.currentUser.email}</span>
            </div>
          )}
          <ThemeToggle />
          <Tooltip content="Feedback & Bugs">
            <button
              onClick={() => setIsFeedbackModalOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-white/60 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </Tooltip>
          <Tooltip content="Help & Info">
            <button
              onClick={() => setIsInfoModalOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-white/60 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <Info className="w-5 h-5" />
            </button>
          </Tooltip>
          <div className="h-6 w-px bg-gray-200 dark:bg-white/10 mx-1"></div>
          <Tooltip content="Export JSON">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-white/70 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors border border-gray-200 dark:border-white/10 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </Tooltip>
          <div className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-500 dark:text-white/50 bg-gray-100 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/5">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Saved
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <ReactFlowProvider>
          <TreeWorkspace initialNodes={treeData.nodes} initialEdges={treeData.edges} onSave={handleSave} />
        </ReactFlowProvider>
      </main>

      <InfoModal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} />
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmit={handleFeedbackSubmit}
      />
      <AlertModal
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        title="Notice"
        message={alertMessage || ''}
      />
    </div>
  );
}
