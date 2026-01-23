/**
 * Construir URL da API dinamicamente
 * Funciona tanto localmente quanto na rede
 */
export function getApiUrl(): string {
  // Se estamos no navegador e a porta não é 3000, usar o mesmo host
  if (typeof window !== 'undefined') {
    const isDev = process.env.NODE_ENV === 'development';
    const host = window.location.hostname;
    
    // Se for localhost (local development), usar localhost:5000
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    
    // Caso contrário, usar o IP atual na porta 5000 (acessando de outra máquina)
    return `http://${host}:5000`;
  }
  
  // Fallback para servidor (SSR)
  return 'http://localhost:5000';
}

/**
 * Fazer fetch com URL automática
 */
export async function apiCall(
  endpoint: string,
  options?: RequestInit
): Promise<Response> {
  const url = `${getApiUrl()}${endpoint}`;
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });
}
