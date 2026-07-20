import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';

import { Today } from './pages/Today';
import { Calendar } from './pages/Calendar';
import { Progress } from './pages/Progress';
import { Compare } from './pages/Compare';
import { Horses } from './pages/Horses';
import { Guide } from './pages/Guide';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell>
                <Today />
              </AppShell>
            }
          />
          <Route
            path="/calendar"
            element={
              <AppShell>
                <Calendar />
              </AppShell>
            }
          />
          <Route
            path="/progress"
            element={
              <AppShell>
                <Progress />
              </AppShell>
            }
          />
          <Route
            path="/compare"
            element={
              <AppShell>
                <Compare />
              </AppShell>
            }
          />
          <Route
            path="/horses"
            element={
              <AppShell>
                <Horses />
              </AppShell>
            }
          />
          <Route
            path="/guide"
            element={
              <AppShell>
                <Guide />
              </AppShell>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
