/* global pm */
pm.test('HTTP 200', function () { pm.response.to.have.status(200); });
pm.test('Supabase local conectado', function () { pm.expect(pm.response.json().status).to.equal('ok'); });
pm.test('Sin cache', function () { pm.expect(pm.response.headers.get('Cache-Control')).to.include('no-store'); });
