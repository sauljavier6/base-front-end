import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";

interface CreditCartItem {
  ID_Product: number;
  Description: string;
  ID_Stock: number;
  StockDescription: string;
  Saleprice: number;
  Quantity: number;
  Iva: number;
  Imagen?: string;
}

interface CreditCartState {
  items: CreditCartItem[];
}

type CreditCartAction =
  | { type: "ADD_ITEM"; payload: CreditCartItem }
  | { type: "REMOVE_ITEM"; payload: { ID_Product: number; ID_Stock: number } }
  | { type: "CLEAR_CREDIT_CART" }
  | { type: "INCREASE_QTY"; payload: { ID_Product: number; ID_Stock: number } }
  | { type: "DECREASE_QTY"; payload: { ID_Product: number; ID_Stock: number } }
  | { type: "SET_CREDIT_CART"; payload: CreditCartItem[] };


function creditCartReducer(state: CreditCartState, action: CreditCartAction): CreditCartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find(
        (item) =>
          item.ID_Product === action.payload.ID_Product &&
          item.ID_Stock === action.payload.ID_Stock
      );

      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.ID_Product === action.payload.ID_Product &&
            item.ID_Stock === action.payload.ID_Stock
              ? { ...item, Quantity: item.Quantity + action.payload.Quantity }
              : item
          ),
        };
      }
      return { ...state, items: [...state.items, action.payload] };
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(
          (item) =>
            !(item.ID_Product === action.payload.ID_Product &&
              item.ID_Stock === action.payload.ID_Stock)
        ),
      };

    case "CLEAR_CREDIT_CART":
      return { ...state, items: [] };

    case "INCREASE_QTY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.ID_Product === action.payload.ID_Product &&
          item.ID_Stock === action.payload.ID_Stock
            ? { ...item, Quantity: item.Quantity + 1 }
            : item
        ),
      };

    case "DECREASE_QTY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.ID_Product === action.payload.ID_Product &&
          item.ID_Stock === action.payload.ID_Stock && item.Quantity > 1
            ? { ...item, Quantity: item.Quantity - 1 }
            : item
        ),
      };

    case "SET_CREDIT_CART":
      return { ...state, items: action.payload };

    default:
      return state;
  }
}

interface CreditCartContextProps {
  state: CreditCartState;
  addItem: (item: CreditCartItem) => void;
  removeItem: (ids: { ID_Product: number; ID_Stock: number }) => void;
  clearCart: () => void;
  increaseQty: (ids: { ID_Product: number; ID_Stock: number }) => void;
  decreaseQty: (ids: { ID_Product: number; ID_Stock: number }) => void;
  getSubTotal: () => number;
  getIva: () => number;
  getTotal: () => number;
  getEnvio: () => number;
}

const CreditCartContext = createContext<CreditCartContextProps | undefined>(undefined);

export const CreditCartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(
    creditCartReducer,
    undefined,
    () => ({
      items: (() => {
        try {
          return JSON.parse(localStorage.getItem("creditcart") || "[]");
        } catch {
          return [];
        }
      })(),
    })
  );

  // Guardar carrito en localStorage cada vez que cambia
  useEffect(() => {
    localStorage.setItem("creditcart", JSON.stringify(state.items));
  }, [state.items]);

  const addItem = (item: CreditCartItem) => dispatch({ type: "ADD_ITEM", payload: item });
  const removeItem = (ids: { ID_Product: number; ID_Stock: number }) =>
    dispatch({ type: "REMOVE_ITEM", payload: ids });
  const clearCart = () => dispatch({ type: "CLEAR_CREDIT_CART" });
  const increaseQty = (ids: { ID_Product: number; ID_Stock: number }) =>
    dispatch({ type: "INCREASE_QTY", payload: ids });
  const decreaseQty = (ids: { ID_Product: number; ID_Stock: number }) =>
    dispatch({ type: "DECREASE_QTY", payload: ids });

  const getSubTotal = () =>
    state.items.reduce((acc: number, item: { Saleprice: number; Quantity: number; }) => acc + item.Saleprice * item.Quantity, 0);

  // Total del IVA
  const getIva = () => state.items.reduce((acc:number, item: {Saleprice: number; Quantity: number; Iva: number}) => acc + (item.Saleprice * item.Quantity * item.Iva), 0);

  //
  const getEnvio = () => 250; 

  // Total general (subtotal + IVA)
  const getTotal = () => getSubTotal() + getIva() + getEnvio();

  return (
    <CreditCartContext.Provider
      value={{ state, addItem, removeItem, clearCart, increaseQty, decreaseQty, getSubTotal, getIva, getTotal, getEnvio }}
    >
      {children}
    </CreditCartContext.Provider>
  );
};

export const useCreditCart = (): CreditCartContextProps => {
  const context = useContext(CreditCartContext);
  if (!context) throw new Error("useCreditCart debe usarse dentro de un CreditCartProvider");
  return context;
};
