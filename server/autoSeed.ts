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
      console.log('✅ Profiles already exist, checking notification and rules data...');
      await seedRulesIfEmpty();
      await seedUnitsDevicesZonesIfEmpty();
      await seedNotificationDataIfEmpty();
      await seedCustomModulesIfEmpty();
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

    // Seed rules first (so we can reference their IDs in notifications)
    const createdRules: Record<string, string> = {};
    for (const rule of RULES_SEED) {
      try {
        const created = await storage.createRule(rule);
        createdRules[rule.name] = created.id;
        console.log(`  ✓ Created rule: ${rule.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating rule ${rule.name}:`, error);
      }
    }

    // Seed units, devices, and zones - track DB IDs by name
    const createdDevices: Record<string, string> = {};
    for (const device of DEVICES_SEED) {
      try {
        const created = await storage.createDevice(device);
        createdDevices[device.identifier] = created.id;
        console.log(`  ✓ Created device: ${device.identifier}`);
      } catch (error) {
        console.error(`  ✗ Error creating device ${device.identifier}:`, error);
      }
    }
    const createdUnits: Record<string, string> = {};
    for (const unit of UNITS_SEED) {
      try {
        const created = await storage.createUnit(unit);
        createdUnits[unit.name] = created.id;
        console.log(`  ✓ Created unit: ${unit.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating unit ${unit.name}:`, error);
      }
    }
    const createdZones: Record<string, string> = {};
    for (const zone of ZONES_SEED) {
      try {
        const created = await storage.createZone(zone);
        createdZones[zone.name] = created.id;
        console.log(`  ✓ Created zone: ${zone.name}`);
      } catch (error) {
        console.error(`  ✗ Error creating zone ${zone.name}:`, error);
      }
    }

    // Map unit names to their device identifiers for lookup
    const unitToDevice: Record<string, string> = {};
    for (const unit of UNITS_SEED) {
      if (unit.deviceId) {
        unitToDevice[unit.name] = unit.deviceId;
      }
    }

    // Seed notifications with real rule, unit, device, and zone IDs
    const users = await storage.listUsers();
    if (users.length > 0) {
      for (const notifTemplate of DEMO_NOTIFICATIONS) {
        try {
          const notif = { ...notifTemplate, metadata: { ...notifTemplate.metadata } as Record<string, any> };
          if (notif.metadata.ruleName && createdRules[notif.metadata.ruleName]) {
            notif.metadata.ruleId = createdRules[notif.metadata.ruleName];
          }
          if (notif.metadata.unitName && createdUnits[notif.metadata.unitName]) {
            notif.metadata.unitId = createdUnits[notif.metadata.unitName];
          }
          if (notif.metadata.deviceName && createdDevices[notif.metadata.deviceName]) {
            notif.metadata.deviceId = createdDevices[notif.metadata.deviceName];
          }
          if (notif.metadata.zoneName && createdZones[notif.metadata.zoneName]) {
            notif.metadata.zoneId = createdZones[notif.metadata.zoneName];
          }
          // If notification references a unit, also add device info from the unit-device map
          if (notif.metadata.unitName && !notif.metadata.deviceName) {
            const deviceIdentifier = unitToDevice[notif.metadata.unitName];
            if (deviceIdentifier) {
              notif.metadata.deviceName = deviceIdentifier;
              if (createdDevices[deviceIdentifier]) {
                notif.metadata.deviceId = createdDevices[deviceIdentifier];
              }
            }
          }
          // Set context entityId for proper navigation
          if (notif.context && (notif.context as any).module) {
            const ctx = notif.context as any;
            if (ctx.module === 'unidades' && notif.metadata.unitName && createdUnits[notif.metadata.unitName]) {
              ctx.entityId = createdUnits[notif.metadata.unitName];
            } else if (ctx.module === 'dispositivos' && notif.metadata.deviceName && createdDevices[notif.metadata.deviceName]) {
              ctx.entityId = createdDevices[notif.metadata.deviceName];
            } else if (ctx.module === 'zonas' && notif.metadata.zoneName && createdZones[notif.metadata.zoneName]) {
              ctx.entityId = createdZones[notif.metadata.zoneName];
            }
          }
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

    await seedCustomModulesIfEmpty();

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
    subtype: "zona",
    severity: "Media",
    title: "Entrada a geocerca: Planta Norte",
    body: "La unidad TRK-001 ha ingresado a la geocerca de Planta Norte a las 09:15.",
    metadata: { unitName: "TRK-001", zoneName: "Planta Norte", ruleName: "Entrada a zona restringida", eventType: "zona", recordType: "unidad", recordLabel: "TRK-001" },
    context: { module: "unidades", tags: ["Zona Norte"] },
    fingerprint: "geofence-trk001-planta-norte",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Baja",
    title: "Temperatura alta en contenedor",
    body: "La unidad R-1-201 registra temperatura del contenedor a 32°C, superando el umbral de 30°C.",
    metadata: { unitName: "R-1-201", ruleName: "Temperatura de carga fuera de rango", eventType: "telemetria", temperature: 32, recordType: "unidad", recordLabel: "R-1-201" },
    context: { module: "unidades", tags: ["Cadena de frío"] },
    fingerprint: "temp-r1201-high",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Alta",
    title: "Exceso de velocidad detectado",
    body: "La unidad TRK-001 registró 135 km/h en Av. Insurgentes, superando el límite de 120 km/h configurado.",
    metadata: { unitName: "TRK-001", ruleName: "Exceso de velocidad", eventType: "telemetria", speed: 135, limit: 120, recordType: "unidad", recordLabel: "TRK-001" },
    context: { module: "unidades", tags: ["Zona Norte"] },
    fingerprint: "speed-trk001-insurgentes",
  },
  {
    type: "operativa",
    subtype: "zona",
    severity: "Media",
    title: "Salida de geocerca: Centro de distribución",
    body: "La unidad VAN-003 ha salido de la zona 'Centro de distribución Norte' a las 14:32 sin autorización previa.",
    metadata: { unitName: "VAN-003", zoneName: "Centro de distribución Norte", ruleName: "Salida de perímetro de operación", eventType: "zona", recordType: "unidad", recordLabel: "VAN-003" },
    context: { module: "unidades", tags: ["Zona Norte", "Flota Premium"] },
    fingerprint: "geofence-van003-cdnorte",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Baja",
    title: "Batería baja en dispositivo GPS",
    body: "El dispositivo GPS-2051 en la unidad TRK-015 reporta batería al 12%. Se recomienda carga inmediata.",
    metadata: { unitName: "TRK-015", deviceName: "GPS-2051", eventType: "telemetria", battery: 12, recordType: "dispositivo", recordLabel: "GPS-2051" },
    context: { module: "dispositivos", tags: ["Flota Premium"] },
    fingerprint: "battery-gps2045",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Baja",
    title: "Motor encendido sin movimiento",
    body: "La unidad CAR-022 tiene el motor encendido por más de 30 minutos sin movimiento detectado en Zona Centro.",
    metadata: { unitName: "CAR-022", ruleName: "Parada prolongada sin autorización", eventType: "telemetria", recordType: "unidad", recordLabel: "CAR-022" },
    context: { module: "unidades", tags: ["Zona Centro"] },
    fingerprint: "idle-car022",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Alta",
    title: "Botón de pánico activado",
    body: "El conductor de la unidad CAR-007 ha activado el botón de pánico. Requiere atención inmediata.",
    metadata: { unitName: "CAR-007", ruleName: "Botón de pánico activado", eventType: "telemetria", recordType: "unidad", recordLabel: "CAR-007" },
    context: { module: "unidades", tags: ["Zona Sur"] },
    fingerprint: "panic-car007",
  },
  {
    type: "operativa",
    subtype: "telemetria",
    severity: "Media",
    title: "Desconexión prolongada de unidad",
    body: "La unidad TRK-009 no ha reportado señal en las últimas 2 horas. Última ubicación: Autopista México-Querétaro km 45.",
    metadata: { unitName: "TRK-009", ruleName: "Desconexión prolongada", eventType: "telemetria", recordType: "unidad", recordLabel: "TRK-009" },
    context: { module: "unidades", tags: ["Zona Norte"] },
    fingerprint: "disconnect-trk009",
  },
  {
    type: "operativa",
    subtype: "zona",
    severity: "Alta",
    title: "Acceso a zona de carga no autorizado",
    body: "La unidad VAN-008 ingresó a la zona de carga del Centro Logístico Sur fuera del horario permitido (22:45).",
    metadata: { unitName: "VAN-008", zoneName: "Centro Logístico Sur", ruleName: "Acceso a zona de carga", eventType: "zona", recordType: "unidad", recordLabel: "VAN-008" },
    context: { module: "unidades", tags: ["Zona Sur"] },
    fingerprint: "unauthorized-van008-carga",
  },
];

const RULES_SEED = [
  {
    name: "Exceso de velocidad",
    description: "Detecta cuando una unidad supera el límite de velocidad configurado.",
    type: "telemetria",
    enabled: true,
    severity: "Alta",
    responsibleEmail: "mariana.manzo@numaris.com",
    responsibleName: "Mariana Manzo",
    responsibleAvatar: "https://i.pravatar.cc/150?img=10",
    lastEventAt: new Date("2025-01-28T14:35:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Velocidad (km/h)", sensorKey: "speed", operator: "gt", operatorLabel: "es mayor a", value: "120", unit: "km/h" },
            { sensor: "Estado de movimiento", sensorKey: "movement_status", operator: "eq", operatorLabel: "es igual a", value: "En movimiento" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "custom",
      units: ["T-1-124", "T-2-125", "T-3-126", "T-4-127", "T-5-128"],
      tags: [],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Verificar velocidad del vehículo y contactar al conductor inmediatamente.",
      eventTags: ["Seguridad", "Velocidad", "Monitoreo", "Alertas", "Cumplimiento"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Conductor Alerta", "Infraccion"],
      unassignTags: ["Aprobado", "Excelente Conductor"],
    },
    actions: {
      eventMessage: "La unidad T-1-124 ha registrado exceso de velocidad en Av. Corrientes 1234, Buenos Aires a las 28/1/2025, 2:35:00 PM.",
      channels: {
        web: true,
        mobile: false,
        email: { enabled: true, recipients: ["supervisor@flota.com", "gerente@operaciones.com"], subject: "[ALERTA] Exceso de velocidad - {{unidad}}", template: "Exceso de velocidad" },
        webhook: { enabled: true, url: "https://api.miwebhook.com/alerta" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Mariana Manzo", date: "2024-01-14T18:00:00Z" },
      { type: "modified", label: "Umbrales actualizados", user: "Juan Pérez", date: "2024-03-10T12:00:00Z" },
    ],
  },
  {
    name: "Entrada a zona restringida",
    description: "Alerta cuando una unidad ingresa a una zona marcada como restringida.",
    type: "zonas",
    enabled: true,
    severity: "Alta",
    responsibleEmail: "juan.perez@numaris.com",
    responsibleName: "Juan Pérez",
    responsibleAvatar: "https://i.pravatar.cc/150?img=2",
    lastEventAt: new Date("2025-01-27T09:12:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Zona", sensorKey: "zone_id", operator: "enters", operatorLabel: "entra a", value: "zona-restringida-norte" },
            { sensor: "Tipo de zona", sensorKey: "zone_type", operator: "eq", operatorLabel: "es igual a", value: "restringida" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: ["Zona Norte"],
      advancedConfig: { geographicZone: "zona-restringida-norte", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Contactar al conductor y verificar autorización de ingreso a la zona restringida.",
      eventTags: ["Seguridad", "Zonas", "Acceso"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Acceso No Autorizado"],
      unassignTags: [],
    },
    actions: {
      eventMessage: "La unidad VAN-003 ha ingresado a zona restringida 'Norte Industrial' el 27/1/2025 a las 9:12 AM.",
      channels: {
        web: true,
        mobile: true,
        email: { enabled: true, recipients: ["seguridad@flota.com"], subject: "[ALERTA] Ingreso a zona restringida - {{unidad}}", template: "Entrada/Salida de zona" },
        webhook: { enabled: false, url: "" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Juan Pérez", date: "2024-02-01T10:00:00Z" },
    ],
  },
  {
    name: "Temperatura de carga fuera de rango",
    description: "Monitorea la temperatura de la carga y alerta cuando sale del rango permitido.",
    type: "telemetria",
    enabled: true,
    severity: "Media",
    responsibleEmail: "ana.garcia@numaris.com",
    responsibleName: "Ana García",
    responsibleAvatar: "https://i.pravatar.cc/150?img=5",
    lastEventAt: new Date("2025-01-25T16:40:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "any",
          conditions: [
            { sensor: "Temperatura de carga (°C)", sensorKey: "cargo_temp", operator: "gt", operatorLabel: "es mayor a", value: "8", unit: "°C" },
            { sensor: "Temperatura de carga (°C)", sensorKey: "cargo_temp", operator: "lt", operatorLabel: "es menor a", value: "-2", unit: "°C" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "custom",
      units: ["R-1-201", "R-2-202", "R-3-203"],
      tags: ["Refrigerado"],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "business_hours" },
    },
    configuration: {
      instructions: "Verificar el sistema de refrigeración y la cadena de frío. Notificar al cliente si la carga se ve comprometida.",
      eventTags: ["Cadena de frío", "Temperatura", "Calidad"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Alerta Temperatura"],
      unassignTags: ["Temperatura OK"],
    },
    actions: {
      eventMessage: "La unidad R-1-201 reporta temperatura de carga fuera de rango: 12°C (límite: -2°C a 8°C).",
      channels: {
        web: true,
        mobile: true,
        email: { enabled: true, recipients: ["logistica@flota.com", "calidad@operaciones.com"], subject: "[ALERTA] Temperatura de carga fuera de rango - {{unidad}}", template: "Desconexión de unidad" },
        webhook: { enabled: true, url: "https://api.miwebhook.com/cadena-frio" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Ana García", date: "2024-01-20T09:00:00Z" },
      { type: "modified", label: "Rango de temperatura ajustado", user: "Ana García", date: "2024-06-15T11:30:00Z" },
    ],
  },
  {
    name: "Parada prolongada sin autorización",
    description: "Detecta paradas no programadas que excedan el tiempo permitido.",
    type: "telemetria",
    enabled: false,
    severity: "Informativo",
    responsibleEmail: "carlos.rodriguez@numaris.com",
    responsibleName: "Carlos Rodríguez",
    responsibleAvatar: "https://i.pravatar.cc/150?img=4",
    lastEventAt: null,
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Estado de movimiento", sensorKey: "movement_status", operator: "eq", operatorLabel: "es igual a", value: "Detenido" },
            { sensor: "Duración de parada (min)", sensorKey: "stop_duration", operator: "gt", operatorLabel: "es mayor a", value: "30", unit: "min" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: [],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "business_hours" },
    },
    configuration: {
      instructions: "Verificar si la parada fue autorizada. Registrar en bitácora.",
      eventTags: ["Operaciones", "Paradas"],
      closureMode: "auto",
      closureRequiresNote: false,
      assignTags: ["Parada No Autorizada"],
      unassignTags: [],
    },
    actions: {
      eventMessage: "La unidad ha permanecido detenida por más de 30 minutos sin autorización registrada.",
      channels: {
        web: true,
        mobile: false,
        email: { enabled: false, recipients: [], subject: "" },
        webhook: { enabled: false, url: "" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Carlos Rodríguez", date: "2024-03-05T14:00:00Z" },
      { type: "disabled", label: "Regla desactivada", user: "Carlos Rodríguez", date: "2024-08-20T10:00:00Z" },
    ],
  },
  {
    name: "Botón de pánico activado",
    description: "Alerta inmediata cuando un conductor activa el botón de pánico.",
    type: "telemetria",
    enabled: true,
    severity: "Alta",
    responsibleEmail: "seguridad@numaris.com",
    responsibleName: "Centro de Seguridad",
    responsibleAvatar: "https://i.pravatar.cc/150?img=12",
    lastEventAt: new Date("2025-01-20T22:15:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Botón de pánico", sensorKey: "panic_button", operator: "eq", operatorLabel: "es igual a", value: "Activado" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: [],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "EMERGENCIA: Contactar inmediatamente al conductor y a las autoridades. Activar protocolo de seguridad.",
      eventTags: ["Emergencia", "Seguridad", "Pánico"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Emergencia Activa"],
      unassignTags: [],
    },
    actions: {
      eventMessage: "¡EMERGENCIA! Botón de pánico activado. Ubicación última conocida reportada.",
      channels: {
        web: true,
        mobile: true,
        email: { enabled: true, recipients: ["seguridad@numaris.com", "emergencias@flota.com"], subject: "[EMERGENCIA] Botón de pánico activado", template: "Exceso de velocidad" },
        webhook: { enabled: true, url: "https://api.miwebhook.com/emergencia" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Centro de Seguridad", date: "2024-01-10T08:00:00Z" },
    ],
  },
  {
    name: "Desconexión prolongada",
    description: "Alerta cuando un dispositivo no reporta datos por un período extendido.",
    type: "telemetria",
    enabled: true,
    severity: "Media",
    responsibleEmail: "logistica@numaris.com",
    responsibleName: "Equipo de Logística",
    responsibleAvatar: "https://i.pravatar.cc/150?img=8",
    lastEventAt: new Date("2025-01-26T07:30:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Tiempo sin reporte (min)", sensorKey: "last_report_minutes", operator: "gt", operatorLabel: "es mayor a", value: "120", unit: "min" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: [],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Verificar estado del dispositivo GPS. Contactar al conductor para confirmar estado del vehículo.",
      eventTags: ["Conectividad", "GPS", "Mantenimiento"],
      closureMode: "auto",
      closureRequiresNote: false,
      assignTags: ["Sin Conexión"],
      unassignTags: ["Conectado"],
    },
    actions: {
      eventMessage: "El dispositivo no ha reportado datos en más de 2 horas.",
      channels: {
        web: true,
        mobile: false,
        email: { enabled: true, recipients: ["soporte@numaris.com"], subject: "[ALERTA] Desconexión prolongada de dispositivo - {{unidad}}", template: "Desconexión de unidad" },
        webhook: { enabled: false, url: "" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Equipo de Logística", date: "2024-02-15T09:00:00Z" },
      { type: "modified", label: "Tiempo de umbral ajustado", user: "Ana García", date: "2024-05-10T14:00:00Z" },
    ],
  },
  {
    name: "Salida de perímetro de operación",
    description: "Detecta cuando una unidad abandona su zona de operación asignada.",
    type: "zonas",
    enabled: true,
    severity: "Media",
    responsibleEmail: "ana.garcia@numaris.com",
    responsibleName: "Ana García",
    responsibleAvatar: "https://i.pravatar.cc/150?img=5",
    lastEventAt: new Date("2025-01-24T11:20:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Zona", sensorKey: "zone_id", operator: "exits", operatorLabel: "sale de", value: "perimetro-operacion" },
            { sensor: "Tipo de zona", sensorKey: "zone_type", operator: "eq", operatorLabel: "es igual a", value: "operacion" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "custom",
      units: ["T-1-124", "T-2-125", "VAN-003"],
      tags: ["Zona Norte", "Zona Sur"],
      advancedConfig: { geographicZone: "perimetro-operacion", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Contactar al conductor para verificar motivo de salida del perímetro.",
      eventTags: ["Zonas", "Perímetro", "Operaciones"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Fuera de Perímetro"],
      unassignTags: ["En Ruta"],
    },
    actions: {
      eventMessage: "La unidad T-1-124 ha salido del perímetro de operación asignado.",
      channels: {
        web: true,
        mobile: true,
        email: { enabled: true, recipients: ["operaciones@flota.com"], subject: "[ALERTA] Salida de perímetro de operación - {{unidad}}", template: "Entrada/Salida de zona" },
        webhook: { enabled: false, url: "" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Ana García", date: "2024-04-01T10:00:00Z" },
    ],
  },
  {
    name: "Acceso a zona de carga",
    description: "Registra cuando una unidad ingresa a una zona de carga/descarga designada.",
    type: "zonas",
    enabled: true,
    severity: "Alta",
    responsibleEmail: "carlos.rodriguez@numaris.com",
    responsibleName: "Carlos Rodríguez",
    responsibleAvatar: "https://i.pravatar.cc/150?img=4",
    lastEventAt: new Date("2025-01-29T06:45:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Zona", sensorKey: "zone_id", operator: "enters", operatorLabel: "entra a", value: "zona-carga-principal" },
            { sensor: "Tipo de zona", sensorKey: "zone_type", operator: "eq", operatorLabel: "es igual a", value: "carga" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "custom",
      units: ["T-1-124", "T-2-125", "T-3-126", "R-1-201", "R-2-202"],
      tags: ["Carga"],
      advancedConfig: { geographicZone: "zona-carga-principal", eventGeneration: "when_conditions_met", ruleActivation: "business_hours" },
    },
    configuration: {
      instructions: "Registrar hora de llegada y asignar bahía de carga disponible.",
      eventTags: ["Carga", "Logística", "Operaciones"],
      closureMode: "auto",
      closureRequiresNote: false,
      assignTags: ["En Zona de Carga"],
      unassignTags: ["En Tránsito"],
    },
    actions: {
      eventMessage: "La unidad T-1-124 ha ingresado a la zona de carga principal.",
      channels: {
        web: true,
        mobile: false,
        email: { enabled: false, recipients: [], subject: "" },
        webhook: { enabled: true, url: "https://api.miwebhook.com/zona-carga" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Carlos Rodríguez", date: "2024-05-10T08:00:00Z" },
      { type: "modified", label: "Unidades actualizadas", user: "Carlos Rodríguez", date: "2024-09-01T15:00:00Z" },
    ],
  },
  {
    name: "Entrada no autorizada a base",
    description: "Alerta cuando una unidad no registrada ingresa a la base de operaciones.",
    type: "zonas",
    enabled: true,
    severity: "Media",
    responsibleEmail: "juan.perez@numaris.com",
    responsibleName: "Juan Pérez",
    responsibleAvatar: "https://i.pravatar.cc/150?img=2",
    lastEventAt: new Date("2025-01-22T03:10:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Zona", sensorKey: "zone_id", operator: "enters", operatorLabel: "entra a", value: "base-operaciones" },
            { sensor: "Autorización", sensorKey: "authorized", operator: "eq", operatorLabel: "es igual a", value: "No" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: [],
      advancedConfig: { geographicZone: "base-operaciones", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Verificar identidad del vehículo. Si no está autorizado, notificar a seguridad.",
      eventTags: ["Seguridad", "Base", "Acceso"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Acceso No Autorizado"],
      unassignTags: [],
    },
    actions: {
      eventMessage: "Unidad no autorizada detectada ingresando a la base de operaciones.",
      channels: {
        web: true,
        mobile: true,
        email: { enabled: true, recipients: ["seguridad@numaris.com", "juan.perez@numaris.com"], subject: "[SEGURIDAD] Entrada no autorizada a base", template: "Entrada/Salida de zona" },
        webhook: { enabled: true, url: "https://api.miwebhook.com/seguridad" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Juan Pérez", date: "2024-01-18T16:00:00Z" },
      { type: "modified", label: "Canales de notificación actualizados", user: "Juan Pérez", date: "2024-07-22T09:30:00Z" },
    ],
  },
  {
    name: "Consumo de combustible anómalo",
    description: "Detecta patrones inusuales en el consumo de combustible que podrían indicar fugas o robo.",
    type: "telemetria",
    enabled: true,
    severity: "Media",
    responsibleEmail: "logistica@numaris.com",
    responsibleName: "Equipo de Logística",
    responsibleAvatar: "https://i.pravatar.cc/150?img=8",
    lastEventAt: new Date("2025-01-23T13:55:00Z"),
    parameters: {
      conditionGroups: [
        {
          logic: "all",
          conditions: [
            { sensor: "Consumo de combustible (L/100km)", sensorKey: "fuel_consumption", operator: "gt", operatorLabel: "es mayor a", value: "25", unit: "L/100km" },
            { sensor: "Estado de movimiento", sensorKey: "movement_status", operator: "eq", operatorLabel: "es igual a", value: "En movimiento" },
          ],
        },
      ],
      groupsLogic: "all",
      unitScope: "all",
      units: [],
      tags: [],
      advancedConfig: { geographicZone: "anywhere", eventGeneration: "when_conditions_met", ruleActivation: "always" },
    },
    configuration: {
      instructions: "Revisar historial de consumo y comparar con promedios. Programar inspección si persiste.",
      eventTags: ["Combustible", "Mantenimiento", "Costos"],
      closureMode: "manual",
      closureRequiresNote: true,
      assignTags: ["Consumo Anómalo"],
      unassignTags: ["Consumo Normal"],
    },
    actions: {
      eventMessage: "Se ha detectado un consumo de combustible anómalo en la unidad.",
      channels: {
        web: true,
        mobile: false,
        email: { enabled: true, recipients: ["logistica@numaris.com", "mantenimiento@flota.com"], subject: "[ALERTA] Consumo de combustible anómalo - {{unidad}}", template: "Alerta de kilometraje" },
        webhook: { enabled: false, url: "" },
      },
    },
    history: [
      { type: "created", label: "Regla creada", user: "Equipo de Logística", date: "2024-06-01T10:00:00Z" },
    ],
  },
];

async function seedNotificationDataIfEmpty() {
  try {
    const existingTemplates = await storage.listNotificationTemplates();
    if (existingTemplates.length === 0) {
      console.log('  🌱 Seeding notification templates/webhooks/event rules...');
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
    } else {
      console.log('  ✅ Notification templates already exist');
    }

    const existingNotifs = await storage.listNotifications();
    if (existingNotifs.length === 0) {
      console.log('  🌱 Seeding demo notifications...');
      const existingRules = await storage.listRules();
      const ruleIdMap: Record<string, string> = {};
      for (const r of existingRules) {
        ruleIdMap[r.name] = r.id;
      }

      const existingUnits = await storage.listUnits();
      const unitIdMap: Record<string, string> = {};
      for (const u of existingUnits) {
        unitIdMap[u.name] = u.id;
      }

      const existingDevices = await storage.listDevices();
      const deviceIdMap: Record<string, string> = {};
      for (const d of existingDevices) {
        deviceIdMap[d.identifier] = d.id;
      }

      const existingZones = await storage.listZones();
      const zoneIdMap: Record<string, string> = {};
      for (const z of existingZones) {
        zoneIdMap[z.name] = z.id;
      }

      const unitToDevice: Record<string, string> = {};
      for (const unit of UNITS_SEED) {
        if (unit.deviceId) {
          unitToDevice[unit.name] = unit.deviceId;
        }
      }

      const users = await storage.listUsers();
      if (users.length > 0) {
        for (const notifTemplate of DEMO_NOTIFICATIONS) {
          try {
            const notif = { ...notifTemplate, metadata: { ...notifTemplate.metadata } as Record<string, any> };
            if (notif.metadata.ruleName && ruleIdMap[notif.metadata.ruleName]) {
              notif.metadata.ruleId = ruleIdMap[notif.metadata.ruleName];
            }
            if (notif.metadata.unitName && unitIdMap[notif.metadata.unitName]) {
              notif.metadata.unitId = unitIdMap[notif.metadata.unitName];
            }
            if (notif.metadata.deviceName && deviceIdMap[notif.metadata.deviceName]) {
              notif.metadata.deviceId = deviceIdMap[notif.metadata.deviceName];
            }
            if (notif.metadata.zoneName && zoneIdMap[notif.metadata.zoneName]) {
              notif.metadata.zoneId = zoneIdMap[notif.metadata.zoneName];
            }
            if (notif.metadata.unitName && !notif.metadata.deviceName) {
              const deviceIdentifier = unitToDevice[notif.metadata.unitName];
              if (deviceIdentifier) {
                notif.metadata.deviceName = deviceIdentifier;
                if (deviceIdMap[deviceIdentifier]) {
                  notif.metadata.deviceId = deviceIdMap[deviceIdentifier];
                }
              }
            }
            if (notif.context && (notif.context as any).module) {
              const ctx = notif.context as any;
              if (ctx.module === 'unidades' && notif.metadata.unitName && unitIdMap[notif.metadata.unitName]) {
                ctx.entityId = unitIdMap[notif.metadata.unitName];
              } else if (ctx.module === 'dispositivos' && notif.metadata.deviceName && deviceIdMap[notif.metadata.deviceName]) {
                ctx.entityId = deviceIdMap[notif.metadata.deviceName];
              } else if (ctx.module === 'zonas' && notif.metadata.zoneName && zoneIdMap[notif.metadata.zoneName]) {
                ctx.entityId = zoneIdMap[notif.metadata.zoneName];
              }
            }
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
    } else {
      console.log('  ✅ Notifications already exist');
    }

    console.log('  ✅ Notification seed completed!');
  } catch (error) {
    console.error('  ❌ Notification seed error:', error);
  }
}

const UNITS_SEED = [
  { name: 'T-1-124', description: 'Tractocamión Kenworth T680', type: 'vehicle', plates: 'ABC-123', vin: '1XKYD49X0EJ394567', deviceId: 'GPS-2041', tags: ['Zona Norte', 'Flota Premium'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'T-2-125', description: 'Tractocamión Freightliner Cascadia', type: 'vehicle', plates: 'DEF-456', vin: '3AKJHHDR5FSGX1234', deviceId: 'GPS-2042', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { name: 'R-1-201', description: 'Camión refrigerado Hino 500', type: 'vehicle', plates: 'GHI-789', vin: 'JHDGH1J35EXX12345', deviceId: 'GPS-2043', tags: ['Cadena de frío', 'Refrigerado'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'VAN-003', description: 'Van de reparto Mercedes Sprinter', type: 'vehicle', plates: 'JKL-012', vin: 'WDB9066331S789012', deviceId: 'GPS-2044', tags: ['Zona Norte', 'Flota Premium'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { name: 'CAR-007', description: 'Vehículo utilitario Toyota Hilux', type: 'vehicle', plates: 'MNO-345', vin: 'JTFDE4B18C1234567', deviceId: 'GPS-2045', tags: ['Zona Sur'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { name: 'TRK-009', description: 'Camión de carga International ProStar', type: 'vehicle', plates: 'PQR-678', vin: '2HSCUAPR78C123456', deviceId: 'GPS-2046', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'R-2-202', description: 'Camión refrigerado Isuzu FVR', type: 'vehicle', plates: 'STU-901', vin: 'JALFVR34EX7654321', deviceId: 'GPS-2047', tags: ['Cadena de frío', 'Refrigerado'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { name: 'VAN-008', description: 'Van de carga Ford Transit', type: 'vehicle', plates: 'VWX-234', vin: '1FTBW2CM5HKA12345', deviceId: 'GPS-2048', tags: ['Zona Sur', 'Carga'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { name: 'T-3-126', description: 'Tractocamión Volvo VNL 760', type: 'vehicle', plates: 'YZA-567', vin: '4V4NC9EH5EN123456', deviceId: 'GPS-2049', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'CAR-022', description: 'Sedan corporativo Nissan Sentra', type: 'vehicle', plates: 'BCD-890', vin: '3N1AB7AP5GL654321', deviceId: 'GPS-2050', tags: ['Zona Centro'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { name: 'TRK-015', description: 'Camión de carga Kenworth T370', type: 'vehicle', plates: 'EFG-123', vin: '2NKHHN6X89M123456', deviceId: 'GPS-2051', tags: ['Flota Premium'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'R-3-203', description: 'Camión refrigerado Mitsubishi Canter', type: 'vehicle', plates: 'HIJ-456', vin: 'FE84DC6SLEP987654', deviceId: 'GPS-2052', tags: ['Cadena de frío', 'Refrigerado'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'TRK-001', description: 'Camión de carga Freightliner M2 106', type: 'vehicle', plates: 'KLM-789', vin: '1FVACWDT3HHAB1234', deviceId: 'GPS-2053', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'T-4-127', description: 'Tractocamión Peterbilt 579', type: 'vehicle', plates: 'NOP-012', vin: '2NP2HN0X0FM123456', deviceId: 'GPS-2054', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'T-5-128', description: 'Tractocamión International LT625', type: 'vehicle', plates: 'QRS-345', vin: '3HSDJAPR4CN123456', deviceId: 'GPS-2055', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
];

const DEVICES_SEED = [
  { identifier: 'GPS-2041', name: 'GPS Tracker Pro T-1-124', description: 'Dispositivo GPS principal de T-1-124', manufacturer: 'Queclink', model: 'GV300', phone: '+52 81 1234 5001', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2042', name: 'GPS Tracker Pro T-2-125', description: 'Dispositivo GPS principal de T-2-125', manufacturer: 'Queclink', model: 'GV300', phone: '+52 81 1234 5002', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { identifier: 'GPS-2043', name: 'GPS Tracker Cold R-1-201', description: 'Dispositivo GPS con sensor de temperatura', manufacturer: 'CalAmp', model: 'LMU-3640', phone: '+52 81 1234 5003', status: 'active', tags: ['Cadena de frío'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2044', name: 'GPS Tracker VAN-003', description: 'Dispositivo GPS para van de reparto', manufacturer: 'Teltonika', model: 'FMB920', phone: '+52 81 1234 5004', status: 'active', tags: ['Zona Norte'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { identifier: 'GPS-2045', name: 'GPS Tracker CAR-007', description: 'Dispositivo GPS para vehículo utilitario', manufacturer: 'Teltonika', model: 'FMB120', phone: '+52 81 1234 5005', status: 'active', tags: ['Zona Sur'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { identifier: 'GPS-2046', name: 'GPS Tracker TRK-009', description: 'Dispositivo GPS para camión de carga', manufacturer: 'Queclink', model: 'GV500', phone: '+52 81 1234 5006', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2047', name: 'GPS Tracker Cold R-2-202', description: 'Dispositivo GPS con sensor de temperatura', manufacturer: 'CalAmp', model: 'LMU-3640', phone: '+52 81 1234 5007', status: 'active', tags: ['Cadena de frío'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { identifier: 'GPS-2048', name: 'GPS Tracker VAN-008', description: 'Dispositivo GPS para van de carga', manufacturer: 'Teltonika', model: 'FMB920', phone: '+52 81 1234 5008', status: 'active', tags: ['Zona Sur'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { identifier: 'GPS-2049', name: 'GPS Tracker T-3-126', description: 'Dispositivo GPS principal de T-3-126', manufacturer: 'Queclink', model: 'GV300', phone: '+52 81 1234 5009', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2050', name: 'GPS Tracker CAR-022', description: 'Dispositivo GPS para sedan corporativo', manufacturer: 'Teltonika', model: 'FMB120', phone: '+52 81 1234 5010', status: 'active', tags: ['Zona Centro'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { identifier: 'GPS-2051', name: 'GPS Tracker TRK-015', description: 'Dispositivo GPS para camión de carga', manufacturer: 'Queclink', model: 'GV500', phone: '+52 81 1234 5011', status: 'active', tags: ['Flota Premium'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2052', name: 'GPS Tracker Cold R-3-203', description: 'Dispositivo GPS con sensor de temperatura', manufacturer: 'CalAmp', model: 'LMU-3640', phone: '+52 81 1234 5012', status: 'active', tags: ['Cadena de frío'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2053', name: 'GPS Tracker TRK-001', description: 'Dispositivo GPS para camión de carga', manufacturer: 'Queclink', model: 'GV500', phone: '+52 81 1234 5013', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2054', name: 'GPS Tracker T-4-127', description: 'Dispositivo GPS principal de T-4-127', manufacturer: 'Queclink', model: 'GV300', phone: '+52 81 1234 5014', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { identifier: 'GPS-2055', name: 'GPS Tracker T-5-128', description: 'Dispositivo GPS principal de T-5-128', manufacturer: 'Queclink', model: 'GV300', phone: '+52 81 1234 5015', status: 'active', tags: ['Zona Norte'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
];

const ZONES_SEED = [
  { name: 'Planta Norte', description: 'Planta de producción zona norte, Monterrey', coordinates: [{ lat: 25.7506, lng: -100.3204 }, { lat: 25.7520, lng: -100.3204 }, { lat: 25.7520, lng: -100.3180 }, { lat: 25.7506, lng: -100.3180 }], zoneType: 'polygon', tags: ['Zona Norte', 'Producción'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'Centro de distribución Norte', description: 'Centro logístico de distribución, zona norte industrial', coordinates: [{ lat: 25.7800, lng: -100.3500 }, { lat: 25.7820, lng: -100.3500 }, { lat: 25.7820, lng: -100.3470 }, { lat: 25.7800, lng: -100.3470 }], zoneType: 'polygon', tags: ['Zona Norte', 'Distribución'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { name: 'Centro Logístico Sur', description: 'Centro de carga y descarga zona sur, CDMX', coordinates: [{ lat: 19.3600, lng: -99.1700 }, { lat: 19.3620, lng: -99.1700 }, { lat: 19.3620, lng: -99.1680 }, { lat: 19.3600, lng: -99.1680 }], zoneType: 'polygon', tags: ['Zona Sur', 'Carga'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
  { name: 'Zona Restringida Norte Industrial', description: 'Área restringida zona industrial norte, acceso controlado', coordinates: [{ lat: 25.7600, lng: -100.3100 }, { lat: 25.7630, lng: -100.3100 }, { lat: 25.7630, lng: -100.3060 }, { lat: 25.7600, lng: -100.3060 }], zoneType: 'polygon', tags: ['Zona Norte', 'Seguridad', 'Restringida'], createdBy: 'juan.perez@empresa.com', modifiedBy: 'juan.perez@empresa.com' },
  { name: 'Base de Operaciones Central', description: 'Base principal de operaciones y estacionamiento de flota', coordinates: { lat: 25.6866, lng: -100.3161 }, zoneType: 'circle', radius: 500, tags: ['Base', 'Operaciones'], createdBy: 'ana.lopez@empresa.com', modifiedBy: 'ana.lopez@empresa.com' },
  { name: 'Zona de Carga Principal', description: 'Área designada para carga y descarga de mercancía', coordinates: [{ lat: 25.6900, lng: -100.3200 }, { lat: 25.6920, lng: -100.3200 }, { lat: 25.6920, lng: -100.3170 }, { lat: 25.6900, lng: -100.3170 }], zoneType: 'polygon', tags: ['Carga', 'Logística'], createdBy: 'carlos.rodriguez@empresa.com', modifiedBy: 'carlos.rodriguez@empresa.com' },
];

async function seedUnitsDevicesZonesIfEmpty() {
  try {
    const existingUnits = await storage.listUnits();
    if (existingUnits.length > 0) {
      console.log('  ✅ Units/Devices/Zones data already exists');
      return;
    }

    console.log('  🌱 Seeding units, devices, and zones...');

    for (const device of DEVICES_SEED) {
      try {
        await storage.createDevice(device);
        console.log(`    ✓ Created device: ${device.identifier}`);
      } catch (error) {
        console.error(`    ✗ Error creating device ${device.identifier}:`, error);
      }
    }

    for (const unit of UNITS_SEED) {
      try {
        await storage.createUnit(unit);
        console.log(`    ✓ Created unit: ${unit.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating unit ${unit.name}:`, error);
      }
    }

    for (const zone of ZONES_SEED) {
      try {
        await storage.createZone(zone);
        console.log(`    ✓ Created zone: ${zone.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating zone ${zone.name}:`, error);
      }
    }

    console.log('  ✅ Units/Devices/Zones seed completed!');
  } catch (error) {
    console.error('  ❌ Units/Devices/Zones seed error:', error);
  }
}

async function seedCustomModulesIfEmpty() {
  try {
    const existingModules = await storage.listCustomModules();
    if (existingModules.length > 0) {
      console.log('  ✅ Custom modules data already exists');
      return;
    }

    console.log('  🌱 Seeding custom modules...');

    const conductoresModule = await storage.createCustomModule({
      moduleName: 'Conductores',
      recordName: 'Conductor',
      icon: 'Users',
      description: 'Gestión de conductores de la flota vehicular',
      active: true,
      status: 'ACTIVE',
      createdBy: 'ana.lopez@empresa.com',
    });
    console.log(`    ✓ Created module: Conductores (${conductoresModule.id})`);

    for (const tag of CONDUCTORES_TAGS) {
      try {
        await storage.createTagDefinition({ ...tag, moduleId: conductoresModule.id });
        console.log(`    ✓ Created tag: ${tag.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating tag ${tag.name}:`, error);
      }
    }

    const template = await storage.createModuleTemplate({
      moduleId: conductoresModule.id,
      name: 'Predeterminada',
      isActive: true,
      fields: CONDUCTORES_FIELDS,
      sections: [{
        id: 'section-info-general',
        title: 'Información general',
        order: 0,
        fields: CONDUCTORES_FIELDS.map(f => f.id),
      }],
      createdBy: 'ana.lopez@empresa.com',
    });
    console.log(`    ✓ Created template: Predeterminada (${template.id})`);

    for (const record of CONDUCTORES_RECORDS) {
      try {
        await storage.createModuleRecord({
          moduleId: conductoresModule.id,
          templateId: template.id,
          values: record.values,
          tags: record.tags,
          createdBy: 'ana.lopez@empresa.com',
        });
        console.log(`    ✓ Created record: ${record.values.sys_name_id}`);
      } catch (error) {
        console.error(`    ✗ Error creating record:`, error);
      }
    }

    console.log('  ✅ Custom modules seed completed!');
  } catch (error) {
    console.error('  ❌ Custom modules seed error:', error);
  }
}

const CONDUCTORES_TAGS = [
  { name: 'General', color: '#1890ff', isActive: true },
  { name: 'VIP', color: '#722ed1', isActive: true },
];

const CONDUCTORES_FIELDS = [
  { id: 'field-nombre', label: 'Nombre completo', key: 'nombre', type: 'text', required: true, settings: {} },
  { id: 'field-telefono', label: 'Teléfono', key: 'telefono', type: 'phone', required: false, settings: {} },
  { id: 'field-email', label: 'Email', key: 'email', type: 'email', required: false, settings: {} },
  { id: 'field-licencia', label: 'Licencia', key: 'licencia', type: 'text', required: true, settings: {} },
  { id: 'field-tipo-licencia', label: 'Tipo de licencia', key: 'tipo_licencia', type: 'select', required: false, settings: { options: ['Federal', 'Estatal', 'Internacional'] } },
];

const CONDUCTORES_RECORDS = [
  {
    values: {
      sys_name_id: 'Carlos Méndez',
      nombre: 'Carlos Méndez',
      telefono: '+52 55 1234 5678',
      email: 'carlos.mendez@empresa.com',
      licencia: 'LIC-2024-001',
      tipo_licencia: 'Federal',
    },
    tags: ['General'],
  },
  {
    values: {
      sys_name_id: 'Ana Rivera',
      nombre: 'Ana Rivera',
      telefono: '+52 55 9876 5432',
      email: 'ana.rivera@empresa.com',
      licencia: 'LIC-2024-002',
      tipo_licencia: 'Federal',
    },
    tags: ['VIP'],
  },
  {
    values: {
      sys_name_id: 'Roberto Hernández',
      nombre: 'Roberto Hernández',
      telefono: '+52 55 5555 1234',
      email: 'roberto.hernandez@empresa.com',
      licencia: 'LIC-2024-003',
      tipo_licencia: 'Estatal',
    },
    tags: ['General'],
  },
  {
    values: {
      sys_name_id: 'Laura Domínguez',
      nombre: 'Laura Domínguez',
      telefono: '+52 55 4444 5678',
      email: 'laura.dominguez@empresa.com',
      licencia: 'LIC-2024-004',
      tipo_licencia: 'Federal',
    },
    tags: ['General'],
  },
  {
    values: {
      sys_name_id: 'Miguel Ángel Torres',
      nombre: 'Miguel Ángel Torres',
      telefono: '+52 55 3333 9012',
      email: 'miguel.torres@empresa.com',
      licencia: 'LIC-2024-005',
      tipo_licencia: 'Internacional',
    },
    tags: ['VIP'],
  },
];

async function seedRulesIfEmpty() {
  try {
    const existingRules = await storage.listRules();
    if (existingRules.length > 0) {
      console.log('  ✅ Rules data already exists');
      return;
    }

    console.log('  🌱 Seeding rules data...');

    for (const rule of RULES_SEED) {
      try {
        await storage.createRule(rule);
        console.log(`    ✓ Created rule: ${rule.name}`);
      } catch (error) {
        console.error(`    ✗ Error creating rule ${rule.name}:`, error);
      }
    }

    console.log('  ✅ Rules seed completed!');
  } catch (error) {
    console.error('  ❌ Rules seed error:', error);
  }
}
