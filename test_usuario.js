// Script para testar sistema de comentários
// Execute este código no console do navegador (F12)

// 1. Definir nome do usuário no localStorage
localStorage.setItem("usuario_nome", "João Silva");
console.log("✅ Usuário definido:", localStorage.getItem("usuario_nome"));

// 2. Testar se o nome está salvo
console.log("👤 Usuário atual:", localStorage.getItem("usuario_nome"));

// 3. Para mudar o usuário, execute:
// localStorage.setItem("usuario_nome", "Maria Santos");

// 4. Para ver todos os itens do localStorage:
console.log("📦 localStorage completo:", localStorage);
