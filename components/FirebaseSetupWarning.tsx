'use client';

import firebaseConfig from '../firebase-applet-config.json';
import { AlertCircle } from 'lucide-react';

export default function FirebaseSetupWarning() {
  const isPlaceholder = firebaseConfig.projectId === 'TODO_PROJECT_ID';

  if (!isPlaceholder) return null;

  return (
    <div className="fixed bottom-4 right-4 max-w-sm bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-4 shadow-lg z-50 animate-in slide-in-from-bottom-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-red-900 dark:text-red-300 mb-1">Firebase Configuration Required</h3>
          <p className="text-xs text-red-700 dark:text-red-400 mb-2">
            The automated Firebase setup failed. To use this app, please manually configure Firebase by editing the <code className="bg-red-100 dark:bg-red-500/20 px-1 py-0.5 rounded">firebase-applet-config.json</code> file with your project credentials.
          </p>
          <a 
            href="https://firebase.google.com/docs/web/setup" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-medium text-red-800 dark:text-red-300 hover:text-red-900 dark:hover:text-red-200 underline"
          >
            Learn how to set up Firebase
          </a>
        </div>
      </div>
    </div>
  );
}
