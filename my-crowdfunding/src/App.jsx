import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BlockchainProvider } from "./context/BlockchainContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreateProject from "./pages/CreateProject";

function App() {
    return (
        <BlockchainProvider>
            <BrowserRouter>
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/create" element={<CreateProject />} />
                </Routes>
            </BrowserRouter>
        </BlockchainProvider>
    );
}

export default App;