const EVENT_NAME_TO_ID: Record<string, string> = {
  'Exceso de velocidad': 'evt-1',
  'Entrada a zona restringida': 'evt-2',
  'Entrada a geocerca': 'evt-2',
  'Salida de geocerca': 'evt-2',
  'Salida de perímetro': 'evt-2',
  'Acceso a zona de carga': 'evt-2',
  'Temperatura de carga crítica': 'evt-3',
  'Temperatura alta en contenedor': 'evt-3',
  'Parada prolongada sin autorización': 'evt-5',
  'Motor encendido sin movimiento': 'evt-5',
  'Botón de pánico activado': 'evt-6',
  'Desconexión prolongada': 'evt-8',
  'Desconexión prolongada de unidad': 'evt-8',
  'Batería baja en dispositivo GPS': 'evt-8',
  'Mantenimiento preventivo programado': 'evt-9',
  'Actualización de firmware disponible': 'evt-9',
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

  for (const [key, id] of Object.entries(EVENT_NAME_TO_ID)) {
    if (notification.title.toLowerCase().includes(key.toLowerCase())) {
      return `/eventos/${id}`;
    }
  }

  if (eventType === 'telemetria' || eventType === 'zona') {
    const ruleName = notification.metadata?.ruleName;
    if (ruleName) {
      const ruleMatch = RULE_NAME_TO_EVENT_ID[ruleName];
      if (ruleMatch) return `/eventos/${ruleMatch}`;
    }
    return `/eventos/evt-1`;
  }

  if (eventType === 'sistema') {
    return `/eventos/evt-9`;
  }

  if (eventType === 'reporte') {
    return '/reportes/rpt-1';
  }

  return `/eventos/evt-1`;
}
