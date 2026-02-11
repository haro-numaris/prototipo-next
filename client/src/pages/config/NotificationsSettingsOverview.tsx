import React, { useState } from 'react';
import { Typography, Switch, Select, TimePicker, Checkbox, Radio, Button, message } from 'antd';
import {
  BellOutlined, MailOutlined, MobileOutlined, DesktopOutlined,
  ClockCircleOutlined, EyeOutlined, LockOutlined, FileTextOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  pushMinSeverity: string;
  emailMinSeverity: string;
  dedupeEnabled: boolean;
  cooldownMinutes: number;
  showOccurrenceCounter: boolean;
  dedupeMode: 'first_only' | 'first_and_last';
  quietHoursEnabled: boolean;
  quietHoursFrom: string;
  quietHoursTo: string;
  quietHoursDays: string[];
  quietHoursChannels: string[];
  openDetailMarksRead: boolean;
  showUnreadOnly: boolean;
  defaultOrder: string;
  hideRestrictedDetails: boolean;
  warnPushLength: boolean;
  warnEmailSubjectLength: boolean;
}

const defaultPreferences: NotificationPreferences = {
  pushEnabled: true,
  emailEnabled: true,
  pushMinSeverity: 'media',
  emailMinSeverity: 'baja',
  dedupeEnabled: true,
  cooldownMinutes: 5,
  showOccurrenceCounter: true,
  dedupeMode: 'first_only',
  quietHoursEnabled: false,
  quietHoursFrom: '22:00',
  quietHoursTo: '07:00',
  quietHoursDays: ['L', 'M', 'X', 'J', 'V'],
  quietHoursChannels: ['push', 'email'],
  openDetailMarksRead: true,
  showUnreadOnly: false,
  defaultOrder: 'recent',
  hideRestrictedDetails: true,
  warnPushLength: true,
  warnEmailSubjectLength: true,
};

const STORAGE_KEY = 'numaris_notification_preferences';

const loadPreferences = (): NotificationPreferences => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...defaultPreferences, ...JSON.parse(stored) };
  } catch {}
  return { ...defaultPreferences };
};

const savePreferences = (prefs: NotificationPreferences) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
};

const severityOptions = [
  { value: 'informativo', label: 'Informativo' },
  { value: 'baja', label: 'Baja' },
  { value: 'media', label: 'Media' },
  { value: 'alta', label: 'Alta' },
];

const cooldownOptions = [
  { value: 1, label: '1 min' },
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
];

const dayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const cardStyle: React.CSSProperties = {
  border: '1px solid #E8E8E8',
  borderRadius: 10,
  padding: '24px 28px',
  marginBottom: 20,
  background: '#fff',
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  marginBottom: 4,
};

const sectionDescStyle: React.CSSProperties = {
  color: '#8c8c8c',
  fontSize: 13,
  lineHeight: '20px',
  display: 'block',
  marginBottom: 16,
  paddingLeft: 28,
};

const fieldRow: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 0',
};

const labelStyle: React.CSSProperties = { fontSize: 14, color: '#3F3F3F' };

