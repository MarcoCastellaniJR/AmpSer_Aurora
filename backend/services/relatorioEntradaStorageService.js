import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '../../uploads/relatorios_entrada');

// Garantir que a pasta existe
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Obter pasta de uma OS específica
 */
export function getOsFolder(osNumero) {
  const folderName = `OS_${osNumero}`;
  const folderPath = path.join(UPLOADS_DIR, folderName);
  
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  
  return folderPath;
}

/**
 * Obter pasta de um serviço
 */
export function getServicoFolder(osNumero, servicoId) {
  const osFolder = getOsFolder(osNumero);
  const servicoFolder = path.join(osFolder, `servico_${servicoId}`);
  
  if (!fs.existsSync(servicoFolder)) {
    fs.mkdirSync(servicoFolder, { recursive: true });
  }
  
  return servicoFolder;
}

/**
 * Salvar arquivo de foto (original)
 */
export async function savePhotoFile(osNumero, servicoId, fotoId, base64Data) {
  try {
    const servicoFolder = getServicoFolder(osNumero, servicoId);
    
    // Remover o prefixo data:image/...;base64,
    const base64 = base64Data.replace(/^data:image\/[^;]+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    
    // Detectar formato da imagem
    const formato = detectImageFormat(buffer);
    const filename = `foto_${fotoId}.${formato}`;
    const filepath = path.join(servicoFolder, filename);
    
    fs.writeFileSync(filepath, buffer);
    
    // Retornar caminho relativo
    return `OS_${osNumero}/servico_${servicoId}/${filename}`;
  } catch (error) {
    console.error('Erro ao salvar arquivo de foto:', error);
    throw error;
  }
}

/**
 * Salvar arquivo de foto anotada (PNG com anotações)
 */
export async function saveAnnotatedPhotoFile(osNumero, servicoId, fotoId, base64Data) {
  try {
    const servicoFolder = getServicoFolder(osNumero, servicoId);
    
    // Remover o prefixo data:image/...;base64,
    const base64 = base64Data.replace(/^data:image\/[^;]+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    
    const filename = `foto_${fotoId}_anotada.png`;
    const filepath = path.join(servicoFolder, filename);
    
    fs.writeFileSync(filepath, buffer);
    
    // Retornar caminho relativo
    return `OS_${osNumero}/servico_${servicoId}/${filename}`;
  } catch (error) {
    console.error('Erro ao salvar arquivo anotado:', error);
    throw error;
  }
}

/**
 * Detectar formato da imagem pelo magic number
 */
function detectImageFormat(buffer) {
  const hex = buffer.toString('hex', 0, 4);
  
  if (hex.startsWith('ffd8')) return 'jpg';
  if (hex.startsWith('89504e47')) return 'png';
  if (hex.startsWith('47494638')) return 'gif';
  if (hex.startsWith('52494646') && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  
  return 'jpg'; // padrão
}

/**
 * Deletar arquivo
 */
export function deletePhotoFile(relativePath) {
  try {
    const fullPath = path.join(UPLOADS_DIR, relativePath);
    
    // Validação de segurança: garantir que o arquivo está dentro de UPLOADS_DIR
    if (!fullPath.startsWith(UPLOADS_DIR)) {
      throw new Error('Caminho inválido');
    }
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (error) {
    console.error('Erro ao deletar arquivo:', error);
  }
}

/**
 * Listar todas as fotos de um serviço
 */
export function listServicePhotos(osNumero, servicoId) {
  try {
    const servicoFolder = getServicoFolder(osNumero, servicoId);
    const files = fs.readdirSync(servicoFolder);
    
    return files.filter(f => 
      f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.gif') || f.endsWith('.webp')
    );
  } catch (error) {
    console.error('Erro ao listar fotos:', error);
    return [];
  }
}

/**
 * Obter informações de uma pasta de OS (estrutura completa)
 */
export function getOsStructure(osNumero) {
  try {
    const osFolder = getOsFolder(osNumero);
    const items = fs.readdirSync(osFolder, { withFileTypes: true });
    
    const structure = {
      os: osNumero,
      servicos: []
    };
    
    items.forEach(item => {
      if (item.isDirectory() && item.name.startsWith('servico_')) {
        const servicoPath = path.join(osFolder, item.name);
        const fotos = fs.readdirSync(servicoPath).filter(f => 
          f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.gif') || f.endsWith('.webp')
        );
        
        structure.servicos.push({
          pasta: item.name,
          fotos: fotos.length
        });
      }
    });
    
    return structure;
  } catch (error) {
    console.error('Erro ao obter estrutura de OS:', error);
    return { os: osNumero, servicos: [] };
  }
}
