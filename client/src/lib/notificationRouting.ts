const EVENT_NAME_TO_ID: Record<string, string> = {
  'Exceso de velocidad': 'evt-1',
  'Entrada a zona restringida': 'evt-2',
  'Temperatura de carga crítica': 'evt-3',
  'Parada prolongada sin autorización': 'evt-5',
  'Botón de pánico activado': 'evt-6',
  'Desconexión prolongada': 'evt-8',
  'Entrada a geocerca': 'evt-2',
  'Salida de perímetro': 'evt-2',
  'Temperatura alta en contenedor': 'evt-3',
  'Acceso a zona de carga': 'evt-2',
  'Mantenimiento preventivo programado': 'evt-9',
  'Motor encendido sin movimiento': 'evt-5',
  'Batería baja en dispositivo GPS': 'evt-8',
  'Desconexión prolongada de unidad': 'evt-8',
};

const RULE_NAME_TO_EVENT_ID: Record<string, string> = {
  'Exceso de velocidad': 'evt-1',
  'Entrada a zona restringida': 'evt-2',
  'Temperatura de carga fuera de rango': 'evt-3',
  'Parada prolongada sin autorización': 'evt-5',
  'Botón de pánico activado': 'evt-6',
  'Desconexión prolongada': 'evt-8',
  'Salida de perímetro de operación': 'evt-2',
  'Acceso a zona de carga': 'evt-2',
};

export function getNotificationTargetRoute(notification: {
  id: string;
  title: string;
  metadata?: any;
}): string {
  const eventType = notification.metadata?.eventType;
  const recordType = notification.metadata?.recordType;

  const titleMatch = EVENT_NAME_TO_ID[notification.title];
  if (titleMatch) return `/eventos/${titleMatch}`;

  if (eventType === 'telemetria' || eventType === 'zona') {
    const ruleName = notification.metadata?.ruleName;
    if (ruleName) {
      const ruleMatch = RULE_NAME_TO_EVENT_ID[ruleName];
      if (ruleMatch) return `/eventos/${ruleMatch}`;
    }

    for (const [key, id] of Object.entries(EVENT_NAME_TO_ID)) {
      if (notification.title.toLowerCase().includes(key.toLowerCase())) {
        return `/eventos/${id}`;
      }
    }

    return `/eventos/evt-1`;
  }

  if (recordType === 'unidad' && eventType === 'sistema') {
    return `/eventos/evt-9`;
  }

  if (eventType === 'reporte') {
    return '/reportes/rpt-1';
  }

  return `/notificaciones/${notification.id}`;
}
