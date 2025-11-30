import express from 'express';
import cors from 'cors';

import { AeronaveController } from './controllers/AeronaveController';
import { PecaController } from './controllers/PecaController';
import { FuncionarioController } from './controllers/FuncionarioController';
import { EtapaController } from './controllers/EtapaController';
import { EtapaFuncionarioController } from './controllers/EtapaFuncionarioController';

const app = express();
const PORT = 3001;

const allowedOrigins = ['http://localhost:3000'];

const options: cors.CorsOptions = {
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
};

app.use(cors(options));
app.use(express.json());

const aeronaveController = new AeronaveController();
const pecaController = new PecaController();
const funcionarioController = new FuncionarioController();
const etapaController = new EtapaController();
const etapaFuncionarioController = new EtapaFuncionarioController();

app.get('/', (req, res) => {
    res.status(200).json({ message: 'API Aerocode Rodando! Use /api/<recurso> para acessar.' });
});

app.get('/api/aeronaves/report', aeronaveController.getReport);
app.post('/api/aeronaves', aeronaveController.create);
app.get('/api/aeronaves', aeronaveController.findAll);
app.get('/api/aeronaves/:id', aeronaveController.findById);
app.put('/api/aeronaves/:id', aeronaveController.update);
app.delete('/api/aeronaves/:id', aeronaveController.delete);

app.post('/api/pecas', pecaController.create);
app.get('/api/pecas', pecaController.findAll);
app.get('/api/pecas/:id', pecaController.findById);
app.put('/api/pecas/:id', pecaController.update);
app.delete('/api/pecas/:id', pecaController.delete);

app.get('/api/funcionarios/report', funcionarioController.getReport);
app.post('/api/funcionarios', funcionarioController.create);
app.get('/api/funcionarios', funcionarioController.findAll);
app.get('/api/funcionarios/:id', funcionarioController.findById);
app.put('/api/funcionarios/:id', funcionarioController.update);
app.delete('/api/funcionarios/:id', funcionarioController.delete);
app.post('/api/funcionarios/login', funcionarioController.handleLogin);

app.post('/api/etapas', etapaController.create);
app.get('/api/etapas', etapaController.findAll);
app.get('/api/etapas/:id', etapaController.findById);
app.put('/api/etapas/:id', etapaController.update);
app.delete('/api/etapas/:id', etapaController.delete);

app.post('/api/designacoes', etapaFuncionarioController.create);
app.get('/api/designacoes', etapaFuncionarioController.findAll);
app.get('/api/designacoes/:id', etapaFuncionarioController.findById);
app.delete('/api/designacoes/:id', etapaFuncionarioController.delete);

app.get("/metricas", async (req, res) => {
    const inicioProcessamento = performance.now();

    for (let i = 0; i < 10000000; i++) {}

    const fimProcessamento = performance.now();
    const tempoProcessamento = fimProcessamento - inicioProcessamento;

    res.json({
        tempoProcessamento
    });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});