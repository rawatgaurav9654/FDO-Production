import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PendingApprovalGate from "@/components/PendingApprovalGate";
import Index from "./pages/Index";
import Marketplace from "./pages/Marketplace";
import BeatDetail from "./pages/BeatDetail";
import ProducerProfile from "./pages/ProducerProfile";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Feed from "./pages/Feed";
import Events from "./pages/Events";
import { Terms, Privacy, LicensingGuide, DMCA } from "./pages/Legal";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import Signup from "./pages/Signup";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import ProducerDashboard from "./pages/Dashboard";
import UploadBeat from "./pages/UploadBeat";
import MyBeats from "./pages/MyBeats";
import ArtistDashboard from "./pages/ArtistDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Messages from "./pages/Messages";
import DMCAForm from "./pages/DMCAForm";
import DisputeCenter from "./pages/DisputeCenter";
import ContractPreview from "./pages/ContractPreview";
import LiveStream from "./pages/LiveStream";
import BeatBattle from "./pages/BeatBattle";
import ScheduleStream from "./pages/ScheduleStream";
import CollabRoom from "./pages/CollabRoom";
import CollabRooms from "./pages/CollabRooms";
import SessionBooking from "./pages/SessionBooking";
import SplitSheet from "./pages/SplitSheet";
import EPKPage from "./pages/EPKPage";
import LinkInBio from "./pages/LinkInBio";
import ProducerApply from "./pages/ProducerApply";
import ProducerPending from "./pages/ProducerPending";
import Membership from "./pages/Membership";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <PendingApprovalGate>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/beats" element={<Marketplace />} />
            <Route path="/beats/:id" element={<BeatDetail />} />
            <Route path="/profile/:username" element={<ProducerProfile />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/events" element={<Events />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/licensing-guide" element={<LicensingGuide />} />
            <Route path="/dmca" element={<DMCA />} />
            <Route path="/dmca/request" element={<ProtectedRoute><DMCAForm /></ProtectedRoute>} />
            <Route path="/contract" element={<ContractPreview />} />
            <Route path="/live/:username" element={<LiveStream />} />
            <Route path="/battle" element={<BeatBattle />} />
            <Route path="/epk/:username" element={<EPKPage />} />
            <Route path="/link/:username" element={<LinkInBio />} />
            <Route path="/collab/:roomId" element={<ProtectedRoute><CollabRoom /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/producer/apply" element={<ProtectedRoute><ProducerApply /></ProtectedRoute>} />
            <Route path="/producer/pending" element={<ProtectedRoute><ProducerPending /></ProtectedRoute>} />
            <Route path="/membership" element={<ProtectedRoute><Membership /></ProtectedRoute>} />
            <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/dashboard/producer/disputes" element={<ProtectedRoute require="approved-producer"><DisputeCenter /></ProtectedRoute>} />
            <Route path="/dashboard/producer/streams" element={<ProtectedRoute require="approved-producer"><ScheduleStream /></ProtectedRoute>} />
            <Route path="/dashboard/producer/collab" element={<ProtectedRoute require="approved-producer"><CollabRooms /></ProtectedRoute>} />
            <Route path="/dashboard/producer/sessions" element={<ProtectedRoute require="approved-producer"><SessionBooking /></ProtectedRoute>} />
            <Route path="/dashboard/producer/split-sheet" element={<ProtectedRoute require="approved-producer"><SplitSheet /></ProtectedRoute>} />
            <Route path="/dashboard/producer" element={<ProtectedRoute require="approved-producer"><ProducerDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/producer/beats" element={<ProtectedRoute require="approved-producer"><MyBeats /></ProtectedRoute>} />
            <Route path="/dashboard/producer/upload" element={<ProtectedRoute require="approved-producer"><UploadBeat /></ProtectedRoute>} />
            <Route path="/dashboard/producer/messages" element={<ProtectedRoute require="approved-producer"><Messages role="producer" /></ProtectedRoute>} />
            <Route path="/dashboard/producer/*" element={<ProtectedRoute require="approved-producer"><ProducerDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/artist" element={<ProtectedRoute require="buyer"><ArtistDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/artist/messages" element={<ProtectedRoute require="buyer"><Messages role="buyer" /></ProtectedRoute>} />
            <Route path="/dashboard/artist/*" element={<ProtectedRoute require="buyer"><ArtistDashboard /></ProtectedRoute>} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedRoute require="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/*" element={<ProtectedRoute require="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </PendingApprovalGate>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
