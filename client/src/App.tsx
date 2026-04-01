import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';

import MainLayout from '@/components/layout/MainLayout';
import HeaderOnlyLayout from '@/components/layout/HeaderOnlyLayout';
import UsersModuleLayout from '@/components/layout/UsersModuleLayout';
import ContentModuleLayout from '@/components/layout/ContentModuleLayout';
import { useProfileStore } from '@/lib/profileStore';
import { useScopesStore } from '@/lib/scopesStore';
import { useUsersStore } from '@/lib/usersStore';

import Login from '@/pages/Login';
import UnitsList from '@/pages/content/UnitsList';
import UnitDetail from '@/pages/content/UnitDetail';
import UnitForm from '@/pages/content/UnitForm';
import TagsList from '@/pages/content/TagsList';
import DevicesList from '@/pages/content/DevicesList';
import DeviceDetail from '@/pages/content/DeviceDetail';
import DeviceForm from '@/pages/content/DeviceForm';
import ZonesList from '@/pages/content/ZonesList';
import ZoneDetail from '@/pages/content/ZoneDetail';
import ZoneForm from '@/pages/content/ZoneForm';
import ZoneTagsList from '@/pages/content/ZoneTagsList';
import MigrationAssistant from '@/pages/content/MigrationAssistant';
import ProfilesList from '@/pages/config/ProfilesList';
import ProfileDetail from '@/pages/config/ProfileDetail';
import ProfileFormPage from '@/pages/config/ProfileFormPage';
import UsersList from '@/pages/config/UsersList';
import UserDetail from '@/pages/config/UserDetail';
import UserEdit from '@/pages/config/UserEdit';
import UserInvite from '@/pages/config/UserInvite';
import VisibilityScope from '@/pages/config/VisibilityScope';
import ScopeFormPage from '@/pages/config/ScopeFormPage';
import ScopeDetail from '@/pages/config/ScopeDetail';
import CustomModulesList from '@/pages/config/CustomModulesList';
import CustomModuleDetail from '@/pages/config/CustomModuleDetail';
import SystemModuleDetail, { SystemModuleTemplateEditor } from '@/pages/config/SystemModuleDetail';
import CustomModuleForm from '@/pages/config/CustomModuleForm';
import CustomModuleTemplateEditor from '@/pages/config/CustomModuleTemplateEditor';
import SupportSessionsList from '@/pages/config/SupportSessionsList';
import SupportSessionNew from '@/pages/config/SupportSessionNew';
import SupportSessionDetail from '@/pages/config/SupportSessionDetail';
import MyTickets from '@/pages/user/MyTickets';
import NewTicket from '@/pages/user/NewTicket';
import UserTicketDetail from '@/pages/user/UserTicketDetail';
import ComandosPage from '@/pages/config/ComandosPage';
import SensoresPage from '@/pages/config/SensoresPage';
import GeocodingPage from '@/pages/config/GeocodingPage';
import ReportsList from '@/pages/reports/ReportsList';
import ReportDetail from '@/pages/reports/ReportDetail';
import ReportTemplatesList from '@/pages/reports/ReportTemplatesList';
import ReportTemplateDetail from '@/pages/reports/ReportTemplateDetail';
import ReportsModuleLayout from '@/components/layout/ReportsModuleLayout';
import OrganizationSettings from '@/pages/config/OrganizationSettings';
import NotificationTemplatesPage from '@/pages/config/NotificationTemplatesPage';
import TemplateDetail from '@/pages/config/TemplateDetail';
import EventRulesPage from '@/pages/config/EventRulesPage';
import NotificationsSettingsOverview from '@/pages/config/NotificationsSettingsOverview';
import NotificationsList from '@/pages/notifications/NotificationsList';
import NotificationDetailPage from '@/pages/notifications/NotificationDetail';
import RulesList from '@/pages/rules/RulesList';
import RuleDetail from '@/pages/rules/RuleDetail';
import RuleWizard from '@/pages/rules/RuleWizard';
import RulesModuleLayout from '@/components/layout/RulesModuleLayout';
import NotificationsModuleLayout from '@/components/layout/NotificationsModuleLayout';
import EventsModuleLayout from '@/components/layout/EventsModuleLayout';
import EventsList from '@/pages/events/EventsList';
import EventDetail from '@/pages/events/EventDetail';
import ModuleRecordsList from '@/pages/custom-modules/ModuleRecordsList';
import ModuleRecordForm from '@/pages/custom-modules/ModuleRecordForm';
import ModuleRecordDetail from '@/pages/custom-modules/ModuleRecordDetail';
import MonitoringPage from '@/pages/monitoring/MonitoringPage';
import NotFound from "@/pages/not-found";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "./lib/authContext";
import { DemoAccessProvider, useDemoAccess, DEMO_PROFILES } from "./lib/demoAccessContext";
import { DevModeInspector } from "./components/dev/DevModeInspector";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "./lib/queryClient";
import { ABTestProvider } from "./lib/abTestContext";

