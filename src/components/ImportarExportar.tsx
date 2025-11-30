import { useState } from 'react';
import { motion } from 'motion/react';
import { Upload, Download, HelpCircle, FileText } from 'lucide-react';
import ExportModal from './importarExportar/exportModal';
import ImportModal from './importarExportar/importModal';
import HelpModal from './importarExportar/helpModal';

type ImportarExportarProps = {
    onNavigate: (page: 'home' | 'aeronaves' | 'funcionarios' | 'relatorios' | 'importar-exportar') => void;
};

const handleDownloadModel = () => {
    const modelContent = 
      "// TABELA: aeronave | CAMPOS: codigo modelo tipo capacidade alcance_km cliente_nome\n" +
      "PR-B737 B737-800 COMERCIAL 189 5760 AzulLinhas\n" +
      "FAB-C130 C-130_Hercules MILITAR 92 3800 Forca_Aerea\n" +
      "\n\n" + 
      "// TABELA: peca | CAMPOS: aeronave_id nome tipo fornecedor status observacoes\n" +
      "1 Motor_Esquerdo IMPORTADA GE_Aviation PRONTA Sem_observacoes\n" +
      "1 Asa_Direita NACIONAL Embraer EM_PRODUCAO Necessita_inspecao\n" +
      "2 Radar IMPORTADA Thales EM_TRANSPORTE Envio_urgente\n" +
      "\n\n" + 
      "// TABELA: funcionario | CAMPOS: nome cpf telefone endereco usuario senha nivel_permissao\n" +
      "Joao_Silva 123.456.789-00 5511987654321 Rua_A_100 joao.silva senha123 ADMINISTRADOR\n" +
      "Maria_Santos 987.654.321-00 5511123456789 Av_B_200 maria.santos senha456 ENGENHEIRO\n" +
      "\n\n" + 
      "// TABELA: etapa | CAMPOS: aeronave_id nome ordem_etapa status\n" +
      "1 Montagem_Asas 10 CONCLUIDA\n" +
      "1 Teste_Motor 20 ANDAMENTO\n" +
      "2 Pintura_Camo 10 PENDENTE\n";

    const blob = new Blob([modelContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modelo_importacao_aerocode.txt';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export default function ImportarExportar({ onNavigate }: ImportarExportarProps) {
    const [showHelpModal, setShowHelpModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="min-h-screen flex items-center justify-center"
            >
                <div className="w-full max-w-md px-8">
                    <div className="text-center mb-12">
                        <h1 className="text-white text-5xl">Importar & Exportar</h1>
                    </div>

                    <motion.div
                        className="space-y-4"
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: {
                                transition: {
                                    staggerChildren: 0.1
                                }
                            }
                        }}
                    >
                        <motion.button
                            variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                            onClick={() => setShowImportModal(true)}
                            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <Upload className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Importar</span>
                        </motion.button>
                        
                        <motion.button
                            variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                            onClick={() => setShowExportModal(true)} 
                            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <Download className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Exportar</span>
                        </motion.button>
                        
                        <motion.button
                            variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                            onClick={handleDownloadModel}
                            className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-700 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <FileText className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Baixar Modelo (.txt)</span>
                        </motion.button>

                        <motion.button
                            variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                            onClick={() => setShowHelpModal(true)}
                            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <HelpCircle className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Como utilizar</span>
                        </motion.button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.3 }}
                        className="mt-6 flex justify-end"
                    >
                        <button
                            onClick={() => onNavigate('home')}
                            className="py-3 px-8 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <span className="relative z-10">Voltar</span>
                        </button>
                    </motion.div>
                </div>
            </motion.div>

            <ImportModal show={showImportModal} onClose={() => setShowImportModal(false)} />
            <ExportModal show={showExportModal} onClose={() => setShowExportModal(false)} />
            <HelpModal show={showHelpModal} onClose={() => setShowHelpModal(false)} />
        </>
    );
}