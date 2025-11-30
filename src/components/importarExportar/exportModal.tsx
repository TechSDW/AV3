import { JSX, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, X, List, Plane, Users, Settings } from 'lucide-react';
import { 
    AeronaveData, PecaData, FuncionarioData, EtapaData, 
    useImportarExportar 
} from '../../hooks/useImportarExportar';

type GenericData = AeronaveData | PecaData | FuncionarioData | EtapaData;

type TableConfig<T extends GenericData> = {
    name: string;
    key: string;
    loader: () => Promise<T[]>; 
    icon: JSX.Element;
};

type AllTableConfigs = 
    TableConfig<AeronaveData> |
    TableConfig<PecaData> |
    TableConfig<FuncionarioData> |
    TableConfig<EtapaData>;

type ExportModalProps = {
    show: boolean;
    onClose: () => void;
};

const formatLine = (data: any): string => {
    const dataValues = Object.entries(data)
        .filter(([key]) => key !== 'id') 
        .map(([key, value]) => {
            if (key === 'observacoes' && (value === null || value === undefined)) {
                return 'NULL';
            }
            return String(value).replace(/\s/g, '_');
        });
    return dataValues.join(' ');
};

export default function ExportModal({ show, onClose }: ExportModalProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const { loadAeronaves, loadPecas, loadFuncionarios, loadEtapas } = useImportarExportar();
    const tablesToExport: AllTableConfigs[] = [
        { name: 'Aeronave', key: 'aeronave', loader: loadAeronaves, icon: <Plane className="w-5 h-5" /> }, 
        { name: 'Peça', key: 'peca', loader: loadPecas, icon: <Settings className="w-5 h-5" /> },
        { name: 'Funcionário', key: 'funcionario', loader: loadFuncionarios, icon: <Users className="w-5 h-5" /> },
        { name: 'Etapa', key: 'etapa', loader: loadEtapas, icon: <List className="w-5 h-5" /> },
    ];
    const [selectedTables, setSelectedTables] = useState<string[]>(tablesToExport.map(t => t.key));
    const handleExportData = async () => {
        if (selectedTables.length === 0) {
            alert('Selecione pelo menos uma tabela para exportar.');
            return;
        }

        setIsProcessing(true);
        let exportContent = '';
        let hasError = false;
        
        const tables = tablesToExport.filter(t => selectedTables.includes(t.key));

        for (let i = 0; i < tables.length; i++) {
            const tableConfig = tables[i] as TableConfig<GenericData>; 
            try {
                const dataList = await tableConfig.loader() || [];

                if (dataList.length > 0) {
                    const fields = Object.keys(dataList[0]).filter(key => key !== 'id').join(' ');
                    exportContent += `// TABELA: ${tableConfig.key} | CAMPOS: ${fields}\n`;
                    
                    dataList.forEach(data => {
                        exportContent += formatLine(data) + '\n';
                    });

                    if (i < tables.length - 1) {
                        exportContent += '\n\n';
                    }
                } else {
                    exportContent += `// TABELA: ${tableConfig.key} | Não há dados para exportar.\n\n\n`;
                }
            } catch (error) {
                console.error(`Erro ao buscar dados de ${tableConfig.name}:`, error);
                alert(`Falha ao exportar ${tableConfig.name}. Verifique o console.`);
                hasError = true;
                break;
            }
        }

        if (!hasError) {
            const blob = new Blob([exportContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'dados_aerocode_export.txt';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        setIsProcessing(false);
        onClose();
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
                        className="bg-white rounded-lg p-8 max-w-lg w-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-3xl text-center mb-8 text-black">Exportar Dados 🗃️</h2>
                        
                        <p className="text-gray-600 mb-6">
                            Selecione as tabelas que deseja exportar para o formato `.txt`.
                        </p>

                        <div className="space-y-3">
                            {tablesToExport.map((table) => (
                                <label key={table.key} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                                    <input
                                        type="checkbox"
                                        checked={selectedTables.includes(table.key)}
                                        onChange={() => {
                                            setSelectedTables(prev => 
                                                prev.includes(table.key) 
                                                    ? prev.filter(k => k !== table.key) 
                                                    : [...prev, table.key]
                                            );
                                        }}
                                        className="form-checkbox h-5 w-5 text-blue-600 rounded"
                                    />
                                    {table.icon}
                                    <span className="text-gray-800 font-medium">{table.name}</span>
                                </label>
                            ))}
                        </div>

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
                                onClick={handleExportData}
                                disabled={selectedTables.length === 0 || isProcessing}
                                className={`py-3 px-6 rounded-lg transition-colors flex items-center gap-2 ${
                                    selectedTables.length > 0 && !isProcessing
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white' // CORRIGIDO: Cores Azuis
                                        : 'bg-gray-400 text-gray-700 cursor-not-allowed'
                                }`}
                            >
                                {isProcessing ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">...</svg>
                                ) : (
                                    <Download className="w-5 h-5" />
                                )}
                                {isProcessing ? 'Gerando Arquivo...' : `Exportar`}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}