import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, AlertTriangle, ChevronRight } from 'lucide-react';
import { 
    ImportLog, ImportData,
    CreateAeronavePayload, CreatePecaPayload, FuncionarioInput, CreateEtapaPayload,
    useImportarExportar
} from '../../hooks/useImportarExportar'; 

type ImportModalProps = {
    show: boolean;
    onClose: () => void;
};

export default function ImportModal({ show, onClose }: ImportModalProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [importLogs, setImportLogs] = useState<ImportLog[]>([]);
    const { createAeronave, createPeca, createFuncionario, createEtapa } = useImportarExportar();
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files ? event.target.files[0] : null;
        setSelectedFile(file);
        setImportLogs([]);
    };

    const handleProcessImport = () => {
        if (!selectedFile || isProcessing) return;

        setIsProcessing(true);
        setImportLogs([{ type: 'info', message: 'Iniciando processamento do arquivo...' }]);

        const reader = new FileReader();

        reader.onload = async (e) => {
            const content = e.target?.result as string;
            
            const rawTables = content
                .split(/\n\n+/)
                .map(table => table.trim())
                .filter(table => table.length > 0);
            
            const tablesOrder = ['aeronave', 'peca', 'funcionario', 'etapa'];
            const structuredData: ImportData = { aeronave: [], peca: [], funcionario: [], etapa: [] };
            
            rawTables.forEach((tableContent, index) => {
                const tableName = tablesOrder[index];
                const lines = tableContent.split('\n');
                
                const dataLines = lines
                    .filter(line => line.trim().length > 0 && !line.trim().startsWith('//'))
                    .map(line => line.trim().split(/\s+/).filter(field => field.length > 0)); 
                    
                structuredData[tableName as keyof ImportData] = dataLines;
            });
            
            let importSuccess = true;

            setImportLogs(prev => [...prev, { type: 'info', message: `Processando ${structuredData.aeronave.length} registro(s) de Aeronave...` }]);
            for (const data of structuredData.aeronave) {
                try {
                    const [codigo, modelo, tipo, capacidadeStr, alcance_kmStr, cliente_nome] = data;
                    const payload: CreateAeronavePayload = {
                        codigo, modelo, cliente_nome,
                        tipo: tipo as CreateAeronavePayload['tipo'],
                        capacidade: parseInt(capacidadeStr, 10),
                        alcance_km: parseInt(alcance_kmStr, 10)
                    };
                    await createAeronave(payload);
                    setImportLogs(prev => [...prev, { type: 'success', message: `Aeronave cadastrada: ${codigo}` }]);
                } catch (err: any) {
                    importSuccess = false;
                    setImportLogs(prev => [...prev, { type: 'error', message: `ERRO Aeronave ${data[0]}: ${err.message || 'Falha na API.'}` }]);
                }
            }
        
            setImportLogs(prev => [...prev, { type: 'info', message: `Processando ${structuredData.funcionario.length} registro(s) de Funcionário...` }]);
            for (const data of structuredData.funcionario) {
                try {
                    const [nome, cpf, telefone, endereco, usuario, senha, nivel_permissao] = data;
                    const payload: FuncionarioInput = {
                        nome, cpf, telefone, endereco, usuario, senha, 
                        nivel_permissao: nivel_permissao as FuncionarioInput['nivel_permissao']
                    };
                    await createFuncionario(payload);
                    setImportLogs(prev => [...prev, { type: 'success', message: `Funcionário cadastrado: ${nome}` }]);
                } catch (err: any) {
                    importSuccess = false;
                    setImportLogs(prev => [...prev, { type: 'error', message: `ERRO Funcionário ${data[0]}: ${err.message || 'Falha na API.'}` }]);
                }
            }
            
            setImportLogs(prev => [...prev, { type: 'info', message: `Processando ${structuredData.peca.length} registro(s) de Peça...` }]);
            for (const data of structuredData.peca) {
                try {
                    const [aeronave_idStr, nome, tipo, fornecedor, status, observacoes] = data;
                    const payload: CreatePecaPayload = {
                        aeronave_id: parseInt(aeronave_idStr, 10),
                        nome, fornecedor, observacoes,
                        tipo: tipo as CreatePecaPayload['tipo'],
                        status: status as CreatePecaPayload['status']
                    };
                    await createPeca(payload);
                    setImportLogs(prev => [...prev, { type: 'success', message: `Peça cadastrada: ${nome} (Aeronave ID ${aeronave_idStr})` }]);
                } catch (err: any) {
                    importSuccess = false;
                    setImportLogs(prev => [...prev, { type: 'error', message: `ERRO Peça ${data[1]}: ID Aeronave ${data[0]} ou Falha API: ${err.message || 'Falha.'}` }]);
                }
            }

            setImportLogs(prev => [...prev, { type: 'info', message: `Processando ${structuredData.etapa.length} registro(s) de Etapa...` }]);
            for (const data of structuredData.etapa) {
                try {
                    const [aeronave_idStr, nome, ordem_etapaStr, status] = data;
                    const payload: CreateEtapaPayload = {
                        aeronave_id: parseInt(aeronave_idStr, 10),
                        nome, 
                        ordem_etapa: parseInt(ordem_etapaStr, 10),
                        status: status as CreateEtapaPayload['status']
                    };
                    await createEtapa(payload);
                    setImportLogs(prev => [...prev, { type: 'success', message: `Etapa cadastrada: ${nome} (Aeronave ID ${aeronave_idStr})` }]);
                } catch (err: any) {
                    importSuccess = false;
                    setImportLogs(prev => [...prev, { type: 'error', message: `ERRO Etapa ${data[1]}: ID Aeronave ${data[0]} ou Falha API: ${err.message || 'Falha.'}` }]);
                }
            }

            setIsProcessing(false);
            if (importSuccess) {
                setImportLogs(prev => [...prev, { type: 'info', message: '✅ Importação concluída com sucesso total!' }]);
            } else {
                 setImportLogs(prev => [...prev, { type: 'error', message: '⚠️ Importação concluída com ERROS. Verifique os logs detalhados.' }]);
            }

        };

        reader.onerror = () => {
            setImportLogs(prev => [...prev, { type: 'error', message: 'Erro ao ler o arquivo.' }]);
            setIsProcessing(false);
        };

        reader.readAsText(selectedFile);
    };

    return (
        <AnimatePresence>
        {show && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="bg-white rounded-lg p-8 max-w-xl w-full"
                    onClick={(e) => e.stopPropagation()}
                >
                    <h2 className="text-3xl text-center mb-8 text-black">Importar Dados ⬆️</h2>
                    
                    <div className="space-y-6">
                        <p className="text-gray-600">
                            Use o arquivo `.txt` formatado na ordem **aeronave {'>'} peca {'>'} funcionario {'>'} etapa**.
                        </p>

                        <label className="block">
                            <span className="sr-only">Escolher Arquivo</span>
                            <input 
                                type="file" 
                                accept=".txt" 
                                onChange={handleFileChange}
                                disabled={isProcessing}
                                className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
                            />
                        </label>

                        {selectedFile && (
                            <div className="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                                <span className="text-sm text-gray-800 truncate">Arquivo Selecionado: **{selectedFile.name}**</span>
                                <span className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(2)} KB</span>
                            </div>
                        )}

                        {importLogs.length > 0 && (
                            <div className="h-40 overflow-y-scroll bg-gray-50 p-3 rounded-lg border border-gray-200">
                                {importLogs.map((log, index) => (
                                    <div key={index} className={`text-xs flex items-center gap-1 ${log.type === 'error' ? 'text-red-600 font-medium' : log.type === 'success' ? 'text-green-600' : 'text-gray-500'}`}>
                                        {log.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : log.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                        {log.message}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-between gap-4 mt-8">
                            <button
                                onClick={onClose}
                                disabled={isProcessing}
                                className="py-3 px-6 bg-gray-300 hover:bg-gray-400 text-black rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                                Cancelar
                            </button>
                            <button
                                onClick={handleProcessImport}
                                disabled={!selectedFile || isProcessing}
                                className={`py-3 px-6 rounded-lg transition-colors flex items-center gap-2 ${
                                    selectedFile && !isProcessing
                                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                                        : 'bg-gray-400 text-gray-700 cursor-not-allowed'
                                }`}
                            >
                                {isProcessing ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">...</svg>
                                ) : (
                                    <CheckCircle className="w-5 h-5" />
                                )}
                                {isProcessing ? 'Importando...' : 'Processar Importação'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
    );
}