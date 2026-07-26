import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { ActivityLog } from '../../types';
import { History, Shield, Search } from 'lucide-react';

export const ActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api.getActivityLogs().then(data => setLogs(data)).catch(() => {});
  }, []);

  const filteredLogs = logs.filter(l =>
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-black text-white">Security & Audit Activity Logs</h1>
        <p className="text-xs text-gray-400">Timestamped record of all authentication events, ledger mutations, and security changes</p>
      </div>

      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-gray-400 font-mono">Activity Events ({filteredLogs.length})</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search logs..."
            className="px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
          />
        </div>

        <div className="space-y-2">
          {filteredLogs.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-6">No activity logs recorded.</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block">{log.action}</span>
                    <span className="text-[11px] text-gray-400 font-sans">{log.details}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block">{new Date(log.timestamp).toLocaleString()}</span>
                  <span className="text-[10px] text-gray-500">IP: {log.ipAddress}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
