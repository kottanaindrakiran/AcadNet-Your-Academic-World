import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    const e: Record<string, string> = {};
    if (!email) e.email = "Email is required";
    if (!password) e.password = "Password is required";
    setErrors(e);

    if (Object.keys(e).length === 0) {
      setLoading(true);
      try {
        const response = await api.post('/auth/login', { email, password });
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data));
        navigate("/home", { replace: true });
      } catch (error: any) {
        setErrors({ email: error.response?.data?.error || "Login failed" });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary via-primary to-accent bg-[length:200%_200%] animate-gradient-shift">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm bg-card rounded-card card-shadow p-8 space-y-6">
        <div className="text-center">
          <span className="font-extrabold text-2xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AcadNet</span>
        </div>
        <div className="space-y-4">
          <div>
            <Input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="rounded-lg" />
            {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
          </div>
          <div className="relative">
            <Input placeholder="Password" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="rounded-lg pr-10" />
            <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {errors.password && <p className="text-destructive text-xs mt-1">{errors.password}</p>}
          </div>
          <Button className="w-full rounded-lg" onClick={handleLogin} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
          <button className="text-sm text-accent text-center w-full">Forgot Password?</button>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>
          <button onClick={() => navigate("/register")} className="text-sm text-center w-full text-foreground">
            New here? <span className="text-accent font-semibold">Connect</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
