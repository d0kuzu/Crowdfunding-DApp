import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { BlockchainProvider } from "./context/BlockchainContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreateProject from "./pages/CreateProject";
import MyProjects from "./pages/MyProjects";
import MyInvestments from "./pages/MyInvestments";
import ConnectWalletBlocker from "./components/ConnectWalletBlocker";

function App() {
    return (
        <BlockchainProvider>
            <Toaster position="top-center" />
            <ConnectWalletBlocker>
                <BrowserRouter>
                    <Navbar />
                    <div className="main-content" style={{ paddingBottom: '50px' }}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/create" element={<CreateProject />} />
                            <Route path="/my-projects" element={<MyProjects />} />
                            <Route path="/investments" element={<MyInvestments />} />
                        </Routes>
                    </div>
                </BrowserRouter>
            </ConnectWalletBlocker>
        </BlockchainProvider>
    );
}

export default App;