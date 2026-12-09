import { HashRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import WebGIS from './pages/WebGIS';
import ArLinguistica from './pages/ArLinguistica';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/mapa" element={<WebGIS />} />
        <Route path="/ar/linguistica" element={<ArLinguistica />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
