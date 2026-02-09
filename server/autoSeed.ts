import { storage } from "./storage";
import bcrypt from "bcryptjs";

const SYSTEM_PROFILES = [
  {
    id: 'sys-admin',
    name: 'Administrador',
    description: 'Control total sobre usuarios, activos y configuración de la cuenta. Acceso global automático.',
    type: 'system' as const,
    status: 'active' as const,
    permissions: [],
  },
  {
    id: 'sys-config',
    name: 'Configurador',
    description: 'Gestión de la inteligencia operativa: Reglas, Geocercas y Alertas. No puede borrar usuarios.',
    type: 'system' as const,
    status: 'active' as const,
    permissions: [],
  },
  {
    id: 'sys-operator',
    name: 'Operador',
    description: 'Monitoreo en tiempo real, gestión de alertas y bitácoras. Solo lectura en configuración.',
    type: 'system' as const,
    status: 'active' as const,
    permissions: [],
  },
  {
    id: 'sys-auditor',
    name: 'Auditor',
    description: 'Solo lectura de toda la plataforma para cumplimiento y reportes. Sin acciones de edición.',
    type: 'system' as const,
    status: 'active' as const,
    permissions: [],
  },
];

const SAMPLE_SCOPES = [
  {
    id: 'scope-zona-norte',
    name: 'Zona Norte',
    description: 'Limitado a unidades y operaciones en la región norte.',
    type: 'limit' as const,
    strategy: 'inclusion' as const,
    tags: ['Zona Norte'],
    modules: [{ moduleKey: 'units', tags: ['Zona Norte'], records: [] }],
    color: '#1890ff',
  },
  {
    id: 'scope-flota-premium',
    name: 'Flota Premium',
    description: 'Acceso exclusivo a vehículos de gama alta.',
    type: 'limit' as const,
    strategy: 'inclusion' as const,
    tags: ['Flota Premium'],
    modules: [{ moduleKey: 'units', tags: ['Flota Premium'], records: [] }],
    color: '#722ed1',
  },
  {
    id: 'scope-ventas',
    name: 'Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    type: 'limit' as const,
    strategy: 'exclusion' as const,
    tags: ['Ventas'],
    modules: [{ moduleKey: 'reports', tags: ['Ventas'], records: [] }],
    color: '#faad14',
  },
];

export async function autoSeed() {
  console.log('🔍 Checking if database needs seeding...');

  try {
    const existingProfiles = await storage.listProfiles();
    
    if (existingProfiles.length > 0) {
      console.log('✅ Profiles already exist, checking notification data...');
      await seedNotificationDataIfEmpty();
      return;
    }

    console.log('🌱 Database is empty, starting auto-seed...');

    for (const profile of SYSTEM_PROFILES) {
      try {
        await storage.createProfile(profile);
        console.log(`  ✓ Created profile: ${profile.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating profile ${profile.name}:`, error);
      }
    }

    for (const scope of SAMPLE_SCOPES) {
      try {
        await storage.createAccessScope(scope);
        console.log(`  ✓ Created scope: ${scope.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating scope ${scope.name}:`, error);
      }
    }

    const demoUsers = [
      {
        name: 'Ana López',
        email: 'ana.lopez@empresa.com',
        password: 'password123',
        profileId: 'sys-admin',
        status: 'active',
        visibilityScope: 'full',
        tags: [],
        isOwner: true,
        avatar: 'https://i.pravatar.cc/150?img=1',
      },
      {
        name: 'Juan Pérez',
        email: 'juan.perez@empresa.com',
        password: 'password123',
        profileId: 'sys-config',
        status: 'active',
        visibilityScope: 'restricted',
        tags: ['Flota Premium'],
        avatar: 'https://i.pravatar.cc/150?img=2',
      },
      {
        name: 'María González',
        email: 'maria.gonzalez@empresa.com',
        password: 'password123',
        profileId: 'sys-auditor',
        status: 'active',
        visibilityScope: 'restricted',
        tags: ['Zona Norte'],
        avatar: 'https://i.pravatar.cc/150?img=3',
      },
      {
        name: 'Carlos Rodríguez',
        email: 'carlos.rodriguez@empresa.com',
        password: 'password123',
        profileId: 'sys-operator',
        status: 'active',
        visibilityScope: 'full',
        tags: [],
        avatar: 'https://i.pravatar.cc/150?img=4',
      },
      {
        name: 'Elena Sánchez',
        email: 'elena.sanchez@empresa.com',
        password: 'password123',
        profileId: 'sys-auditor',
        status: 'pending',
        visibilityScope: 'full',
        tags: [],
      },
    ];

    for (const userData of demoUsers) {
      try {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        await storage.createUser({
          ...userData,
          password: hashedPassword,
        });
        console.log(`  ✓ Created user: ${userData.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating user ${userData.name}:`, error);
      }
    }

    // Seed notification data (templates, webhooks, event rules, demo notifications)
    for (const tpl of NOTIFICATION_TEMPLATES) {
      try {
        await storage.createNotificationTemplate(tpl);
        console.log(`  ✓ Created template: ${tpl.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating template ${tpl.name}:`, error);
      }
    }

    for (const wh of WEBHOOK_ENDPOINTS) {
      try {
        await storage.createWebhookEndpoint(wh);
        console.log(`  ✓ Created webhook: ${wh.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating webhook ${wh.name}:`, error);
      }
    }

    for (const rule of EVENT_RULES) {
      try {
        await storage.createEventRule(rule);
        console.log(`  ✓ Created event rule: ${rule.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating event rule ${rule.name}:`, error);
      }
    }

    const users = await storage.listUsers();
    if (users.length > 0) {
      for (const notif of DEMO_NOTIFICATIONS) {
        try {
          const notification = await storage.createNotification(notif);
          for (const user of users) {
            await storage.createNotificationState({
              notificationId: notification.id,
              userId: user.id,
            });
          }
          console.log(`  ✓ Created notification: ${notif.title}`);
        } catch (error) {
          console.error(`  ✗ Error creating notification:`, error);
        }
      }
    }

    console.log('✅ Auto-seed completed!');
  } catch (error) {
    console.error('❌ Auto-seed error:', error);
  }
}

