import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Loading from "./components/Loading.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import Home from "./pages/Home.jsx";

const SearchResults = lazy(() => import("./pages/SearchResults.jsx"));
const Dictionary = lazy(() => import("./pages/Dictionary.jsx"));
const History = lazy(() => import("./pages/History.jsx"));
const Benchmark = lazy(() => import("./pages/Benchmark.jsx"));

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="page-container">
                <Loading message="Loading page..." />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/dictionary" element={<Dictionary />} />
              <Route path="/history" element={<History />} />
              <Route path="/benchmark" element={<Benchmark />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default App;
