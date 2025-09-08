const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const config = {
  user: 'espi',
  password: 'hola1234',
  server: '25.38.206.54', //IP de Hamachi
  port: 1433,
  database: 'TareaDB',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

//Obtener empleados
app.get('/empleados', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request().execute('sp_ObtenerEmpleados');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Actualizar salario
app.post('/empleados/:id/salario', async (req, res) => {
  try {
    const { id } = req.params;
    const { nuevoSalario } = req.body;

    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('Id', sql.Int, Number(id))
      .input('NuevoSalario', sql.Money, Number(nuevoSalario))
      .execute('sp_ActualizarSalario');

    const filas = result.recordset?.[0]?.FilasAfectadas ?? 0;
    res.json({ ok: filas > 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('✅ API corriendo en http://localhost:3000');
});
