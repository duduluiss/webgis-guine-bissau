import { HashRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import WebGIS from './pages/WebGIS';
import ArLinguistica from './pages/ArLinguistica';
import DadosAbertos from './pages/DadosAbertos';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/mapa" element={<WebGIS />} />
        <Route path="/mapa/:tema" element={<WebGIS />} />
        <Route path="/dados" element={<DadosAbertos />} />
        <Route path="/ar/linguistica" element={<ArLinguistica />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
