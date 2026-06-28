import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider, useAppState } from '@/store/AppContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoadingScreen } from '@/components/shared/LoadingScreen'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { Toaster } from 'sonner'

import { HomePage } from '@/pages/HomePage'
import { AddBookPage } from '@/pages/AddBookPage'
import { BookDetailPage } from '@/pages/BookDetailPage'
import { SearchPage } from '@/pages/SearchPage'
import { ReadingPage } from '@/pages/ReadingPage'
import { WishlistPage } from '@/pages/WishlistPage'
import { FinishedPage } from '@/pages/FinishedPage'
import { AllBooksPage } from '@/pages/AllBooksPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { ImportDataPage } from '@/pages/ImportDataPage'
import { DebugPage } from '@/pages/DebugPage'

function AppRoutes() {
  const { isDbReady } = useAppState()

  return (
    <AppLayout>
      {isDbReady ? (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/add" element={<AddBookPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/reading" element={<ReadingPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/finished" element={<FinishedPage />} />
          <Route path="/all" element={<AllBooksPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/import" element={<ImportDataPage />} />
          <Route path="/debug" element={<DebugPage />} />
        </Routes>
      ) : (
        <LoadingScreen />
      )}
    </AppLayout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <GlobalSearch />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1D1D1F',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontFamily: 'var(--font-sans)',
            },
          }}
        />
      </BrowserRouter>
    </AppProvider>
  )
}
