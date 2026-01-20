const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../frontend/amp_ser/src/app/RELATORIOS/page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Fix CabeçoteTraseiro headers and radio names
content = content.replace(
  /function CabeçoteTraseirosServicosTable[\s\S]*?<div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr'[\s\S]*?<div style={{ fontWeight: 900, color: yellow }}>Serviços<\/div>/m,
  (match) => {
    return match
      .replace(/<div style={{ fontWeight: 900, color: yellow }}>Serviços<\/div>/, '<div style={{ fontWeight: 900, color: yellow, textAlign: \'center\' }}>SERVIÇO</div>')
      .replace(/DIMENS€OES/, 'DIMENSÕES')
      .replace(/<div style={{ fontWeight: 900, color: yellow }}>Motivo<\/div>/, '<div style={{ fontWeight: 900, color: yellow, textAlign: \'center\' }}>OBSERVAÇÃO</div>')
  }
);

// Fix all checkbox to radio conversions with proper onChange handlers
const tableNames = ['cabeçote_traseiro', 'camisa', 'cabeçote_dianteiro'];

for (const tableName of tableNames) {
  // Fix the onChange handlers from checkbox to radio
  content = content.replace(
    new RegExp(`type="radio"[\\s\\S]*?checked={l.sim}[\\s\\S]*?onChange={(e) => {\\s*update\\(idx, { sim: e.target.checked, nao: e.target.checked \\? false : l.nao }\\);\\s*}}`, 'g'),
    `type="radio" name={\`${tableName}_sim_\${idx}\`} checked={l.sim} onChange={() => update(idx, { sim: true, nao: false })}`
  );
  
  content = content.replace(
    new RegExp(`type="radio"[\\s\\S]*?checked={l.nao}[\\s\\S]*?onChange={(e) => {\\s*update\\(idx, { nao: e.target.checked, sim: e.target.checked \\? false : l.sim }\\);\\s*}}`, 'g'),
    `type="radio" name={\`${tableName}_sim_\${idx}\`} checked={l.nao} onChange={() => update(idx, { sim: false, nao: true })}`
  );
}

// Fix padding for servico column
content = content.replace(
  /<div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{l.servico}<\/div>/g,
  '<div style={{ padding: \'8px\', textAlign: \'left\', color: \'#fff\', fontWeight: 900 }}>{l.servico}</div>'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed styling for 3 old service tables');
