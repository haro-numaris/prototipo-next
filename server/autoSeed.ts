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
      console.log('✅ Database already has data, skipping auto-seed');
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

    console.log('✅ Auto-seed completed!');
  } catch (error) {
    console.error('❌ Auto-seed error:', error);
  }
}
