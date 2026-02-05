
import React, { useState } from 'react';

interface AuthProps {
    initialMode: 'login' | 'signup';
    onSuccess: () => void;
    onSwitchMode: (mode: 'login' | 'signup') => void;
}

const Auth: React.FC<AuthProps> = ({ initialMode, onSuccess, onSwitchMode }) => {
    const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulação de autenticação
        setTimeout(() => {
            setLoading(false);
            onSuccess();
        }, 1200);
    };

    const handleGoogleLogin = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            onSuccess();
        }, 1500);
    };

    return (
        <div className="max-w-md mx-auto">
            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-100">
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-black text-slate-900 mb-2">
                        {mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
                    </h2>
                    <p className="text-slate-500 font-medium">
                        {mode === 'login'
                            ? 'Acesse suas estratégias de crescimento agora.'
                            : 'Comece a escalar seu negócio hoje mesmo.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">E-mail</label>
                        <input
                            type="email"
                            required
                            className="w-full p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-indigo-600 focus:bg-white outline-none transition-all font-bold text-slate-800"
                            placeholder="seu@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Senha</label>
                        <input
                            type="password"
                            required
                            className="w-full p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-indigo-600 focus:bg-white outline-none transition-all font-bold text-slate-800"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 mt-4"
                    >
                        {loading ? 'Processando...' : mode === 'login' ? 'Entrar na Consultoria' : 'Criar minha conta'}
                    </button>
                </form>

                <div className="relative my-10 text-center">
                    <hr className="border-slate-100" />
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-xs font-bold text-slate-300 uppercase tracking-widest">Ou acesse com</span>
                </div>

                <button
                    onClick={handleGoogleLogin}
                    className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 py-4 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95"
                >
                    <svg className="w-6 h-6" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Entrar com Google
                </button>

                <div className="mt-10 text-center">
                    <p className="text-slate-500 font-medium text-sm">
                        {mode === 'login' ? 'Não tem acesso?' : 'Já tem uma conta?'}
                        <button
                            onClick={() => {
                                const newMode = mode === 'login' ? 'signup' : 'login';
                                setMode(newMode);
                                onSwitchMode(newMode);
                            }}
                            className="text-indigo-600 font-black ml-2 hover:underline"
                        >
                            {mode === 'login' ? 'Criar conta agora' : 'Fazer login'}
                        </button>
                    </p>
                </div>
            </div>

            <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-8 px-6">
                Ao continuar você concorda com nossos termos de uso e política de privacidade.
            </p>
        </div>
    );
};

export default Auth;
