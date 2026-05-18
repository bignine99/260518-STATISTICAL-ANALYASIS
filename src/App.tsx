import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDataStore } from './stores/useDataStore';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Overview } from './pages/Overview';
import { EDA } from './pages/EDA';

function App() {
  const { loadData } = useDataStore();

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/eda" element={<EDA />} />
        {/* You can add more routes here as we implement Task 2.3 and Phase 3 */}
      </Routes>
    </DashboardLayout>
  );
}

export default App;
