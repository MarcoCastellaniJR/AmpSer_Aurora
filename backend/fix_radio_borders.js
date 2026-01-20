const fs = require('fs');

const filePath = '../frontend/amp_ser/src/app/RELATORIOS/page.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace all outline with boxShadow for rounded borders
content = content.replace(
  /outline: `2px solid \$\{yellow\}`, outlineOffset: '2px'/g,
  "boxShadow: `0 0 0 2px ${yellow}`"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed all radio button borders to be rounded');