const NOTIFICATION_TEMPLATES = [
  {
    channel: "in_app" as const,
    name: "Alerta de telemetría",
    appliesTo: "telemetria",
    subject: "Alerta: {{title}}",
    body: "Se detectó una anomalía en la unidad {{unitName}}: {{description}}",
  },
  {
    channel: "email" as const,
    name: "Correo de alerta operativa",
    appliesTo: "telemetria",
    subject: "Alerta operativa - {{unitName}}",
    body: "Estimado usuario,\n\nSe ha generado una alerta operativa:\n\n{{description}}\n\nUnidad: {{unitName}}\nFecha: {{timestamp}}\n\nSaludos,\nNumaris/NEXT",
    fromName: "Numaris/NEXT Alertas",
    fromEmail: "alertas@numaris.io",
    subjectTemplate: "Alerta: {{regla.nombre}} - {{severidad}} - {{unidad.nombre}}",
    bodyTemplate: "<h2>Alerta Operativa</h2><p>Se ha disparado la regla <strong>{{regla.nombre}}</strong> con severidad <strong>{{severidad}}</strong>.</p><p>Unidad: {{unidad.nombre}} ({{unidad.placa}})</p><p>Fecha: {{fecha}} {{hora}}</p><hr/><p>Este correo fue generado automáticamente por Numaris/NEXT.</p>",
  },
  {
    channel: "in_app" as const,
    name: "Entrada/salida de zona",
    appliesTo: "zona",
    subject: "Zona: {{zoneName}}",
    body: "La unidad {{unitName}} ha {{action}} la zona {{zoneName}}",
  },
  {
    channel: "webhook" as const,
    name: "Webhook genérico",
    appliesTo: "sistema",
    body: "Evento del sistema: {{description}}",
    payloadTemplate: '{"event":"{{eventType}}","unit":"{{unitId}}","timestamp":"{{timestamp}}","data":{{data}}}',
  },
  {
    channel: "push" as const,
    name: "Push de alerta crítica",
    appliesTo: "telemetria",
    subject: "{{title}}",
    body: "{{description}} - Unidad: {{unitName}}",
  },
];

const WEBHOOK_ENDPOINTS = [
  { name: "Integración ERP", url: "https://erp.empresa.com/api/webhooks/fleet", secret: "whsec_demo123", enabled: true },
  { name: "Slack Operaciones", url: "https://hooks.slack.com/services/T00/B00/demo", enabled: true },
];

