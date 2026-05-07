import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json<{ error?: string }>();
        toast.error(data.error || "Palavra-passe inválida");
        return;
      }
      const { token } = await res.json<{ token: string }>();
      localStorage.setItem("zg_token", token);
      toast.success("Bem-vindo!");
      navigate("/admin");
    } catch {
      toast.error("Erro de ligação");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Zero Graus" className="h-14 w-14 object-contain mx-auto mb-3" />
          <p className="text-xl font-black">Painel Admin</p>
          <p className="text-sm text-gray-400 font-medium">Zero Graus Uniformes</p>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Palavra-passe</p>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 px-4 pr-12 rounded-2xl bg-[#F7F7F7] text-sm font-semibold focus:outline-none"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-black text-white rounded-2xl text-sm font-bold mt-2 disabled:opacity-60"
            >
              {loading ? "A verificar..." : "ENTRAR"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
