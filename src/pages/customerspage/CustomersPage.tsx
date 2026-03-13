import { useCallback, useEffect, useState } from "react";
import CustomersList from "../../components/sales/customers/customerslist/CustomersList";
import ModalCustomers from "../../components/sales/customers/modalcustomers/ModalCustomers";
import { postCustomerSale, putCustomerSale } from "../../api/Post/SaleApi/SaleApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { deleteMultipleCustomers } from "../../api/Post/clientesApi/ClientesApi";
import { useAuth } from "../../hooks/useAuth";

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

const CustomersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState<number[]>([]);
  const [resetChecks, setResetChecks] = useState(false);
  const { isAdmin, isTrabajador } = useAuth();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCreateCustomer = () => {
    setIsEdit([]);
    setModalOpen(true);
  };

  const handleEditCustomer = () => {
    setModalOpen(true);
  };

  const queryClient = useQueryClient();

  const { mutate: customerCreateMutate } = useMutation({
    mutationFn: postCustomerSale,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      toast.success("Cliente registrado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["clientes"] });
    },
  });

  const { mutate: customerUpdateMutate } = useMutation({
    mutationFn: putCustomerSale,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      toast.success("Cliente actualizado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["clientes"] });
    },
  });

  const { mutate: customerDeleteMutate } = useMutation({
    mutationFn: deleteMultipleCustomers,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      toast.success("Cliente(s) eliminado(s) con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["clientes"] });
    },
  });

  const handleSaveCustomer = (data: CustomerFormData) => {
    if (data.ID_User != null) {
      const payload = { ...data, ID_Sale: data.ID_User };
      customerUpdateMutate(payload);
    } else {
      customerCreateMutate(data);
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    setResetChecks(true);
    setIsEdit([]);
  };

  const handleDelete = () => {
    customerDeleteMutate(isEdit);
  };

  const handleSelectionChange = useCallback((ids: number[]) => {
    setIsEdit(ids);
  }, []);

  const handleResetComplete = useCallback(() => {
    setResetChecks(false);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [modalOpen]);

  return (
    <div className="space-y-6">
      <header className="bg-white border border-primary/10 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-primary tracking-tight">Clientes</h2>
            <p className="text-primary/60 text-sm mt-1">Gestion de clientes y datos de facturacion.</p>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row md:items-center md:justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {(isAdmin || isTrabajador) && (
            <button
              onClick={handleCreateCustomer}
              className="px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors bg-primary text-white hover:bg-primary/90"
            >
              Crear
            </button>
          )}
          {(isAdmin || isTrabajador) && (
            <button
              onClick={handleEditCustomer}
              disabled={isEdit.length !== 1}
              className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                isEdit.length !== 1
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              Editar
            </button>
          )}
          {isAdmin && (
            <button
              onClick={handleDelete}
              disabled={isEdit.length === 0}
              className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                isEdit.length === 0
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              Eliminar
            </button>
          )}
        </div>
      </div>

      <CustomersList
        onEdit={handleSelectionChange}
        resetChecks={resetChecks}
        onResetComplete={handleResetComplete}
        searchTerm={searchTerm}
      />

      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
          onClick={handleClose}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <ModalCustomers
              onClose={handleClose}
              onSave={handleSaveCustomer}
              onEdit={isEdit.length > 0 ? isEdit[0] : undefined}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersPage;
