import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';

import MainLayout from '@/components/layout/MainLayout';
import ProfilesList from '@/pages/config/ProfilesList';
import ProfileDetail from '@/pages/config/ProfileDetail';
import ProfileForm from '@/pages/config/ProfileForm';
import UsersList from '@/pages/config/UsersList';
import UserDetail from '@/pages/config/UserDetail';
import UserInvite from '@/pages/config/UserInvite';
import NotFound from "@/pages/not-found";
import { Toaster } from "@/components/ui/toaster";

function App() {
  return (
    <ConfigProvider
      locale={esES}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          borderRadius: 6,
        },
        components: {
          Layout: {
            siderBg: '#ffffff',
            headerBg: '#ffffff',
            bodyBg: '#fafafa',
          },
          Menu: {
            itemSelectedBg: '#e6f7ff',
            itemSelectedColor: '#1890ff',
          },
          Table: {
            headerBg: '#fafafa',
            rowHoverBg: '#fafafa',
          }
        }
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/config/perfiles" replace />} />
          
          <Route path="/config" element={<MainLayout />}>
             <Route index element={<Navigate to="/config/perfiles" replace />} />
             
             {/* Profiles */}
             <Route path="perfiles" element={<ProfilesList />} />
             <Route path="perfiles/new" element={<ProfileForm />} />
             <Route path="perfiles/:id" element={<ProfileDetail />} />
             <Route path="perfiles/:id/edit" element={<ProfileForm />} />
             
             {/* Users */}
             <Route path="usuarios" element={<UsersList />} />
             <Route path="usuarios/invite" element={<UserInvite />} />
             <Route path="usuarios/:id" element={<UserDetail />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </ConfigProvider>
  );
}

export default App;
