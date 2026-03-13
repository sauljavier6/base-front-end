import { useEffect, useState } from "react";
import { getCustomerByID_User, getCustomerSale } from "../../../../api/Post/clientesApi/ClientesApi";

interface CustomerFormData {
  ID_User?: number | undefined;
  Name: string;
  Phone: string;
  Email: string;
  RazonSocial?: string;
  CodigoPostal?: string;
  Rfc?: string;
  RegimenFiscal?: string;
}

interface ModalCustomersProps {
  onClose: () => void;
  onSave: (data: CustomerFormData) => void;
  onEdit?: number;
}

const emptyUser: CustomerFormData = {
  ID_User: undefined,
  Name: "",
  Phone: "",
  Email: "",
  RazonSocial: "",
  CodigoPostal: "",
  Rfc: "",
  RegimenFiscal: "",
};

const inputClass =
  "w-full px-3 py-2.5 bg-white border border-primary/15 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30";
const labelClass = "block text-sm font-medium text-primary/70 mb-1";

const ModalCustomers = ({ onClose, onSave, onEdit }: ModalCustomersProps) => {
  const [activeTab, setActiveTab] = useState<"personal" | "facturacion">("personal");
  const [user, setUser] = useState<CustomerFormData>(emptyUser);

  useEffect(() => {
    const fetchCustomerById = async (id: number) => {
      try {
        const customerData = await getCustomerByID_User(id);
        const data = customerData?.data;

        setUser({
          ID_User: data?.ID_User,
          Name: data?.Name || "",
          Phone: data?.Phone?.Description || "",
          Email: data?.Email?.Description || "",
          RazonSocial: data?.Facturacion?.RazonSocial || "",
          CodigoPostal: data?.Facturacion?.CodigoPostal || "",
          Rfc: data?.Facturacion?.Rfc || "",
          RegimenFiscal: data?.Facturacion?.RegimenFiscal || "",
        });
      } catch (error) {
        console.error("Error fetching customer:", error);
      }
    };

    if (onEdit !== undefined) {
      fetchCustomerById(onEdit);
    } else {
      setUser(emptyUser);
    }
  }, [onEdit]);

  useEffect(() => {
    if (onEdit !== undefined) return;

    const email = user.Email.trim();
    if (!email) {
      setUser((prev) => ({
        ...prev,
        ID_User: undefined,
        Name: "",
        Phone: "",
        RazonSocial: "",
        CodigoPostal: "",
        Rfc: "",
        RegimenFiscal: "",
      }));
      return;
    }

    const fetchCustomerByEmail = async () => {
      try {
        const customerData = await getCustomerSale(email);
        const data = customerData?.data;

        if (!data) {
          setUser((prev) => ({
            ...prev,
            ID_User: undefined,
            Name: "",
            Phone: "",
            RazonSocial: "",
            CodigoPostal: "",
            Rfc: "",
            RegimenFiscal: "",
          }));
          return;
        }

        setUser((prev) => ({
          ...prev,
          ID_User: data.ID_User,
          Name: data.Name || "",
          Phone: data.Phone?.Description || "",
          Email: data.Email?.Description || email,
          RazonSocial: data.Facturacion?.RazonSocial || "",
          CodigoPostal: data.Facturacion?.CodigoPostal || "",
          Rfc: data.Facturacion?.Rfc || "",
          RegimenFiscal: data.Facturacion?.RegimenFiscal || "",
        }));
      } catch (error) {
        console.error("Error fetching customer data:", error);
      }
    };

    const timeout = window.setTimeout(fetchCustomerByEmail, 300);
    return () => window.clearTimeout(timeout);
  }, [user.Email, onEdit]);

  const isPersonalDataComplete =
    user.Name.trim() !== "" && user.Phone.trim() !== "" && user.Email.trim() !== "";

  return (
    <div className="w-full max-w-3xl mx-auto bg-background-light border border-primary/10 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-primary/10">
        <h3 className="text-xl font-black text-primary">
          {onEdit !== undefined ? "Editar cliente" : "Nuevo cliente"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-primary/5 text-primary/70 hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <form
        className="p-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(user);
          onClose();
        }}
      >
        <div className="inline-flex rounded-full bg-primary/5 p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeTab === "personal"
                ? "bg-primary text-white shadow-sm"
                : "text-primary/70 hover:text-primary hover:bg-white"
            }`}
          >
            Datos personales
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("facturacion")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeTab === "facturacion"
                ? "bg-primary text-white shadow-sm"
                : "text-primary/70 hover:text-primary hover:bg-white"
            }`}
          >
            Datos de facturacion
          </button>
        </div>

        {activeTab === "personal" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="Email" className={labelClass}>
                Correo
              </label>
              <input
                id="Email"
                type="email"
                value={user.Email}
                onChange={(event) => setUser((prev) => ({ ...prev, Email: event.target.value }))}
                placeholder="Correo"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="Name" className={labelClass}>
                Nombre del cliente
              </label>
              <input
                id="Name"
                type="text"
                value={user.Name}
                onChange={(event) => setUser((prev) => ({ ...prev, Name: event.target.value }))}
                placeholder="Nombre del cliente"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="Phone" className={labelClass}>
                Telefono
              </label>
              <input
                id="Phone"
                type="tel"
                value={user.Phone}
                onChange={(event) => {
                  const onlyNumbers = event.target.value.replace(/\D/g, "");
                  if (onlyNumbers.length <= 10) {
                    setUser((prev) => ({ ...prev, Phone: onlyNumbers }));
                  }
                }}
                placeholder="Telefono"
                required
                minLength={10}
                maxLength={10}
                inputMode="numeric"
                pattern="[0-9]{10}"
                title="Debe contener exactamente 10 digitos numericos"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {activeTab === "facturacion" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="razonsocialCliente" className={labelClass}>
                Razon social
              </label>
              <input
                id="razonsocialCliente"
                type="text"
                value={user.RazonSocial}
                onChange={(event) => setUser((prev) => ({ ...prev, RazonSocial: event.target.value }))}
                placeholder="Razon social"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="codigopostalCliente" className={labelClass}>
                Codigo postal
              </label>
              <input
                id="codigopostalCliente"
                type="text"
                value={user.CodigoPostal}
                onChange={(event) => setUser((prev) => ({ ...prev, CodigoPostal: event.target.value }))}
                placeholder="Codigo postal"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="rfcCliente" className={labelClass}>
                RFC
              </label>
              <input
                id="rfcCliente"
                type="text"
                value={user.Rfc}
                onChange={(event) => setUser((prev) => ({ ...prev, Rfc: event.target.value }))}
                placeholder="RFC"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="regimenFiscalCliente" className={labelClass}>
                Regimen fiscal
              </label>
              <select
                id="regimenFiscalCliente"
                value={user.RegimenFiscal || ""}
                onChange={(e) => setUser((prev) => ({ ...prev, RegimenFiscal: e.target.value }))}
                className={inputClass}
              >
                <option value="">Selecciona regimen fiscal</option>
                <option value="601">601 - General de Ley Personas Morales</option>
                <option value="605">605 - Sueldos y Salarios</option>
                <option value="606">606 - Arrendamiento</option>
                <option value="608">608 - Demas ingresos</option>
                <option value="612">612 - Personas Fisicas con Actividades Empresariales</option>
                <option value="616">616 - Sin obligaciones fiscales</option>
                <option value="621">621 - Incorporacion Fiscal</option>
              </select>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-primary/20 text-primary/80 hover:bg-primary/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!isPersonalDataComplete}
            className={`px-4 py-2.5 rounded-lg font-semibold text-white transition-colors ${
              !isPersonalDataComplete
                ? "bg-slate-300 cursor-not-allowed"
                : "bg-primary hover:bg-primary/90"
            }`}
          >
            Guardar cliente
          </button>
        </div>
      </form>
    </div>
  );
};

export default ModalCustomers;
