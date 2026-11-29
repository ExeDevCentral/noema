import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  getServiceLabel,
  validateContactPayload,
  resolveCorsOrigin,
  buildNotificationHtml,
  buildAutoResponseHtml,
} from '../api/contact.js';

describe('NOEMA Contact API helpers', () => {
  it('escapes HTML special characters to prevent XSS injection', () => {
    const input = `<script>alert("xss")</script> & 'test'`;
    assert.equal(
      escapeHtml(input),
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#039;test&#039;',
    );
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
  });

  it('maps known service keys and sanitizes unknown keys', () => {
    assert.equal(getServiceLabel('campo'), 'Servicio de Campo');
    assert.equal(getServiceLabel('integral'), 'Servicio Integral de Investigación');
    assert.equal(getServiceLabel('opinion'), 'Estudio de Opinión Pública / Social');
    assert.equal(getServiceLabel('otro'), 'Otro tipo de relevamiento');
    assert.equal(getServiceLabel(''), 'Consulta General');
    assert.equal(getServiceLabel('<b>custom</b>'), '&lt;b&gt;custom&lt;/b&gt;');
  });

  it('validates and trims valid contact payloads', () => {
    const res = validateContactPayload({
      nombre: '  Carmen Ayala  ',
      empresa: '  Noema PY ',
      email: ' carmen@noema.com.py ',
      telefono: '+595 972 536 004',
      servicio: 'campo',
      mensaje: '  Necesitamos relevamiento en Itapúa. ',
    });
    assert.equal(res.ok, true);
    assert.equal(res.data.nombre, 'Carmen Ayala');
    assert.equal(res.data.email, 'carmen@noema.com.py');
    assert.equal(res.data.mensaje, 'Necesitamos relevamiento en Itapúa.');
  });

  it('rejects missing required fields, malformed emails, and oversized payloads', () => {
    assert.equal(validateContactPayload({ nombre: '', email: 'a@b.py', mensaje: 'Hola' }).ok, false);
    assert.equal(validateContactPayload({ nombre: 'Ana', email: 'not-an-email', mensaje: 'Hola' }).ok, false);
    assert.equal(
      validateContactPayload({
        nombre: 'Ana',
        email: 'ana@empresa.com.py',
        mensaje: 'x'.repeat(4001),
      }).ok,
      false,
    );
  });

  it('restricts CORS origins to trusted Noema hosts', () => {
    assert.equal(resolveCorsOrigin('https://noema.com.py'), 'https://noema.com.py');
    assert.equal(resolveCorsOrigin('https://www.noema.com.py'), 'https://www.noema.com.py');
    assert.equal(resolveCorsOrigin('https://evil.example'), 'https://noema.com.py');
    assert.equal(resolveCorsOrigin(undefined), 'https://noema.com.py');
  });

  it('builds escaped HTML notification and auto-response templates', () => {
    const notif = buildNotificationHtml({
      nombre: 'Carlos <Test>',
      empresa: 'Consultora PY',
      email: 'carlos@test.com.py',
      telefono: '+595 971 000 000',
      serviceLabel: 'Servicio de Campo',
      mensaje: 'Relevamiento en Asunción & Encarnación',
      fechaEnvio: 'jueves, 29 de noviembre de 2026',
    });
    assert.ok(notif.includes('Carlos &lt;Test&gt;'));
    assert.ok(notif.includes('Asunción &amp; Encarnación'));

    const autoResp = buildAutoResponseHtml({
      nombre: 'Carlos',
      empresa: 'Consultora PY',
      serviceLabel: 'Servicio Integral',
      mensaje: 'Consulta metodológica',
    });
    assert.ok(autoResp.includes('Hemos recibido tu consulta'));
    assert.ok(autoResp.includes('noema.com.py'));
  });
});
