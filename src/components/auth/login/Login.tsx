import { useEffect, useState } from "react";
//import { useNavigate } from 'react-router-dom';
import { loginUser } from "../../../api/authApi/authApi";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

interface LoginProps {
  onRegister?: (register: boolean) => void;
}

interface DecodedToken {
  ID_User: number;
  Name: string;
  ID_Rol: number;
  Rol: string;
  Imagen: string;
  exp: number;
  iat: number;
}

export default function Login({ onRegister }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember_me: false,
  });
  console.log(formData);
  const [userData, setUserData] = useState<DecodedToken | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userData?.Rol) return;

    if (["Administrador", "Trabajador"].includes(userData.Rol)) {
      navigate("/pos/dashboard");
    } else {
      navigate("/");
    }
  }, [userData, navigate]);

  const { mutate } = useMutation({
    mutationFn: loginUser,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);

      const decoded = jwtDecode<DecodedToken>(data.token);
      setUserData(decoded);

      toast.success("Usuario logeado con éxito", {
        position: "top-right",
      });
    },
  });

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutate(formData);
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display">
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-mesh p-4">
        <div className="w-full max-w-[480px] animate-fade-in">
          <div className="flex flex-col items-center mb-8 text-white">
            <div className="mb-4 bg-accent-cyan/10 p-3 rounded-xl border border-accent-cyan/20">
              <svg
                className="w-12 h-12 text-accent-cyan"
                fill="none"
                viewBox="0 0 48 48"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  clip-rule="evenodd"
                  d="M47.2426 24L24 47.2426L0.757355 24L24 0.757355L47.2426 24ZM12.2426 21H35.7574L24 9.24264L12.2426 21Z"
                  fill="currentColor"
                  fill-rule="evenodd"
                ></path>
              </svg>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Mobile Credit Business
            </h2>
            <div className="flex items-center gap-2 mt-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
              <span className="material-symbols-outlined text-sm text-accent-cyan">
                lock
              </span>
              <span className="text-xs font-medium uppercase tracking-widest text-white/70">
                Secure Admin Access
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-primary/40 backdrop-blur-sm rounded-xl shadow-2xl border border-white/10 overflow-hidden">
            <div className="p-8 md:p-10">
              <div className="mb-8">
                <h1 className="text-[#121417] dark:text-white text-2xl font-bold leading-tight">
                  Welcome Back
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
                  Enter your credentials to manage the mobile credit platform.
                </p>
              </div>
              <form className="space-y-6" onSubmit={handleLogin}>
                <div className="flex flex-col gap-2">
                  <label className="text-[#121417] dark:text-slate-200 text-sm font-semibold">
                    Admin Email Address
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      mail
                    </span>
                    <input
                      className="form-input flex w-full rounded-lg text-[#121417] border border-slate-200 bg-white focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan h-12 pl-12 pr-4 text-sm font-normal transition-all"
                      placeholder="admin@mobilecredit.com"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-slate-400">
                    key
                  </span>

                  <input
                  value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="form-input flex w-full rounded-lg text-[#121417] border border-slate-200 bg-white focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan h-12 pl-12 pr-12 text-sm font-normal transition-all"
                    placeholder="••••••••"
                    type={showPassword ? "text" : "password"}
                  />

                  <button
                    className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    checked={formData.remember_me}
                    className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                    id="remember"
                    type="checkbox"
                    onChange={(e) => setFormData({ ...formData, remember_me: e.target.checked })} 
                  />
                  <label
                    className="text-sm text-slate-500 dark:text-slate-400"
                    htmlFor="remember"
                  >
                    Keep me logged in for 30 days
                  </label>
                </div>

                <button
                  className="w-full bg-accent-cyan hover:bg-cyan-400 text-primary font-bold py-3.5 px-4 rounded-lg shadow-lg shadow-accent-cyan/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  type="submit"
                >
                  <span>Login to Dashboard</span>
                  <span className="material-symbols-outlined text-lg">
                    arrow_forward
                  </span>
                </button>

                <p className="mt-4 text-sm text-gray-600">
                  ¿No tienes cuenta?{" "}
                  <span
                    className="text-accent-cyan hover:underline cursor-pointer"
                    onClick={() => onRegister?.(true)}
                  >
                    Registrarse
                  </span>
                </p>
              </form>
            </div>

            <div className="px-8 py-4 bg-slate-50 dark:bg-white/5 border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-4 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">
                  verified_user
                </span>
                <span>256-bit SSL</span>
              </div>
              <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">
                  security
                </span>
                <span>Auth Guard</span>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-white/40 text-xs">
            © 2023 Mobile Credit Business. All Rights Reserved.
            <br />
            <span className="inline-block mt-2">
              Authorized Personnel Only. IP: 192.168.1.104
            </span>
          </p>
        </div>
      </div>
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-[-1]">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-cyan/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-primary/20 rounded-full blur-[80px]"></div>
      </div>
    </div>
  );
}
