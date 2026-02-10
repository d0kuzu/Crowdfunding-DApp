import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BlockchainProvider } from "./context/BlockchainContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreateProject from "./pages/CreateProject";
import MyProjects from "./pages/MyProjects";
import MyInvestments from "./pages/MyInvestments";

function App() {
    return (
        <BlockchainProvider>
            <BrowserRouter>
                <Navbar />
                <div style={{ minHeight: 'calc(100vh - 60px)', background: '#fafafa', paddingBottom: '50px' }}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/create" element={<CreateProject />} />
                        <Route path="/my-projects" element={<MyProjects />} />
                        <Route path="/investments" element={<MyInvestments />} />
                    </Routes>
                </div>
            </BrowserRouter>
        </BlockchainProvider>
    );
}

export default App;