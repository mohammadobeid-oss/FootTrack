import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSessions, getSessionStats } from '../database/db';

// One small context keeps the SQLite records in memory while the app is running.
// My Records and Dashboard read from it, and Manage Records calls refresh()
// after every add, edit or delete so all tabs show the new data immediately.
const RecordsContext = createContext(null);

export function RecordsProvider({ children }) {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({ totalSessions: 0, totalMinutes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [rows, newStats] = await Promise.all([
        getSessions(),
        getSessionStats(),
      ]);
      setRecords(rows);
      setStats(newStats);
      setError('');
    } catch (loadError) {
      console.log('Could not load SQLite records:', loadError);
      setError('Could not load your training records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <RecordsContext.Provider
      value={{ records, stats, loading, error, refresh }}
    >
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords() {
  const context = useContext(RecordsContext);

  if (!context) {
    throw new Error('useRecords must be used inside RecordsProvider');
  }

  return context;
}
