import { useRef, useState } from "react";
import { registerUser } from "../../../api/authApi/authApi";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";

interface LoginProps {
  onBack?: (onBack: boolean) => void;
}

export default function Register({ onBack }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    imagen: null as File | null,
    password: "",
    phone: "",
  });

  const { mutate } = useMutation({
    mutationFn: registerUser,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: () => {
      resetForm();
      toast.success("Usuario registrado con éxito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      imagen: null,
      password: "",
      phone: "",
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  console.log(formData);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutate(formData);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-background-light dark:bg-background-dark font-display">
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-mesh p-4">
        <div className="w-full max-w-[520px] bg-white rounded-xl shadow-xl border border-primary/5 overflow-hidden">
          <div className="p-8 pb-0 text-center">
            <h1 className="text-primary text-3xl font-black leading-tight tracking-tight">
              Admin Account Creation
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              Register new internal personnel to the credit management system.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            <div className="grid grid-cols-1 gap-5">
              <div className="flex flex-col items-center gap-3">
                <label className="text-primary text-sm font-semibold uppercase tracking-wide">
                  Profile Image
                </label>

                <div className="relative">
                  <div className="w-28 h-28 rounded-full border-2 border-dashed border-primary/40 flex items-center justify-center overflow-hidden bg-slate-50">
                    {formData.imagen ? (
                      <img
                        src={URL.createObjectURL(formData.imagen)}
                        alt="preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-primary/40">
                        add_a_photo
                      </span>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        imagen: e.target.files ? e.target.files[0] : null,
                      })
                    }
                  />
                </div>

                <span className="text-xs text-slate-400">
                  Click para subir imagen
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-primary text-sm font-semibold uppercase tracking-wide">
                  Full Name
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
                    person
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                    placeholder="John Doe"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-primary text-sm font-semibold uppercase tracking-wide">
                  Email
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
                    mail
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                    placeholder="j.doe@company.com"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-primary text-sm font-semibold uppercase tracking-wide">
                  Phone
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
                    phone
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                    placeholder="123-456-7890"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-primary text-sm font-semibold uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
                    key
                  </span>
                  <input
                    className="w-full pl-10 pr-12 py-3 rounded-lg border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                    placeholder="••••••••"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <div className="pt-4">
              <button
                className="w-full bg-accent-cyan text-primary font-bold py-4 rounded-lg shadow-lg shadow-accent-cyan/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-base"
                type="submit"
              >
                <span className="material-symbols-outlined font-bold">
                  how_to_reg
                </span>
                CREATE ACCOUNT
              </button>
            </div>
            <p className="text-slate-400 text-[11px] text-center leading-relaxed">
              All registration actions are logged for security auditing. IP
              addresses and timestamps are recorded for every account created.
            </p>
          </form>
          <div className="bg-slate-50 px-8 py-5 border-t border-slate-100 flex justify-center">
            <button
              className="text-primary text-sm font-semibold hover:underline flex items-center gap-1"
              onClick={() => onBack?.(false)}
            >
              <span className="material-symbols-outlined text-sm">
                arrow_back
              </span>
              Back to Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