const EVENT_RULES = [
  {
    name: "Exceso de velocidad > 120 km/h",
    description: "Alerta cuando una unidad supera los 120 km/h",
    module: "unidades",
    conditionType: "threshold",
    conditionConfig: { metric: "speed", operator: "gt", value: 120, unit: "km/h" },
    severity: "Alta",
    enabled: true,
    notificationActions: {
      in_app: true, email: true, push: true,
      event_message_template: "La unidad {{unidad.nombre}} ({{unidad.placa}}) superó el umbral configurado. Velocidad: {{velocidad}} km/h. Detectado el {{fecha}} a las {{hora}}.",
      cooldown_seconds: 600,
    },
  },
  {
    name: "Salida de geocerca",
    description: "Notificar cuando una unidad sale de su geocerca asignada",
    module: "zonas",
    conditionType: "geofence_exit",
    conditionConfig: { zoneType: "any" },
    severity: "Media",
    enabled: true,
    notificationActions: {
      in_app: true, webhook: true,
      event_message_template: "Evento de salida detectado en zona {{zona.nombre}}. Entidad: {{entidad.nombre}}. {{fecha}} {{hora}}.",
      cooldown_seconds: 300,
    },
  },
  {
    name: "Batería baja dispositivo",
    description: "Alerta cuando la batería del dispositivo cae debajo del 15%",
    module: "dispositivos",
    conditionType: "threshold",
    conditionConfig: { metric: "battery", operator: "lt", value: 15, unit: "%" },
    severity: "Baja",
    enabled: true,
    notificationActions: {
      in_app: true,
      event_message_template: "El dispositivo {{dispositivo.nombre}} ({{dispositivo.serial}}) tiene batería baja. Detectado el {{fecha}} a las {{hora}}.",
      cooldown_seconds: 1800,
    },
  },
  {
    name: "Sin comunicación > 2 horas",
    description: "Dispositivo sin reportar datos en más de 2 horas",
    module: "dispositivos",
    conditionType: "inactivity",
    conditionConfig: { timeout: 7200, unit: "seconds" },
    severity: "Media",
    enabled: false,
    notificationActions: {
      in_app: true, email: true,
      event_message_template: "El dispositivo {{dispositivo.nombre}} ({{dispositivo.serial}}) no reporta desde {{fecha}} {{hora}}.",
      cooldown_seconds: 3600,
    },
  },
];

const DEMO_NOTIFICATIONS = [
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Alta",
    title: "Exceso de velocidad detectado",
    body: "La unidad TRK-001 registró 135 km/h en Av. Insurgentes, superando el límite de 120 km/h.",
    metadata: { unitId: "unit-1", unitName: "TRK-001", speed: 135, limit: 120 },
    context: { module: "unidades", entityId: "unit-1", tags: ["Zona Norte"] },
    fingerprint: "speed-trk001-insurgentes",
  },
  {
    type: "operativa",
    subtype: "zona",
    severity: "Media",
    title: "Salida de geocerca: Centro de distribución",
    body: "La unidad VAN-003 ha salido de la zona 'Centro de distribución Norte' a las 14:32.",
    metadata: { unitId: "unit-3", zoneId: "zone-1", unitName: "VAN-003", zoneName: "Centro de distribución Norte" },
    context: { module: "unidades", entityId: "unit-3", tags: ["Zona Norte", "Flota Premium"] },
    fingerprint: "geofence-van003-cdnorte",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Baja",
    title: "Batería baja en dispositivo",
    body: "El dispositivo GPS-2045 en la unidad CAR-012 reporta batería al 12%.",
    metadata: { deviceId: "dev-1", deviceName: "GPS-2045", battery: 12 },
    context: { module: "dispositivos", entityId: "dev-1", tags: ["Flota Premium"] },
    fingerprint: "battery-gps2045",
  },
  {
    type: "sistema",
    subtype: "sistema",
    severity: "Informativo",
    title: "Actualización del sistema programada",
    body: "Se realizará mantenimiento programado el próximo domingo de 02:00 a 04:00 hrs.",
    metadata: {},
    context: {},
    fingerprint: "maintenance-2024-01",
  },
  {
    type: "comunicacion",
    subtype: "plantilla",
    severity: "Informativo",
    title: "Nuevo reporte mensual disponible",
    body: "El reporte de operaciones del mes de enero ya está disponible para descarga en la sección de reportes.",
    metadata: { reportMonth: "2024-01" },
    context: {},
    fingerprint: "report-monthly-2024-01",
  },
];

async function seedNotificationDataIfEmpty() {
  try {
    const existingTemplates = await storage.listNotificationTemplates();
    if (existingTemplates.length > 0) {
      console.log('  ✅ Notification data already exists');
      return;
    }

    console.log('  🌱 Seeding notification data...');

    for (const tpl of NOTIFICATION_TEMPLATES) {
      try {
        await storage.createNotificationTemplate(tpl);
        console.log(`    ✓ Created template: ${tpl.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating template ${tpl.name}:`, error);
      }
    }

    for (const wh of WEBHOOK_ENDPOINTS) {
      try {
        await storage.createWebhookEndpoint(wh);
        console.log(`    ✓ Created webhook: ${wh.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating webhook ${wh.name}:`, error);
      }
    }

    for (const rule of EVENT_RULES) {
      try {
        await storage.createEventRule(rule);
        console.log(`    ✓ Created event rule: ${rule.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating event rule ${rule.name}:`, error);
      }
    }

    const users = await storage.listUsers();
    if (users.length > 0) {
      for (const notif of DEMO_NOTIFICATIONS) {
        try {
          const notification = await storage.createNotification(notif);
          for (const user of users) {
            await storage.createNotificationState({
              notificationId: notification.id,
              userId: user.id,
            });
          }
          console.log(`    ✓ Created notification: ${notif.title}`);
        } catch (error) {
          console.error(`    ✗ Error creating notification:`, error);
        }
      }
    }

    console.log('  ✅ Notification seed completed!');
  } catch (error) {
    console.error('  ❌ Notification seed error:', error);
  }
}