function AppInitializer({ children }: { children: React.ReactNode }) {
  const fetchProfiles = useProfileStore(state => state.fetchProfiles);
  const fetchScopes = useScopesStore(state => state.fetchScopes);
  const fetchUsers = useUsersStore(state => state.fetchUsers);
  
  useEffect(() => {
    fetchProfiles();
    fetchScopes();
    fetchUsers();
  }, [fetchProfiles, fetchScopes, fetchUsers]);
  
  return <>{children}</>;
}

function DemoUserSelector() {
  const { profileKey, setProfileKey, currentProfile } = useDemoAccess();

  const [collapsed, setCollapsed] = useState(true);

  return (
    <div
      data-testid="demo-user-selector"
      style={{
        position: 'fixed', bottom: 16, right: 16, zIndex: 9999,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6,
      }}
    >
      {!collapsed && (
        <div style={{
          background: '#1D2939', borderRadius: 10, padding: '12px 16px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)', minWidth: 200,
        }}>
          <div style={{ color: '#D0D5DD', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
            Simular usuario
          </div>
          {Object.values(DEMO_PROFILES).map((p: any) => (
            <div
              key={p.key}
              onClick={() => { setProfileKey(p.key); setCollapsed(true); }}
              data-testid={`demo-profile-${p.key}`}
              style={{
                padding: '8px 10px', borderRadius: 6, cursor: 'pointer', marginBottom: 2,
                background: profileKey === p.key ? '#2F54EB' : 'transparent',
                color: profileKey === p.key ? '#fff' : '#E4E7EC',
                fontSize: 13, fontWeight: 500,
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (profileKey !== p.key) (e.target as any).style.background = '#344054'; }}
              onMouseLeave={e => { if (profileKey !== p.key) (e.target as any).style.background = 'transparent'; }}
            >
              {p.label}
              {profileKey === p.key && <span style={{ marginLeft: 8, fontSize: 11 }}>✓</span>}
            </div>
          ))}
          <div style={{ borderTop: '1px solid #475467', marginTop: 8, paddingTop: 8 }}>
            <div style={{ fontSize: 11, color: '#98A2B3' }}>
              Módulos: {Object.entries(currentProfile.modules).filter(([, v]) => v).map(([k]) => k.replace('sys_', '')).join(', ')}
            </div>
          </div>
        </div>
      )}
      <div
        onClick={() => setCollapsed(!collapsed)}
        style={{
          width: 44, height: 44, borderRadius: '50%', background: '#2F54EB',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: '0 4px 12px rgba(47,84,235,0.4)',
          color: '#fff', fontSize: 18, fontWeight: 700,
        }}
        data-testid="demo-user-toggle"
      >
        {currentProfile.label.charAt(0)}
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
      locale={esES}
      theme={{
        token: {
          colorPrimary: '#1867FF',
          colorText: '#3F3F3F',
          colorTextHeading: '#3F3F3F',
          colorTextDescription: '#3F3F3F',
          colorTextSecondary: '#3F3F3F', // As per instruction to make gray texts this color too
          fontFamily: '"Source Sans 3", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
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
            itemSelectedColor: '#1867FF',
          },
          Table: {
            headerBg: '#fafafa',
            rowHoverBg: '#fafafa',
          }
        }
      }}
    >
      <BrowserRouter>
        <ABTestProvider>
        <AuthProvider>
        <DemoAccessProvider>
          <AppInitializer>
          {/* <DemoUserSelector /> */}
          <DevModeInspector />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/monitoreo" replace />} />
            
            {/* Monitoring - full screen with map */}
            <Route element={<HeaderOnlyLayout />}>
              <Route path="/monitoreo" element={<MonitoringPage />} />
            </Route>
            
            {/* Reports Module Layout */}
            <Route path="/reportes" element={<ReportsModuleLayout />}>
              <Route index element={<ReportsList />} />
              <Route path=":id" element={<ReportDetail />} />
              <Route path="plantillas" element={<ReportTemplatesList />} />
              <Route path="plantillas/:id" element={<ReportTemplateDetail />} />
            </Route>
            
            {/* Header Only Layout for Full Screen Forms */}
            <Route element={<HeaderOnlyLayout />}>
              <Route path="/usuarios/modulos-personalizados/new" element={<CustomModuleForm />} />
              <Route path="/usuarios/modulos-personalizados/:id/plantillas/:templateId" element={<CustomModuleTemplateEditor />} />
              <Route path="/usuarios/modulos-personalizados/sistema/:id/plantillas/:templateId" element={<SystemModuleTemplateEditor />} />
              <Route path="/usuarios/alcance/new" element={<ScopeFormPage />} />
              <Route path="/usuarios/alcance/:id/editar" element={<ScopeFormPage />} />
              <Route path="/reglas/nueva" element={<RuleWizard />} />
              <Route path="/reglas/:id/editar" element={<RuleWizard />} />
            </Route>

            {/* Users Module Layout */}
            <Route path="/usuarios" element={<UsersModuleLayout />}>
               <Route index element={<UsersList />} />
               <Route path="invite" element={<UserInvite />} />
               <Route path=":id" element={<UserDetail />} />
               <Route path=":id/edit" element={<UserEdit />} />
               
               {/* Profiles Sub-routes */}
               <Route path="perfiles" element={<ProfilesList />} />
               <Route path="perfiles/new" element={<ProfileFormPage />} />
               <Route path="perfiles/:id" element={<ProfileDetail />} />
               <Route path="perfiles/:id/edit" element={<ProfileFormPage />} />
               
               <Route path="alcance" element={<VisibilityScope />} />
               <Route path="alcance/:id" element={<ScopeDetail />} />
               
               
               
               {/* Custom Modules Sub-routes */}
               <Route path="modulos-personalizados" element={<CustomModulesList />} />
               <Route path="modulos-personalizados/sistema/:id" element={<SystemModuleDetail />} />
               <Route path="modulos-personalizados/:id" element={<CustomModuleDetail />} />
               
               
               {/* Advanced */}
               <Route path="comandos" element={<ComandosPage />} />
               <Route path="sensores" element={<SensoresPage />} />
               <Route path="geocoding" element={<GeocodingPage />} />
               
               {/* Organization Settings */}
               <Route path="organizacion" element={<OrganizationSettings />} />
               
               {/* Notifications Settings */}
               <Route path="notificaciones" element={<NotificationsSettingsOverview />} />
               <Route path="plantillas-notificacion" element={<NotificationTemplatesPage />} />
               <Route path="plantillas-email" element={<NotificationTemplatesPage />} />
               <Route path="plantillas/:id" element={<TemplateDetail />} />
               <Route path="reglas-evento" element={<EventRulesPage />} />
            </Route>

            {/* Notifications Module Layout */}
            <Route element={<NotificationsModuleLayout />}>
               <Route path="/notificaciones" element={<NotificationsList />} />
               <Route path="/notificaciones/:id" element={<NotificationDetailPage />} />
            </Route>

            {/* Support Tickets - standalone like Notifications */}
            <Route element={<NotificationsModuleLayout />}>
               <Route path="/soporte" element={<MyTickets />} />
               <Route path="/soporte/nueva" element={<NewTicket />} />
               <Route path="/soporte/:id" element={<UserTicketDetail />} />
            </Route>
            <Route path="/contenido" element={<ContentModuleLayout />}>
               <Route index element={<Navigate to="/contenido/unidades" replace />} />
               <Route path="unidades" element={<UnitsList />} />
               <Route path="unidades/new" element={<UnitForm />} />
               <Route path="unidades/:id" element={<UnitDetail />} />
               <Route path="unidades/:id/edit" element={<UnitForm />} />
               <Route path="etiquetas" element={<TagsList />} />
               <Route path="dispositivos" element={<DevicesList />} />
               <Route path="dispositivos/new" element={<DeviceForm />} />
               <Route path="dispositivos/:id" element={<DeviceDetail />} />
               <Route path="dispositivos/:id/edit" element={<DeviceForm />} />
               <Route path="zonas" element={<ZonesList />} />
               <Route path="zonas/nueva" element={<ZoneForm />} />
               <Route path="zonas/:id" element={<ZoneDetail />} />
               <Route path="zonas/:id/editar" element={<ZoneForm />} />
               <Route path="zonas-etiquetas" element={<ZoneTagsList />} />
               <Route path="importar" element={<MigrationAssistant />} />
            </Route>

            {/* Events Module Layout */}
            <Route path="/eventos" element={<EventsModuleLayout />}>
               <Route index element={<EventsList />} />
               <Route path=":id" element={<EventDetail />} />
            </Route>

            {/* Rules Module Layout */}
            <Route path="/reglas" element={<RulesModuleLayout />}>
               <Route index element={<RulesList />} />
               <Route path=":id" element={<RuleDetail />} />
            </Route>

            {/* Custom Module Records */}
            <Route path="/modulos/:moduleId/registros" element={<ContentModuleLayout />}>
              <Route index element={<ModuleRecordsList />} />
              <Route path="nuevo" element={<ModuleRecordForm />} />
              <Route path=":recordId" element={<ModuleRecordDetail />} />
              <Route path=":recordId/editar" element={<ModuleRecordForm />} />
            </Route>

            {/* Legacy/Config routes */}
            <Route path="/config/*" element={<Navigate to="/usuarios" replace />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
          </AppInitializer>
        </DemoAccessProvider>
        </AuthProvider>
        </ABTestProvider>
      </BrowserRouter>
    </ConfigProvider>

    </QueryClientProvider>
  );
}

export default App;
