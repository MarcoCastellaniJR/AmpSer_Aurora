"use client";
import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';

interface ImageEditorProps {
  imageUrl: string;
  onSave: (annotatedImage: string) => void;
  onClose: () => void;
  yellow: string;
  black: string;
}

export default function ImageEditor({ imageUrl, onSave, onClose, yellow, black }: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [drawingMode, setDrawingMode] = useState<'select' | 'arrow' | 'circle' | 'rect' | 'text'>('select');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 1000, height: 700 });
  const [currentColor, setCurrentColor] = useState('#ff0000');
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff', '#000000', '#ff8800', '#00ff88'];


  // Calcular dimensões responsivas
  useEffect(() => {
    const updateDimensions = () => {
      if (!canvasContainerRef.current) return;
      
      // Pegar dimensões da tela disponível (considerando a modal)
      const containerWidth = window.innerWidth * 0.95; // 95% da tela
      const containerHeight = window.innerHeight * 0.8; // 80% da tela (deixando espaço para toolbar e botões)
      
      setCanvasDimensions({
        width: Math.min(1400, Math.max(600, containerWidth)),
        height: Math.min(800, Math.max(400, containerHeight)),
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: canvasDimensions.width,
      height: canvasDimensions.height,
      backgroundColor: '#f5f5f5',
    });

    setCanvas(fabricCanvas);

    // Carregar imagem
    if (imageUrl && imageUrl.trim()) {
      console.log('🖼️ Carregando imagem no canvas:', imageUrl.substring(0, 50) + '...');
      fabric.FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' }).then((img) => {
        if (!img) {
          console.error('❌ Falha ao carregar imagem');
          setLoadError(true);
          return;
        }
        
        console.log('✅ Imagem carregada com sucesso. Dimensões:', img.width, 'x', img.height);
        
        // Escalar a imagem para ocupar 90% do canvas mantendo proporção
        const maxWidth = canvasDimensions.width * 0.9;
        const maxHeight = canvasDimensions.height * 0.9;
        const imgWidth = img.width || 1;
        const imgHeight = img.height || 1;
        const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
        
        img.scale(scale);
        
        // Centralizar a imagem corretamente
        img.set({
          left: canvasDimensions.width / 2,
          top: canvasDimensions.height / 2,
          originX: 'center',
          originY: 'center',
          selectable: false,
          evented: false,
        });
        
        fabricCanvas.add(img);
        fabricCanvas.sendObjectToBack(img);
        fabricCanvas.renderAll();
        setImageLoaded(true);
        setLoadError(false);
      }).catch((err) => {
        console.error('❌ Erro ao carregar imagem no canvas:', err);
        setLoadError(true);
        setImageLoaded(false);
      });
    } else {
      console.warn('⚠️ imageUrl vazio ou não fornecido');
      setLoadError(true);
    }

    return () => {
      fabricCanvas.dispose();
    };
  }, [imageUrl, canvasDimensions]);

  const changeSelectedColor = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (!activeObject) {
      alert('Selecione uma forma primeiro');
      return;
    }
    
    if (activeObject.type === 'group') {
      // Para grupos (como setas), muda a cor de todos os objetos
      const objects = (activeObject as any).getObjects();
      objects.forEach((obj: any) => {
        if (obj.stroke) obj.stroke = currentColor;
        if (obj.fill) obj.fill = currentColor;
      });
    } else {
      // Para objetos individuais
      if (activeObject.stroke) (activeObject as any).stroke = currentColor;
      if (activeObject.fill) (activeObject as any).fill = currentColor;
    }
    canvas.renderAll();
  };

  const addTextToCanvas = () => {
    if (!canvas || !textInput.trim()) {
      alert('Digite um texto primeiro');
      return;
    }

    const text = new fabric.Text(textInput, {
      left: canvasDimensions.width / 2,
      top: canvasDimensions.height / 2,
      fontSize: 20,
      fill: currentColor,
      fontWeight: 'bold',
      selectable: true,
      originX: 'center',
      originY: 'center',
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
    setTextInput('');
    setShowTextInput(false);
  };

  const addArrow = () => {
    if (!canvas) return;

    const line = new fabric.Line([100, 100, 200, 200], {
      stroke: currentColor,
      strokeWidth: 4,
      selectable: true,
    });

    const triangle = new fabric.Triangle({
      left: 200,
      top: 200,
      width: 20,
      height: 20,
      fill: currentColor,
      angle: 45,
      selectable: false,
    });

    const group = new fabric.Group([line, triangle], {
      selectable: true,
    });

    canvas.add(group);
    canvas.setActiveObject(group);
    canvas.renderAll();
  };

  const addCircle = () => {
    if (!canvas) return;

    const circle = new fabric.Circle({
      left: 100,
      top: 100,
      radius: 50,
      fill: 'transparent',
      stroke: currentColor,
      strokeWidth: 4,
      selectable: true,
    });

    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.renderAll();
  };

  const addRectangle = () => {
    if (!canvas) return;

    const rect = new fabric.Rect({
      left: 100,
      top: 100,
      width: 100,
      height: 80,
      fill: 'transparent',
      stroke: currentColor,
      strokeWidth: 4,
      selectable: true,
    });

    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
  };

  const deleteSelected = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      canvas.remove(activeObject);
      canvas.renderAll();
    }
  };

  const handleSave = () => {
    if (!canvas) return;
    const dataUrl = canvas.toDataURL({ format: 'png', quality: 1 });
    onSave(dataUrl);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.9)',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '10px',
    }}>
      <div style={{
        background: '#1a1a1a',
        border: `3px solid ${yellow}`,
        borderRadius: 12,
        padding: '15px',
        width: '95vw',
        height: '95vh',
        maxWidth: '1500px',
        maxHeight: '95vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
      ref={canvasContainerRef}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', alignItems: 'center' }}>
          <h3 style={{ color: yellow, margin: 0, fontSize: '18px' }}>📝 Editor de Imagem</h3>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: yellow,
              fontSize: '24px',
              cursor: 'pointer',
              padding: 0,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {loadError && (
          <div style={{
            background: '#7f1d1d',
            border: '2px solid #ef4444',
            borderRadius: 8,
            padding: '12px',
            marginBottom: '15px',
            color: '#fca5a5',
            fontSize: '14px',
          }}>
            ⚠️ Erro ao carregar a imagem. Verifique se a imagem foi selecionada corretamente.
          </div>
        )}

        {/* Barra de ferramentas */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '12px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          <button
            onClick={() => setDrawingMode('select')}
            style={{
              background: drawingMode === 'select' ? yellow : '#333',
              color: drawingMode === 'select' ? black : '#fff',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Modo seleção"
          >
            ↖️ Selecionar
          </button>
          <button
            onClick={addArrow}
            style={{
              background: '#333',
              color: '#fff',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Adicionar seta"
          >
            ➡️ Seta
          </button>
          <button
            onClick={addCircle}
            style={{
              background: '#333',
              color: '#fff',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Adicionar círculo"
          >
            ⭕ Círculo
          </button>
          <button
            onClick={addRectangle}
            style={{
              background: '#333',
              color: '#fff',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Adicionar retângulo"
          >
            ▢ Retângulo
          </button>
          <button
            onClick={deleteSelected}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: '2px solid #ef4444',
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Deletar selecionado"
          >
            🗑️ Deletar
          </button>

          {/* Divisor */}
          <div style={{ width: '1px', height: '30px', background: '#555' }}></div>

          {/* Paleta de Cores */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}>Cor:</span>
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => setCurrentColor(color)}
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  border: currentColor === color ? `3px solid ${yellow}` : `2px solid #666`,
                  background: color,
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.2s',
                }}
                title={`Cor ${color}`}
              />
            ))}
          </div>

          {/* Botão para mudar cor de objeto selecionado */}
          <button
            onClick={changeSelectedColor}
            style={{
              background: currentColor,
              color: '#000',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Aplicar cor ao objeto selecionado"
          >
            🎨 Aplicar Cor
          </button>

          {/* Divisor */}
          <div style={{ width: '1px', height: '30px', background: '#555' }}></div>

          {/* Botão para adicionar texto */}
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            style={{
              background: showTextInput ? '#8b5cf6' : '#666',
              color: '#fff',
              border: `2px solid ${yellow}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px',
            }}
            title="Adicionar texto à imagem"
          >
            📝 Texto
          </button>
        </div>

        {/* Input de Texto */}
        {showTextInput && (
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '12px',
            alignItems: 'center',
          }}>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTextToCanvas()}
              placeholder="Digite o texto..."
              style={{
                flex: 1,
                background: '#222',
                border: `2px solid ${yellow}`,
                color: '#fff',
                borderRadius: 6,
                padding: '8px 12px',
                fontSize: '14px',
                fontWeight: 'bold',
              }}
              autoFocus
            />
            <button
              onClick={addTextToCanvas}
              style={{
                background: '#10b981',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px 16px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '12px',
              }}
            >
              ✓ Adicionar
            </button>
            <button
              onClick={() => {
                setShowTextInput(false);
                setTextInput('');
              }}
              style={{
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px 16px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '12px',
              }}
            >
              ✕ Cancelar
            </button>
          </div>
        )}

        {/* Canvas */}
        <div style={{
          background: '#fff',
          borderRadius: 8,
          overflow: 'hidden',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          minHeight: 0,
        }}>
          <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '100%', width: canvasDimensions.width, height: canvasDimensions.height }} />
        </div>

        {/* Botões de ação */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            onClick={onClose}
            style={{
              background: '#666',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            style={{
              background: yellow,
              color: black,
              border: 'none',
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            ✅ Salvar Anotações
          </button>
        </div>
      </div>
    </div>
  );
}
