import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { initSocket, disconnectSocket } from '../services/socketService';
import type { AppDispatch } from '../store';

const AppLayout: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // Connect to WebSocket server on app mount
    initSocket(dispatch);

    return () => {
      // Disconnect on app unmount
      disconnectSocket();
    };
  }, [dispatch]);

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Topbar />
        <section className="content-body">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AppLayout;
