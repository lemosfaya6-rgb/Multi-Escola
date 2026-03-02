import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  School as SchoolIcon, 
  Users, 
  GraduationCap, 
  BookOpen, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  LogOut, 
  Plus, 
  Search,
  Bell,
  Menu,
  X,
  Bot,
  CreditCard,
  Newspaper
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { User, School, Class, Student, Role } from './types';

// Mock Auth Hook (In real app, use Context/Provider)
const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  
  const login = (userData: User) => setUser(userData);
  const logout = () => setUser(null);

  return { user, login, logout };
};

export default function App() {
  const { user, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  useEffect(() => {
    if (user?.role === 'super_admin') {
      fetch('/api/schools').then(res => res.json()).then(setSchools);
    } else if (user?.school_id) {
      // Fetch specific school data if needed
    }
  }, [user]);

  if (!user) {
    return <LoginScreen onLogin={login} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'school_admin', 'teacher', 'guardian'] },
    { id: 'schools', label: 'Escolas', icon: SchoolIcon, roles: ['super_admin'] },
    { id: 'classes', label: 'Turmas', icon: GraduationCap, roles: ['school_admin', 'teacher'] },
    { id: 'students', label: 'Alunos', icon: Users, roles: ['school_admin', 'teacher', 'guardian'] },
    { id: 'messages', label: 'Mensagens', icon: MessageSquare, roles: ['school_admin', 'teacher', 'guardian'] },
    { id: 'grades', label: 'Notas', icon: BookOpen, roles: ['school_admin', 'teacher', 'guardian'] },
    { id: 'stats', label: 'Estatísticas', icon: BarChart3, roles: ['school_admin'] },
    { id: 'news', label: 'Notícias', icon: Newspaper, roles: ['school_admin', 'teacher', 'guardian'] },
    { id: 'payments', label: 'Pagamentos', icon: CreditCard, roles: ['guardian'] },
    { id: 'ai-assistant', label: 'Assistente IA', icon: Bot, roles: ['school_admin', 'teacher', 'guardian'] },
  ].filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col z-50"
      >
        <div className="p-6 flex items-center gap-3 border-bottom border-slate-100">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shrink-0">
            <SchoolIcon size={24} />
          </div>
          {isSidebarOpen && (
            <span className="font-bold text-lg tracking-tight truncate">
              Plataforma Angola
            </span>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id 
                  ? 'bg-emerald-50 text-emerald-700 font-medium' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-emerald-600' : ''} />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 p-3 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Sair</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-xl font-semibold text-slate-800 capitalize">
              {navItems.find(i => i.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-emerald-500 rounded-full text-sm w-64 transition-all outline-none"
              />
            </div>
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role.replace('_', ' ')}</p>
              </div>
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold">
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <DashboardView user={user} />}
              {activeTab === 'schools' && <SchoolsView schools={schools} setSchools={setSchools} />}
              {activeTab === 'classes' && <ClassesView user={user} />}
              {activeTab === 'ai-assistant' && <AIAssistantView user={user} />}
              {/* Other views would be implemented here */}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (res.ok) {
      const user = await res.json();
      onLogin(user);
    } else {
      alert('Credenciais inválidas. Use os dados mockados no server.ts');
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-8 bg-emerald-600 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <SchoolIcon size={32} />
          </div>
          <h1 className="text-2xl font-bold">Plataforma Escolar Angola</h1>
          <p className="text-emerald-100 text-sm mt-2">Bem-vindo ao futuro da educação</p>
        </div>
        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all transform active:scale-[0.98]"
          >
            Entrar no Sistema
          </button>
          <div className="text-center text-sm text-slate-500">
            Esqueceu sua senha? <a href="#" className="text-emerald-600 font-medium">Recuperar</a>
          </div>
        </form>
      </div>
    </div>
  );
}

function DashboardView({ user }: { user: User }) {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (user.school_id) {
      fetch(`/api/schools/${user.school_id}/stats`).then(res => res.json()).then(setStats);
    }
  }, [user]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total de Alunos" value={stats?.totalStudents || 0} icon={Users} color="bg-blue-500" />
        <StatCard title="Professores" value={stats?.totalTeachers || 0} icon={GraduationCap} color="bg-emerald-500" />
        <StatCard title="Turmas Ativas" value={stats?.totalClasses || 0} icon={BookOpen} color="bg-purple-500" />
        <StatCard title="Comunicados" value="12" icon={Bell} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Distribuição por Gênero</h3>
          <div className="flex items-center justify-around py-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users size={32} />
              </div>
              <p className="text-sm text-slate-500">Masculino</p>
              <p className="text-2xl font-bold">{stats?.genderDist?.find((d: any) => d.gender === 'M')?.count || 0}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users size={32} />
              </div>
              <p className="text-sm text-slate-500">Feminino</p>
              <p className="text-2xl font-bold">{stats?.genderDist?.find((d: any) => d.gender === 'F')?.count || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Últimas Notícias</h3>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 p-3 hover:bg-slate-50 rounded-xl transition-all cursor-pointer">
                <div className="w-12 h-12 bg-slate-100 rounded-lg shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-sm">Início das Matrículas 2026</h4>
                  <p className="text-xs text-slate-500">Publicado há 2 horas • Direção</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function SchoolsView({ schools, setSchools }: any) {
  const [showModal, setShowModal] = useState(false);
  const [newSchool, setNewSchool] = useState({ name: '', province: '', municipality: '', category: '' });

  const handleAddSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSchool)
    });
    if (res.ok) {
      const data = await res.json();
      setSchools([...schools, { ...newSchool, id: data.id }]);
      setShowModal(false);
      setNewSchool({ name: '', province: '', municipality: '', category: '' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Gestão de Escolas</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
        >
          <Plus size={20} /> Nova Escola
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schools.map((school: School) => (
          <div key={school.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="h-32 bg-slate-100 relative">
              {school.photo_url ? (
                <img src={school.photo_url} alt={school.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <SchoolIcon size={48} />
                </div>
              )}
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {school.category}
              </div>
            </div>
            <div className="p-5">
              <h4 className="font-bold text-slate-900 mb-1">{school.name}</h4>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                {school.province} • {school.municipality}
              </p>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-xs font-semibold transition-all">
                  Gerenciar
                </button>
                <button className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-2 rounded-lg text-xs font-semibold transition-all">
                  Relatórios
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
              <h3 className="font-bold text-xl">Cadastrar Escola</h3>
              <button onClick={() => setShowModal(false)} className="hover:bg-white/20 p-1 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddSchool} className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Escola</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newSchool.name}
                  onChange={e => setNewSchool({...newSchool, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Província</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newSchool.province}
                    onChange={e => setNewSchool({...newSchool, province: e.target.value})}
                    required
                  >
                    <option value="">Selecione</option>
                    <option value="Luanda">Luanda</option>
                    <option value="Benguela">Benguela</option>
                    <option value="Huambo">Huambo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Município</label>
                  <input 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newSchool.municipality}
                    onChange={e => setNewSchool({...newSchool, municipality: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newSchool.category}
                  onChange={e => setNewSchool({...newSchool, category: e.target.value})}
                  required
                >
                  <option value="">Selecione</option>
                  <option value="1º Ciclo">1º Ciclo</option>
                  <option value="2º Ciclo">2º Ciclo</option>
                  <option value="EJA">EJA</option>
                  <option value="Médio Técnico">Médio Técnico</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold mt-4 shadow-lg shadow-emerald-100">
                Salvar Escola
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function ClassesView({ user }: { user: User }) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newClass, setNewClass] = useState({ 
    name: '', 
    grade: '', 
    period: 'Manhã', 
    category: 'Regular', 
    is_unique: false 
  });

  useEffect(() => {
    if (user.school_id) {
      fetch(`/api/schools/${user.school_id}/classes`).then(res => res.json()).then(setClasses);
    }
  }, [user]);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newClass, school_id: user.school_id })
    });
    if (res.ok) {
      const data = await res.json();
      setClasses([...classes, { ...newClass, id: data.id, school_id: user.school_id! } as Class]);
      setShowModal(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Gestão de Turmas</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
        >
          <Plus size={20} /> Nova Turma
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Classe</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Período</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Categoria</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classes.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50 transition-all">
                <td className="px-6 py-4 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-4 text-slate-600">{c.grade}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    c.period === 'Manhã' ? 'bg-yellow-100 text-yellow-700' :
                    c.period === 'Tarde' ? 'bg-orange-100 text-orange-700' :
                    'bg-indigo-100 text-indigo-700'
                  }`}>
                    {c.period}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    c.category === 'Regular' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    {c.category}
                  </span>
                </td>
                <td className="px-6 py-4 flex gap-2">
                  <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all">
                    <Users size={18} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                    <Settings size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
              <h3 className="font-bold text-xl">Criar Turma</h3>
              <button onClick={() => setShowModal(false)} className="hover:bg-white/20 p-1 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddClass} className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Turma</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newClass.name}
                  onChange={e => setNewClass({...newClass, name: e.target.value})}
                  placeholder="Ex: 10ª A"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Classe</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={newClass.grade}
                  onChange={e => setNewClass({...newClass, grade: e.target.value})}
                  placeholder="Ex: 10ª Classe"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Período</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newClass.period}
                    onChange={e => setNewClass({...newClass, period: e.target.value as any})}
                  >
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newClass.category}
                    onChange={e => setNewClass({...newClass, category: e.target.value as any})}
                  >
                    <option value="Regular">Regular</option>
                    <option value="EJA">EJA</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 py-2">
                <input 
                  type="checkbox" 
                  id="unique"
                  checked={newClass.is_unique}
                  onChange={e => setNewClass({...newClass, is_unique: e.target.checked})}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                />
                <label htmlFor="unique" className="text-sm text-slate-600">Turma Única</label>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold mt-4 shadow-lg shadow-emerald-100">
                Criar Turma
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function AIAssistantView({ user }: { user: User }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', text: string }[]>([
    { role: 'assistant', text: `Olá, ${user.gender === 'M' ? 'Senhor' : 'Senhora'} ${user.name.split(' ')[0]}. Sou o Assistente Escolar da sua instituição. Como posso ajudar hoje?` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user' as const, text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages, userMsg].map(m => ({ parts: [{ text: m.text }] })),
        config: {
          systemInstruction: `Você é o "Assistente Escolar" de uma escola em Angola. 
          Você deve ser formal e educado. 
          Use "Senhor" para homens e "Senhora" para mulheres. 
          O usuário atual é ${user.name}, papel: ${user.role}.
          Você só tem acesso aos dados da escola dele (ID: ${user.school_id}).
          Ajude com cadastro de alunos, localização de documentos, dúvidas sobre notas e estatísticas.
          Seja conciso e útil.`
        }
      });

      setMessages(prev => [...prev, { role: 'assistant', text: response.text || 'Desculpe, tive um erro ao processar sua solicitação.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Erro de conexão com a IA.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white">
          <Bot size={24} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Assistente Escolar</h3>
          <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Online agora
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none' 
                : 'bg-slate-100 text-slate-800 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed">{m.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex gap-3">
          <input 
            className="flex-1 px-6 py-3 rounded-full border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            placeholder="Como posso ajudar?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            className="w-12 h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-100 transition-all"
          >
            <Plus size={24} className="rotate-45" />
          </button>
        </div>
      </div>
    </div>
  );
}
