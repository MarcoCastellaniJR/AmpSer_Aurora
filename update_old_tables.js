const fs = require('fs');
const path = require('path');

const filePath = 'frontend/amp_ser/src/app/RELATORIOS/page.tsx';
let content = fs.readFileSync(filePath, 'utf8');

console.log('Starting replacements for Camisa, Cabeçote Dianteiro, and Cabeçote Traseiro tables...');

// Step 1: Replace FOI FEITO? with DIMENSÕES header (3 times for the 3 old tables)
let count = 0;
content = content.replace(/<div style={{\s*fontWeight:\s*900,\s*color:\s*yellow,\s*textAlign:\s*'center'\s*}}>FOI FEITO\?<\/div>/g, (match, offset) => {
  // Only replace in the context of Camisa, Cabeçote Dianteiro, and Cabeçote Traseiro
  const before = content.substring(Math.max(0, offset - 500), offset);
  if (before.includes('CamisaServicosTable') || before.includes('CabeçoteDianteiroServicosTable') || before.includes('CabeçoteTraseirosServicosTable')) {
    if (count < 3) {
      count++;
      return '<div style={{ fontWeight: 900, color: yellow, textAlign: \'center\' }}>DIMENSÕES</div>';
    }
  }
  return match;
});

console.log(`Replaced ${count} FOI FEITO? headers`);

// Step 2: Replace Motivo with OBSERVAÇÃO header
count = 0;
content = content.replace(/<div style={{\s*fontWeight:\s*900,\s*color:\s*yellow\s*}}>Motivo<\/div>/g, (match, offset) => {
  const before = content.substring(Math.max(0, offset - 500), offset);
  if (before.includes('CamisaServicosTable') || before.includes('CabeçoteDianteiroServicosTable') || before.includes('CabeçoteTraseirosServicosTable')) {
    if (count < 3) {
      count++;
      return '<div style={{ fontWeight: 900, color: yellow, textAlign: \'center\' }}>OBSERVAÇÃO</div>';
    }
  }
  return match;
});

console.log(`Replaced ${count} Motivo headers`);

// Step 3: Update gridTemplateColumns from 2fr 0.6fr 0.6fr 0.8fr 2fr to 2fr 0.6fr 0.6fr 1fr 1fr for old tables
content = content.replace(/gridTemplateColumns: '2fr 0\.6fr 0\.6fr 0\.8fr 2fr'/g, "gridTemplateColumns: '2fr 0.6fr 0.6fr 1fr 1fr'");

console.log('Updated grid template columns');

// Step 4: Replace input fields in old tables
// Replace the checkbox for feitoFeito with text input for dimensoes
content = content.replace(
  /<label style={{\s*display:\s*'flex',\s*justifyContent:\s*'center',\s*alignItems:\s*'center'\s*}}>\s*<input\s+type="checkbox"\s+checked={l\.feitoFeito}\s+onChange={\(e\)\s*=>\s*{\s*update\(idx,\s*{[^}]*feitoFeito:[^}]*}\);?\s*}}\s+style={{\s*width:\s*18,\s*height:\s*18,\s*accentColor:\s*yellow,\s*cursor:\s*'pointer'\s*}}\s*\/>\s*<\/label>/g,
  '<input\n              value={l.dimensoes}\n              onChange={(e) => update(idx, { dimensoes: e.target.value })}\n              placeholder="Dimensões"\n              style={{ background: \'#111\', border: `1px solid ${yellow}`, color: \'#fff\', borderRadius: 6, padding: \'8px 10px\' }}\n            />'
);

// Step 5: Replace motivo input with observacao input
content = content.replace(
  /<input\s+value={l\.motivo}\s+onChange={\(e\)\s*=>\s*update\(idx,\s*{[^}]*motivo:[^}]*}\)\s*}\s+placeholder="Motivo\/observação"/g,
  'input\n              value={l.observacao}\n              onChange={(e) => update(idx, { observacao: e.target.value })}\n              placeholder="Observação"'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('✓ Successfully updated Camisa, Cabeçote Dianteiro, and Cabeçote Traseiro tables');
