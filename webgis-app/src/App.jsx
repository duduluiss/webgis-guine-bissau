import { HashRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import WebGIS from './pages/WebGIS';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/mapa" element={<WebGIS />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