const NotificationsSettingsOverview: React.FC = () => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(loadPreferences);

  const update = <K extends keyof NotificationPreferences>(key: K, value: NotificationPreferences[K]) => {
    setPrefs(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    savePreferences(prefs);
    message.success('Preferencias guardadas');
  };

  const handleReset = () => {
    setPrefs({ ...defaultPreferences });
    savePreferences(defaultPreferences);
    message.info('Valores restablecidos por defecto');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '28px 32px', overflow: 'auto', flex: 1 }}>
        <Title level={4} style={{ marginBottom: 24, fontWeight: 600 }}>Preferencias de notificaciones</Title>

        <div style={cardStyle} data-testid="card-channels">
          <div style={sectionHeaderStyle}>
            <BellOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
            <div style={{ flex: 1 }}>
              <Text strong style={{ fontSize: 14 }}>Canales de entrega</Text>
            </div>
          </div>
          <Text style={sectionDescStyle}>
            Configura por qué canales quieres recibir notificaciones. Web (in-app) siempre está activo.
          </Text>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} data-testid="channel-card-web">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <DesktopOutlined style={{ color: '#3F3F3F', fontSize: 18 }} />
                  <Text strong style={{ fontSize: 14, color: '#1D2939' }}>Web (In-app)</Text>
                </div>
                <Switch checked disabled data-testid="switch-web" />
              </div>
              <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Siempre activo</Text>
            </div>

            <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} data-testid="channel-card-push">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MobileOutlined style={{ color: '#3F3F3F', fontSize: 18 }} />
                  <Text strong style={{ fontSize: 14, color: '#1D2939' }}>Push móvil</Text>
                </div>
                <Switch checked={prefs.pushEnabled} onChange={v => update('pushEnabled', v)} data-testid="switch-push" />
              </div>
              <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Notificaciones push en la app móvil</Text>
            </div>

            <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} data-testid="channel-card-email">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MailOutlined style={{ color: '#3F3F3F', fontSize: 18 }} />
                  <Text strong style={{ fontSize: 14, color: '#1D2939' }}>Email</Text>
                </div>
                <Switch checked={prefs.emailEnabled} onChange={v => update('emailEnabled', v)} data-testid="switch-email" />
              </div>
              <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Notificaciones por correo electrónico</Text>
            </div>
          </div>
        </div>

        <div style={cardStyle} data-testid="card-severity">
          <div style={sectionHeaderStyle}>
            <BellOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
            <div style={{ flex: 1 }}>
              <Text strong style={{ fontSize: 14 }}>Severidad mínima por canal</Text>
            </div>
          </div>
          <Text style={sectionDescStyle}>
            Solo recibirás push/email para notificaciones con severidad igual o mayor a la seleccionada. In-app siempre registra todas.
          </Text>

          <div style={fieldRow}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MobileOutlined style={{ color: '#3F3F3F' }} />
              <Text style={labelStyle}>Push</Text>
            </div>
            <Select
              value={prefs.pushMinSeverity}
              onChange={v => update('pushMinSeverity', v)}
              options={severityOptions}
              style={{ width: 160 }}
              data-testid="select-push-severity"
            />
          </div>

          <div style={fieldRow}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MailOutlined style={{ color: '#3F3F3F' }} />
              <Text style={labelStyle}>Email</Text>
            </div>
            <Select
              value={prefs.emailMinSeverity}
              onChange={v => update('emailMinSeverity', v)}
              options={severityOptions}
              style={{ width: 160 }}
              data-testid="select-email-severity"
            />
          </div>
        </div>

        <div style={cardStyle} data-testid="card-dedupe">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={sectionHeaderStyle}>
                <ClockCircleOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
                <Text strong style={{ fontSize: 14 }}>Deduplicación y cooldown</Text>
              </div>
              <Text style={sectionDescStyle}>
                Agrupa notificaciones repetidas con el mismo fingerprint dentro de una ventana de tiempo. No cambia cuándo se dispara una regla; solo cómo se te entrega.
              </Text>
            </div>
            <Switch checked={prefs.dedupeEnabled} onChange={v => update('dedupeEnabled', v)} data-testid="switch-dedupe" style={{ marginTop: 2 }} />
          </div>

          <div style={fieldRow}>
            <Text style={labelStyle}>Ventana de agrupación (cooldown)</Text>
            <Select
              value={prefs.cooldownMinutes}
              onChange={v => update('cooldownMinutes', v)}
              options={cooldownOptions}
              style={{ width: 120 }}
              disabled={!prefs.dedupeEnabled}
              data-testid="select-cooldown"
            />
          </div>

          <div style={fieldRow}>
            <Text style={labelStyle}>Mostrar contador de ocurrencias (xN)</Text>
            <Switch checked={prefs.showOccurrenceCounter} onChange={v => update('showOccurrenceCounter', v)} disabled={!prefs.dedupeEnabled} data-testid="switch-counter" />
          </div>

          <div style={{ padding: '10px 0' }}>
            <Text style={{ ...labelStyle, display: 'block', marginBottom: 12 }}>Durante la ventana de cooldown:</Text>
            <Radio.Group
              value={prefs.dedupeMode}
              onChange={e => update('dedupeMode', e.target.value)}
              disabled={!prefs.dedupeEnabled}
              data-testid="radio-dedupe-mode"
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="first_only">
                <div>
                  <Text style={{ fontSize: 14 }}>Enviar solo la primera</Text>
                  <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block' }}>Las siguientes ocurrencias se agrupan sin generar nuevos envíos.</Text>
                </div>
              </Radio>
              <Radio value="first_and_last">
                <div>
                  <Text style={{ fontSize: 14 }}>Enviar primera y última</Text>
                  <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block' }}>Recibirás un resumen al final de la ventana si hubo más de una ocurrencia.</Text>
                </div>
              </Radio>
            </Radio.Group>
          </div>
        </div>

        <div style={cardStyle} data-testid="card-quiet-hours">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={sectionHeaderStyle}>
                <ClockCircleOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
                <Text strong style={{ fontSize: 14 }}>Horario silencioso</Text>
              </div>
              <Text style={sectionDescStyle}>
                Durante este horario no se envía push/email, pero las notificaciones quedan registradas en el Centro de notificaciones.
              </Text>
            </div>
            <Switch checked={prefs.quietHoursEnabled} onChange={v => update('quietHoursEnabled', v)} data-testid="switch-quiet" style={{ marginTop: 2 }} />
          </div>

          <div style={{ ...fieldRow, gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text style={labelStyle}>Desde</Text>
              <TimePicker
                value={dayjs(prefs.quietHoursFrom, 'HH:mm')}
                format="HH:mm"
                onChange={(_, timeStr) => update('quietHoursFrom', timeStr as string)}
                disabled={!prefs.quietHoursEnabled}
                style={{ width: 100 }}
                data-testid="time-from"
                needConfirm={false}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text style={labelStyle}>Hasta</Text>
              <TimePicker
                value={dayjs(prefs.quietHoursTo, 'HH:mm')}
                format="HH:mm"
                onChange={(_, timeStr) => update('quietHoursTo', timeStr as string)}
                disabled={!prefs.quietHoursEnabled}
                style={{ width: 100 }}
                data-testid="time-to"
                needConfirm={false}
              />
            </div>
          </div>

          <div style={{ padding: '10px 0' }}>
            <Text style={{ ...labelStyle, display: 'block', marginBottom: 10 }}>Días activos:</Text>
            <div style={{ display: 'flex', gap: 8 }}>
              {dayLabels.map(d => (
                <Checkbox
                  key={d}
                  checked={prefs.quietHoursDays.includes(d)}
                  disabled={!prefs.quietHoursEnabled}
                  onChange={e => {
                    const days = e.target.checked
                      ? [...prefs.quietHoursDays, d]
                      : prefs.quietHoursDays.filter(x => x !== d);
                    update('quietHoursDays', days);
                  }}
                  data-testid={`check-day-${d}`}
                >
                  {d}
                </Checkbox>
              ))}
            </div>
          </div>

          <div style={{ padding: '10px 0' }}>
            <Text style={{ ...labelStyle, display: 'block', marginBottom: 10 }}>Aplica a canales:</Text>
            <div style={{ display: 'flex', gap: 16 }}>
              <Checkbox
                checked={prefs.quietHoursChannels.includes('push')}
                disabled={!prefs.quietHoursEnabled}
                onChange={e => {
                  const chs = e.target.checked
                    ? [...prefs.quietHoursChannels, 'push']
                    : prefs.quietHoursChannels.filter(x => x !== 'push');
                  update('quietHoursChannels', chs);
                }}
                data-testid="check-quiet-push"
              >
                Push
              </Checkbox>
              <Checkbox
                checked={prefs.quietHoursChannels.includes('email')}
                disabled={!prefs.quietHoursEnabled}
                onChange={e => {
                  const chs = e.target.checked
                    ? [...prefs.quietHoursChannels, 'email']
                    : prefs.quietHoursChannels.filter(x => x !== 'email');
                  update('quietHoursChannels', chs);
                }}
                data-testid="check-quiet-email"
              >
                Email
              </Checkbox>
            </div>
          </div>
        </div>

        <div style={cardStyle} data-testid="card-center">
          <div style={sectionHeaderStyle}>
            <EyeOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
            <div style={{ flex: 1 }}>
              <Text strong style={{ fontSize: 14 }}>Centro de notificaciones</Text>
            </div>
          </div>
          <Text style={sectionDescStyle}>
            Personaliza el comportamiento y visualización del centro de notificaciones.
          </Text>

          <div style={fieldRow}>
            <Text style={labelStyle}>Abrir detalle marca como leído</Text>
            <Switch checked={prefs.openDetailMarksRead} onChange={v => update('openDetailMarksRead', v)} data-testid="switch-mark-read" />
          </div>

          <div style={fieldRow}>
            <Text style={labelStyle}>Mostrar solo no leídas por defecto</Text>
            <Switch checked={prefs.showUnreadOnly} onChange={v => update('showUnreadOnly', v)} data-testid="switch-unread-only" />
          </div>

          <div style={fieldRow}>
            <Text style={labelStyle}>Orden por defecto</Text>
            <Select
              value={prefs.defaultOrder}
              onChange={v => update('defaultOrder', v)}
              options={[
                { value: 'recent', label: 'Más recientes primero' },
                { value: 'severity', label: 'Mayor severidad primero' },
              ]}
              style={{ width: 200 }}
              data-testid="select-order"
            />
          </div>
        </div>

        <div style={cardStyle} data-testid="card-privacy">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={sectionHeaderStyle}>
                <LockOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
                <Text strong style={{ fontSize: 14 }}>Privacidad y acceso a contexto</Text>
              </div>
              <Text style={sectionDescStyle}>
                Si recibes una notificación de una unidad o dispositivo al que no tienes acceso, se mostrará un mensaje de acceso restringido en lugar del detalle.
              </Text>
            </div>
            <Switch checked={prefs.hideRestrictedDetails} onChange={v => update('hideRestrictedDetails', v)} data-testid="switch-hide-restricted" style={{ marginTop: 2 }} />
          </div>
        </div>

        <div style={cardStyle} data-testid="card-length-warnings">
          <div style={sectionHeaderStyle}>
            <FileTextOutlined style={{ color: '#3F3F3F', fontSize: 16, marginTop: 3 }} />
            <div style={{ flex: 1 }}>
              <Text strong style={{ fontSize: 14 }}>Validaciones de longitud</Text>
            </div>
          </div>
          <Text style={sectionDescStyle}>
            Activa advertencias cuando el contenido de una notificación supere los límites recomendados para cada canal.
          </Text>

          <div style={fieldRow}>
            <Text style={labelStyle}>Advertir si Push excede 120 caracteres</Text>
            <Switch checked={prefs.warnPushLength} onChange={v => update('warnPushLength', v)} data-testid="switch-warn-push" />
          </div>

          <div style={fieldRow}>
            <Text style={labelStyle}>Advertir si Asunto de Email excede 78 caracteres</Text>
            <Switch checked={prefs.warnEmailSubjectLength} onChange={v => update('warnEmailSubjectLength', v)} data-testid="switch-warn-email" />
          </div>
        </div>
      </div>

      <div style={{
        padding: '16px 32px',
        borderTop: '1px solid #f0f0f0',
        background: '#fff',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 12,
        position: 'sticky',
        bottom: 0,
        zIndex: 10,
      }}>
        <Button onClick={handleReset} data-testid="button-reset-defaults">
          Restablecer valores por defecto
        </Button>
        <Button type="primary" onClick={handleSave} data-testid="button-save-preferences">
          Guardar cambios
        </Button>
      </div>
    </div>
  );
};

export default NotificationsSettingsOverview;
