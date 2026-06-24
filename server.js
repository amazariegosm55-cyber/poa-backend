const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();

// --- CONFIGURACIÓN ---
app.use(cors());
app.use(express.json());

// --- CONEXIÓN A BASE DE DATOS EN LA NUBE ---
const SUPABASE_URL = 'https://dgsdvfvflmnqvhlwwetd.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_1_PKRJQwSMhaQ76esWSDcA_M18QJEWB'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- ENDPOINT DE SIMULACIÓN CON DATOS REALES ---
app.post('/api/simular', async (req, res) => {
    try {
        const percentage = req.body.percentage || 0;

        // 1. CONSULTA REAL A POSTGRESQL EN LA NUBE
        const { data, error } = await supabase
            .from('empresa_metricas')
            .select('ingresos, egresos, riesgo_base')
            .single();

        if (error) throw error;

        // 2. El servidor hace las matemáticas usando los datos de la Base de Datos
        const factor = 1 + (percentage / 100);
        
        const responseData = {
            ingresos: Math.round(data.ingresos * factor),
            riesgo: percentage < 0 ? 78 : data.riesgo_base,
            riesgoLabel: percentage < 0 ? "Alto" : "Bajo",
            riesgoColor: percentage < 0 ? "text-red-500" : "text-emerald-500"
        };

        // 3. Enviamos la respuesta real procesada al HTML
        res.json(responseData);

    } catch (err) {
        console.error('Error en el backend:', err.message);
        res.status(500).json({ error: 'Error interno consultando la base de datos' });
    }
});

// --- ENCENDER SERVIDOR ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Sistema POA: Motor con Base de Datos real corriendo en http://localhost:${PORT}`);
});