'use client';

import React, { useState } from 'react';
import { setupTokensAction, getDemoDataServerAction, refreshAccessTokenAction } from '@/actions/auth';
import { clientApi } from '@/lib/axios-client';
import { api } from '@/lib/api';

export default function DemoPage() {
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);

  const handleSetupTokens = async () => {
    addLog("Setting up tokens...");
    const res = await setupTokensAction();
    if (res.success) addLog("Tokens set successfully!");
    else addLog("Failed to set tokens.");
  };

  const handleGetDemoClient = async () => {
    addLog("Fetching Demo (Client)...");
    try {
      const res = await clientApi.get('/demo');
      addLog(`Success: ${JSON.stringify(res.data)}`);
    } catch (error: any) {
      addLog(`Error: ${error.response?.status} - ${JSON.stringify(error.response?.data)}`);
    }
  };

  const handleGetDemoServer = async () => {
    addLog("Fetching Demo (Server Action)...");
    const res = await getDemoDataServerAction();
    if (res.success) {
      addLog(`Success: ${JSON.stringify(res.data)}`);
    } else {
      addLog("Error: Server Action refused.");
    }
  };
  
  const handleForceRefresh = async () => {
      addLog("Forcing Refresh...");
      const success = await refreshAccessTokenAction();
      addLog(success ? "Refreshed!" : "Refresh Failed");
  }

  return (
    <div className="p-10 space-y-4">
      <h1 className="text-2xl font-bold">Token Refresh Demo</h1>
      
      <div className="flex gap-4">
        <button onClick={handleSetupTokens} className="px-4 py-2 bg-blue-500 text-white rounded">
          1. Setup Tokens
        </button>
        <button onClick={handleGetDemoClient} className="px-4 py-2 bg-green-500 text-white rounded">
          2. Get Demo (Client)
        </button>
        <button onClick={handleGetDemoServer} className="px-4 py-2 bg-purple-500 text-white rounded">
          3. Get Demo (Server)
        </button>
         <button onClick={handleForceRefresh} className="px-4 py-2 bg-gray-500 text-white rounded">
          Manual Refresh
        </button>
      </div>

      <div className="mt-8 border p-4 bg-black h-64 overflow-auto">
        <h3 className="font-bold mb-2">Logs:</h3>
        {logs.map((log, i) => (
          <div key={i} className="font-mono text-sm">{log}</div>
        ))}
      </div>
    </div>
  );
}