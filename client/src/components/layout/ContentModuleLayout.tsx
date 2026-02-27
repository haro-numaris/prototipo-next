import React, { useEffect, useState, useCallback } from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry, SidebarGroup, SidebarItem } from '../common/ModuleComponents';
import { useCustomModulesStore } from '../../lib/customModulesStore';
import { loadTemplateSections } from '../common/DynamicTemplateSections';
import { getABVariant } from '../../pages/content/UnitDetailAB';
import type { SectionDefinition, FieldType } from '../../lib/customModulesStore';

const { Content } = Layout;

const ContentModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const unitsSidebarItems: SidebarEntry[] = [
    { key: '/contenido/unidades', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: '/contenido/etiquetas', label: 'Etiquetas', onClick: () => navigate('/contenido/etiquetas') },
  ];

  const devicesSidebarItems: SidebarEntry[] = [
    { key: '/contenido/dispositivos', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
  ];

  const zonesSidebarItems: SidebarEntry[] = [
    { key: '/contenido/zonas', label: 'Zonas', onClick: () => navigate('/contenido/zonas') },
    { key: '/contenido/zonas-etiquetas', label: 'Etiquetas', onClick: () => navigate('/contenido/zonas-etiquetas') },
  ];

  const importSidebarItems: SidebarEntry[] = [
    { key: '/contenido/importar', label: 'Importar datos', onClick: () => navigate('/contenido/importar') },
  ];

  const isImportSection = location.pathname.includes('/contenido/importar');
  const isUnitsSection = !isImportSection && (location.pathname.includes('/contenido/unidades') || (location.pathname.includes('/contenido/etiquetas') && !location.pathname.includes('/contenido/zonas-etiquetas')));
  const isDevicesSection = !isImportSection && location.pathname.includes('/contenido/dispositivos');
  const isZonesSection = !isImportSection && (location.pathname.includes('/contenido/zonas') || location.pathname.includes('/contenido/zonas-etiquetas'));

  const listSidebarItems = isImportSection
    ? importSidebarItems
    : isZonesSection 
      ? zonesSidebarItems 
      : isDevicesSection 
        ? devicesSidebarItems 
        : unitsSidebarItems;

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const detailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'odometer', label: 'Odómetro', onClick: () => scrollToSection('section-odometer') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'tags', label: 'Etiquetas', onClick: () => scrollToSection('section-tags') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const [abVariant, setAbVariant] = useState(getABVariant());
  useEffect(() => {
    const handler = () => setAbVariant(getABVariant());
    window.addEventListener('ab-variant-change', handler);
    return () => window.removeEventListener('ab-variant-change', handler);
  }, []);

  const UNIT_DEFAULT_SECTIONS: SectionDefinition[] = [{
    id: 's_system_general',
    name: 'Información general',
    order: 0,
    fields: [
      { id: 'sys_field_icon', label: 'Icono', key: 'icon', type: 'icon_picker' as FieldType, required: true, settings: {} },
      { id: 'sys_field_description', label: 'Descripción', key: 'description', type: 'textarea' as FieldType, required: false, settings: {} },
      { id: 'sys_field_plates', label: 'Placas', key: 'plates', type: 'text' as FieldType, required: true, settings: {} },
      { id: 'sys_field_vin', label: 'VIN', key: 'vin', type: 'text' as FieldType, required: true, settings: {} },
    ],
  }];

  const abTemplateSections = loadTemplateSections('sys_units', UNIT_DEFAULT_SECTIONS);
  const formSections = abTemplateSections.filter(s => s.id !== 'section_system');

  const fixedSidebarItems: SidebarEntry[] = [
    { key: 'odometer', label: 'Odómetro', onClick: () => scrollToSection('section-odometer') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'tags', label: 'Etiquetas', onClick: () => scrollToSection('section-tags') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const abDetailSidebarA: SidebarEntry[] = [
    ...formSections.map(s => ({
      key: `form-${s.id}`,
      label: s.name,
      onClick: () => scrollToSection(`section-form-${s.id}`),
    })),
    ...fixedSidebarItems,
  ];

  const abDetailSidebarB: SidebarEntry[] = [
    { key: 'record-info', label: 'Información del registro', onClick: () => scrollToSection('section-form-merged') },
    ...fixedSidebarItems,
  ];

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isUnitDetail = pathParts.length === 3 && 
                       pathParts[0] === 'contenido' && 
                       pathParts[1] === 'unidades' &&
                       !['new'].includes(pathParts[2]) &&
                       !location.pathname.endsWith('/edit');

  const isUnitDetailAB = location.pathname.endsWith('/ab') &&
                         pathParts[0] === 'contenido' &&
                         pathParts[1] === 'unidades';

  const isDeviceDetail = pathParts.length === 3 && 
                         pathParts[0] === 'contenido' && 
                         pathParts[1] === 'dispositivos' &&
                         !['new'].includes(pathParts[2]) &&
                         !location.pathname.endsWith('/edit');

  const isZoneDetail = pathParts.length === 3 && 
                       pathParts[0] === 'contenido' && 
                       pathParts[1] === 'zonas' &&
                       !['nueva'].includes(pathParts[2]) &&
                       !location.pathname.endsWith('/editar');

  const isNotificationsSection = location.pathname.startsWith('/notificaciones');

  const customModuleMatch = location.pathname.match(/^\/modulos\/([^/]+)\/registros/);
  const customModuleId = customModuleMatch ? customModuleMatch[1] : null;
  const isCustomModuleRecordsList = customModuleId && /^\/modulos\/[^/]+\/registros\/?$/.test(location.pathname);
  const isCustomModuleRecordDetail = customModuleId && /^\/modulos\/[^/]+\/registros\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith('/editar') && !location.pathname.endsWith('/nuevo');

  const { modules, fetchModules, tags: moduleTags, fetchTags } = useCustomModulesStore();
  const customModule = customModuleId ? modules.find(m => m.id === customModuleId) : null;

  useEffect(() => {
    if (customModuleId && !modules.length) fetchModules();
    if (customModuleId) fetchTags(customModuleId);
  }, [customModuleId]);

  const customModuleSidebarItems: SidebarEntry[] = customModuleId ? [
    { key: `/modulos/${customModuleId}/registros`, label: customModule?.moduleName || 'Registros', onClick: () => navigate(`/modulos/${customModuleId}/registros`) },
  ] : [];

  const isFullWidthPage = location.pathname.includes('/new') || 
                          location.pathname.includes('/nueva') ||
                          location.pathname.includes('/nuevo') ||
                          location.pathname.endsWith('/edit') ||
                          location.pathname.endsWith('/editar') ||
                          isNotificationsSection;

  const deviceDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'unit', label: 'Unidad', onClick: () => scrollToSection('section-unit') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const zoneDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
  ];

  const customModuleDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
  ];

  const currentSidebarItems = isUnitDetailAB
    ? (abVariant === 'A' ? abDetailSidebarA : abDetailSidebarB)
    : customModuleId
      ? (isCustomModuleRecordDetail ? customModuleDetailSidebarItems : customModuleSidebarItems)
      : isZoneDetail
        ? zoneDetailSidebarItems
        : isDeviceDetail 
          ? deviceDetailSidebarItems 
          : isUnitDetail 
            ? detailSidebarItems 
            : listSidebarItems;
  const sidebarTitle = customModuleId ? 'Contenido' : 'Contenido';

  const getAllItems = (entries: SidebarEntry[]): SidebarItem[] => {
    return entries.reduce((acc: SidebarItem[], entry) => {
      if (entry.type === 'group') {
        return [...acc, ...(entry as SidebarGroup).children];
      }
      return [...acc, entry as SidebarItem];
    }, []);
  };

  const allItems = getAllItems(customModuleId ? customModuleSidebarItems : listSidebarItems);

  const defaultKey = customModuleId
    ? `/modulos/${customModuleId}/registros`
    : isZonesSection 
      ? '/contenido/zonas' 
      : isDevicesSection 
        ? '/contenido/dispositivos' 
        : '/contenido/unidades';
  const activeKey = isUnitDetailAB
    ? (abVariant === 'A' ? (abDetailSidebarA[0]?.key || 'info') : 'record-info')
    : (isDeviceDetail || isUnitDetail || isZoneDetail)
      ? 'info' 
      : isCustomModuleRecordDetail
        ? 'info'
      : (allItems.find(item => 
          location.pathname === item.key || 
          location.pathname.startsWith(item.key + '/')
        )?.key || defaultKey);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />
      
      <Layout style={{ marginTop: 64 }}>
        {!isFullWidthPage && (
          <ModuleSidebar 
            title={sidebarTitle} 
            items={currentSidebarItems} 
            activeKey={activeKey}
            bannerHeight={0}
          />
        )}
        
        <Layout style={{ marginLeft: isFullWidthPage ? 0 : 250, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
          <Content
            style={{
              padding: 0,
              margin: 0,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default ContentModuleLayout;
