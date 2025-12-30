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
          colorPrimary: '#2563eb', // Vibrant Blue from reference
          colorLink: '#2563eb',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          borderRadius: 8,
          colorTextHeading: '#1f2937', // Darker gray for headings
        },
        components: {
          Layout: {
            siderBg: '#ffffff',
            headerBg: '#ffffff',
            bodyBg: '#f8fafc', // Very light cool gray
          },
          Menu: {
            itemSelectedBg: '#f1f5f9', // Light gray/slate for selected item (sidebar)
            itemSelectedColor: '#0f172a', // Dark slate for text of selected item
            itemHoverBg: '#f8fafc',
            groupTitleColor: '#111827', // Bold black for group titles like "Contenido"
            groupTitleFontSize: 15,
            itemHeight: 40,
            itemMarginInline: 8,
            borderRadius: 6,
          },
          Table: {
            headerBg: '#f9fafb', // Very light gray header
            headerColor: '#4b5563', // Gray text for headers
            headerSplitColor: 'transparent',
            rowHoverBg: '#f8fafc',
            borderColor: '#e5e7eb',
            headerBorderRadius: 0,
          },
          Button: {
            fontWeight: 500,
            primaryShadow: 'none',
          },
          Card: {
            colorBgContainer: '#ffffff',
            borderRadiusLG: 12,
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
