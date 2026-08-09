import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import SenderSelect from "./pages/SenderSelect";
import SenderTransmit from "./pages/SenderTransmit";
import ReceiverScan from "./pages/ReceiverScan";
import ReceiverSuccess from "./pages/ReceiverSuccess";
import HowItWorks from "./pages/HowItWorks";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/send" element={<SenderSelect />} />
        <Route path="/send/transmit" element={<SenderTransmit />} />
        <Route path="/receive" element={<ReceiverScan />} />
        <Route path="/receive/success" element={<ReceiverSuccess />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
      </Routes>
    </BrowserRouter>
  );
}
