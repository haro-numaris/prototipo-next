import { storage } from "./storage";
import bcrypt from "bcryptjs";

const SYSTEM_PROFILES = [
  {
    id: 'sys-owner',
    name: 'Owner',
    description: 'Dueño de la cuenta. Acceso total e irrestricto.',
    type: 'system' as const,
    status: 'active' as const,
    permissions: [],
  },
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

async function seed() {
  console.log('🌱 Starting database seed...');

  // Create system profiles
  console.log('Creating system profiles...');
  for (const profile of SYSTEM_PROFILES) {
    try {
      const existing = await storage.getProfile(profile.id);
      if (!existing) {
        await storage.createProfile(profile);
        console.log(`  ✓ Created profile: ${profile.name}`);
      } else {
        console.log(`  ⊘ Profile already exists: ${profile.name}`);
      }
    } catch (error) {
      console.error(`  ✗ Error creating profile ${profile.name}:`, error);
    }
  }

  // Create sample access scopes
  console.log('Creating access scopes...');
  for (const scope of SAMPLE_SCOPES) {
    try {
      const existing = await storage.getAccessScope(scope.id);
      if (!existing) {
        await storage.createAccessScope(scope);
        console.log(`  ✓ Created scope: ${scope.name}`);
      } else {
        console.log(`  ⊘ Scope already exists: ${scope.name}`);
      }
    } catch (error) {
      console.error(`  ✗ Error creating scope ${scope.name}:`, error);
    }
  }

  // Create demo users
  console.log('Creating demo users...');
  
  const demoUsers = [
    {
      name: 'Ana López',
      email: 'ana.lopez@empresa.com',
      password: 'password123',
      profileId: 'sys-owner',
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
      profileId: 'sys-admin',
      status: 'active',
      visibilityScope: 'full',
      tags: [],
      avatar: 'https://i.pravatar.cc/150?img=2',
    },
    {
      name: 'María González',
      email: 'maria.gonzalez@empresa.com',
      password: 'password123',
      profileId: 'sys-config',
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
      const existing = await storage.getUserByEmail(userData.email);
      if (!existing) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        await storage.createUser({
          ...userData,
          password: hashedPassword,
        });
        console.log(`  ✓ Created user: ${userData.name} (${userData.email})`);
      } else {
        console.log(`  ⊘ User already exists: ${userData.name}`);
      }
    } catch (error) {
      console.error(`  ✗ Error creating user ${userData.name}:`, error);
    }
  }

  console.log('✅ Database seed completed!');
  console.log('\n📝 You can login with:');
  console.log('   Email: ana.lopez@empresa.com');
  console.log('   Password: password123');
  
  process.exit(0);
}

seed().catch((error) => {
  console.error('❌ Seed failed:', error);
  process.exit(1);
});
