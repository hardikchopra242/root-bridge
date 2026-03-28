'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { LogOut, Plus, Upload, FolderOpen, Trash2, Download, User, Edit2, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Workspace } from '@/lib/types';
import { format } from 'date-fns';
import { PromptModal, ConfirmModal, AlertModal, FeedbackModal } from '@/components/Dialogs';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Tooltip } from '@/components/Tooltip';

export default function Dashboard() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editWorkspace, setEditWorkspace] = useState<Workspace | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'workspaces'),
      where('ownerId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Workspace[];
      
      data.sort((a, b) => b.createdAt - a.createdAt);
      setWorkspaces(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleCreateNew = async (name: string, description?: string) => {
    if (!auth.currentUser || !name.trim()) return;

    const initialData = {
      nodes: [
        {
          id: 'root',
          type: 'person',
          position: { x: 0, y: 0 },
          data: { name: 'Me', gender: 'other', dob: '', isAlive: true, dod: '', contact: '', bio: '' }
        }
      ],
      edges: []
    };

    try {
      const docRef = await addDoc(collection(db, 'workspaces'), {
        name: name.trim(),
        description: description?.trim() || '',
        createdAt: Date.now(),
        ownerId: auth.currentUser.uid,
        data: JSON.stringify(initialData)
      });
      setIsCreateModalOpen(false);
      router.push(`/workspace/${docRef.id}`);
    } catch (error) {
      console.error("Failed to create workspace", error);
      setIsCreateModalOpen(false);
      setAlertMessage("Failed to create family tree.");
    }
  };

  const handleUploadJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!auth.currentUser || !e.target.files?.[0]) return;
    
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonString = event.target?.result as string;
        // Basic validation
        JSON.parse(jsonString);
        
        const name = file.name.replace('.json', '');
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        const docRef = await addDoc(collection(db, 'workspaces'), {
          name,
          createdAt: Date.now(),
          ownerId: currentUser.uid,
          data: jsonString
        });
        router.push(`/workspace/${docRef.id}`);
      } catch (error) {
        setAlertMessage("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'workspaces', deleteId));
      setDeleteId(null);
    } catch (error) {
      console.error("Failed to delete", error);
      setDeleteId(null);
      setAlertMessage("Failed to delete family tree.");
    }
  };

  const handleEditName = async (newName: string, newDescription?: string) => {
    if (!editWorkspace || !newName.trim()) return;
    try {
      await updateDoc(doc(db, 'workspaces', editWorkspace.id), {
        name: newName.trim(),
        description: newDescription?.trim() || ''
      });
      setEditWorkspace(null);
    } catch (error) {
      console.error("Failed to update name", error);
      setEditWorkspace(null);
      setAlertMessage("Failed to update family tree details.");
    }
  };

  const handleDownload = (e: React.MouseEvent, workspace: Workspace) => {
    e.stopPropagation();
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
        source: 'dashboard'
      });
      setAlertMessage("Thank you for your feedback!");
    } catch (error) {
      console.error("Failed to submit feedback", error);
      setAlertMessage("Failed to submit feedback. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white selection:bg-black/10 dark:selection:bg-white/30 transition-colors duration-300">
      <header className="bg-white dark:bg-[#111] border-b border-gray-200 dark:border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md bg-opacity-80 dark:bg-opacity-80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 dark:bg-white/10 rounded-xl flex items-center justify-center border border-gray-200 dark:border-white/20">
            <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">RootBridge</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {auth.currentUser && (
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-white/70">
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
          <div className="h-6 w-px bg-gray-200 dark:bg-white/10 hidden sm:block"></div>
          <Tooltip content="Feedback & Bugs">
            <button
              onClick={() => setIsFeedbackModalOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-900 dark:text-white/60 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </Tooltip>
          <ThemeToggle />
          <Tooltip content="Sign Out">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:text-white/60 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 px-3 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Sign Out</span>
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight mb-2">Your Trees</h2>
            <p className="text-gray-500 dark:text-white/50 text-sm">Map your family history and stay connected.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-gray-900 dark:text-white px-4 py-2.5 rounded-xl transition-colors cursor-pointer border border-gray-200 dark:border-white/10 text-sm font-medium shadow-sm dark:shadow-none">
              <Upload className="w-4 h-4" />
              Upload JSON
              <input type="file" accept=".json" className="hidden" onChange={handleUploadJSON} />
            </label>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-xl hover:bg-gray-800 dark:hover:bg-white/90 transition-colors shadow-sm text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Tree
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-white/5 rounded-2xl animate-pulse border border-gray-100 dark:border-white/5" />
            ))}
          </div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-white/5 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-none backdrop-blur-sm">
            <div className="w-16 h-16 bg-gray-50 dark:bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-gray-100 dark:border-white/10">
              <FolderOpen className="w-8 h-8 text-gray-400 dark:text-white/60" />
            </div>
            <h3 className="text-xl font-medium mb-2">No family trees yet</h3>
            <p className="text-gray-500 dark:text-white/50 mb-8 max-w-md mx-auto text-sm">
              Start documenting your family history by creating your first interactive tree workspace.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-black px-6 py-3 rounded-xl hover:bg-gray-800 dark:hover:bg-white/90 transition-colors shadow-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Your First Tree
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map(workspace => (
              <div
                key={workspace.id}
                onClick={() => router.push(`/workspace/${workspace.id}`)}
                className="group bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden hover:border-gray-300 dark:hover:border-white/30 transition-all cursor-pointer hover:-translate-y-1 relative shadow-sm hover:shadow-md dark:shadow-none flex flex-col h-full"
              >
                <div className="p-6 flex flex-col flex-1">
                  <div className="w-10 h-10 bg-gray-50 dark:bg-white/10 rounded-lg flex items-center justify-center mb-4 border border-gray-100 dark:border-white/5">
                    <svg className="w-5 h-5 text-gray-600 dark:text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium mb-1 truncate">{workspace.name}</h3>
                  {workspace.description && (
                    <p className="text-sm text-gray-600 dark:text-white/60 mb-2 line-clamp-2" title={workspace.description}>
                      {workspace.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-white/40 mb-6">
                    Created {format(workspace.createdAt, 'MMM d, yyyy')}
                  </p>
                  <div className="flex items-center justify-end gap-2 mt-auto pt-4">
                    <Tooltip content="Edit Name">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditWorkspace(workspace); }}
                        className="p-2 text-gray-400 hover:text-gray-900 dark:text-white/40 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Download JSON">
                      <button
                        onClick={(e) => handleDownload(e, workspace)}
                        className="p-2 text-gray-400 hover:text-gray-900 dark:text-white/40 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Delete">
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteId(workspace.id); }}
                        className="p-2 text-gray-400 hover:text-red-500 dark:text-white/40 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PromptModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateNew}
        title="Create New Family Tree"
        placeholder="Enter a name for your new family tree"
        showDescription={true}
      />

      <PromptModal
        isOpen={!!editWorkspace}
        onClose={() => setEditWorkspace(null)}
        onSubmit={handleEditName}
        title="Edit Family Tree Details"
        placeholder="Enter a new name"
        initialValue={editWorkspace?.name || ''}
        initialDescription={editWorkspace?.description || ''}
        showDescription={true}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Family Tree"
        message="Are you sure you want to delete this family tree? This cannot be undone."
        confirmText="Delete"
      />

      <AlertModal
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        title="Notice"
        message={alertMessage || ''}
      />

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmit={handleFeedbackSubmit}
      />
    </div>
  );
}
