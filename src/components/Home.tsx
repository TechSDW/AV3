import { motion } from 'motion/react';
import { Plane, Users, FileText, ArrowUpDown } from 'lucide-react';

type HomeProps = {
  onNavigate: (page: 'home' | 'aeronaves' | 'funcionarios' | 'relatorios' | 'importar-exportar') => void;
};

export default function Home({ onNavigate }: HomeProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex items-center justify-center"
    >
      <div className="w-full max-w-md px-8">
        <div className="text-center mb-12">
          <p className="text-white mb-2">Bem-vindo ao</p>
          <h1 className="text-white text-5xl">Aerocode</h1>
        </div>

        <div className="text-center mb-8">
          <p className="text-white">Como podemos te ajudar hoje?</p>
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
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 }
            }}
            onClick={() => onNavigate('aeronaves')}
            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
            <Plane className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Aeronaves</span>
          </motion.button>
          
          <motion.button
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 }
            }}
            onClick={() => onNavigate('funcionarios')}
            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
            <Users className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Funcionários</span>
          </motion.button>
          
          <motion.button
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 }
            }}
            onClick={() => onNavigate('relatorios')}
            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
            <FileText className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Relatórios</span>
          </motion.button>
          
          <motion.button
            variants={{
              hidden: { opacity: 0, x: -20 },
              visible: { opacity: 1, x: 0 }
            }}
            onClick={() => onNavigate('importar-exportar')}
            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
            <ArrowUpDown className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Importar & Exportar</span>
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}