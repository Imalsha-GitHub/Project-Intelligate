import { useAuthStore, useAppStore } from '../store';
import { useChatStore } from '../store';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Chat from '../components/Chat';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { setCurrentSession, currentSession } = useChatStore();
  const { sidebarOpen, setSidebarOpen } = useAppStore();

  const handleNewChat = () => {
    setCurrentSession(null);
    // Close sidebar on mobile after creating new chat
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  // Auto-hide sidebar for new chat only on mobile screens
  const shouldShowSidebar = sidebarOpen && (
    window.innerWidth >= 768 || 
    (currentSession?.messages && currentSession.messages.length > 0)
  );

  return (
    <div className="h-screen flex flex-col bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg relative">
      <Header />
      
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar - conditionally shown */}
        {shouldShowSidebar && (
          <div className={`
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
            fixed md:relative md:translate-x-0 z-50 md:z-auto
            transition-transform duration-300 ease-in-out
            h-full
          `}>
            <Sidebar onNewChat={handleNewChat} />
          </div>
        )}
        
        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0">
          <Chat />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
