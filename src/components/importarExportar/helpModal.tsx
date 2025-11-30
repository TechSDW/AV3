import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel'; 

type HelpModalProps = {
    show: boolean;
    onClose: () => void;
};

export default function HelpModal({ show, onClose }: HelpModalProps) {
    const tutorialSteps = [
        {
          title: 'Passo 1: Baixar e Preparar o Modelo',
          description: 'Clique em **"Baixar Modelo (.txt)"** e use o arquivo como base. Remova todas as linhas de comentário (iniciadas com `//`) e preencha seus dados seguindo a estrutura.'
        },
        {
          title: 'Passo 2: Estrutura e Ordem das Tabelas',
          description: 'O arquivo deve seguir a ordem obrigatória: **aeronave**, **peca**, **funcionario** e **etapa**. A separação entre o fim de uma tabela e o início da próxima deve ser feita com **duas quebras de linha** (uma linha em branco).'
        },
        {
          title: 'Passo 3: Formatação dos Dados',
          description: 'Cada registro (linha de dado) deve ter seus campos separados por **espaços**. Certifique-se de que os valores dos campos `ENUM` (como `tipo` ou `status`) são exatos. Não inclua o campo `ID`.'
        },
        {
          title: 'Passo 4: Importar e Confirmar',
          description: 'Após formatar o arquivo, clique em **"Importar"** para selecionar o arquivo. O sistema processará as tabelas sequencialmente. Revise o resultado e clique em "Confirmar" se estiver tudo certo.'
        }
    ];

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
                        className="bg-white rounded-lg p-8 max-w-2xl w-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-3xl text-center mb-8">Como Utilizar 📘</h2>
                        
                        <Carousel className="w-full">
                            <CarouselContent>
                                {tutorialSteps.map((step, index) => (
                                    <CarouselItem key={index} className="px-4">
                                        <div className="text-center p-6 border border-gray-200 rounded-lg">
                                            <h3 className="text-xl font-semibold mb-3 text-blue-600">{step.title}</h3>
                                            <p className="text-gray-700">{step.description}</p>
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="left-2" />
                            <CarouselNext className="right-2" />
                        </Carousel>

                        <div className="mt-8 flex justify-center">
                            <button
                                onClick={onClose}
                                className="py-3 px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
                            >
                                <X className="w-5 h-5" />
                                Fechar
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}