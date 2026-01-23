// Adicionar estas rotas após a rota DELETE /api/pop/fotos no server.js

// POST associar foto a campo dinâmico
app.post('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    const { fotoId, pecaId, campoNome, statusCampo } = req.body;
    if (!fotoId || !pecaId || !campoNome || !statusCampo) {
      return res.status(400).json({ error: 'fotoId, pecaId, campoNome e statusCampo são obrigatórios' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    const [result] = await connection.query(
      'INSERT INTO pop_foto_campo (foto_id, peca_id, campo_nome, status_campo) VALUES (?, ?, ?, ?)',
      [fotoId, pecaId, campoNome, statusCampo]
    );
    
    console.log(`✅ Foto ${fotoId} associada ao campo "${campoNome}" (status: ${statusCampo})`);
    res.json({ 
      id: result.insertId, 
      message: 'Foto associada com sucesso' 
    });
  } catch (error) {
    console.error('❌ Erro ao associar foto:', error.message);
    res.status(500).json({ error: 'Erro ao associar foto' });
  } finally {
    if (connection) await connection.end();
  }
});

// GET fotos de um campo específico
app.get('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId, campoNome } = req.query;
    if (!pecaId || !campoNome) {
      return res.status(400).json({ error: 'pecaId e campoNome são obrigatórios' });
    }
    
    const [rows] = await connection.query(
      `SELECT pfc.id, pfc.status_campo, pf.url, pf.descricao 
       FROM pop_foto_campo pfc
       JOIN pop_foto pf ON pfc.foto_id = pf.id
       WHERE pfc.peca_id = ? AND pfc.campo_nome = ?
       ORDER BY pfc.status_campo, pfc.criado_em`,
      [pecaId, campoNome]
    );
    
    console.log(`📸 Fotos do campo "${campoNome}" (peca ${pecaId}): ${rows.length} encontradas`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar fotos do campo:', error.message);
    res.status(500).json({ error: 'Erro ao buscar fotos do campo' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE associação foto-campo
app.delete('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { fotoCampoId } = req.query;
    if (!fotoCampoId) {
      return res.status(400).json({ error: 'fotoCampoId é obrigatório' });
    }
    
    const [result] = await connection.query('DELETE FROM pop_foto_campo WHERE id = ?', [fotoCampoId]);
    console.log(`✅ Associação ${fotoCampoId} deletada`);
    res.json({ message: 'Associação deletada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar associação:', error.message);
    res.status(500).json({ error: 'Erro ao deletar associação' });
  } finally {
    if (connection) await connection.end();
  }
});
