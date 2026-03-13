import { useCreditCart } from "../../../../context/CreditCartContext";


const money = (value: number) => `$${Number(value || 0).toFixed(2)}`;

const SummaryCard = () => {
  const { state } = useCreditCart();
  const item = state.items[0];

  if (!item) {
    return (
      <aside className="xl:col-span-4 order-2 xl:order-1">
        <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6">
          <h3 className="text-lg font-bold text-primary mb-4">
            Application Summary
          </h3>
          <p className="text-sm text-primary/60">
            No product selected for credit application.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="xl:col-span-4 order-2 xl:order-1">
      <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6 xl:sticky xl:top-10">
        <h3 className="text-lg font-bold text-primary mb-6">
          Application Summary
        </h3>

        <div className="aspect-square w-full bg-background-light rounded-xl flex items-center justify-center mb-6 overflow-hidden">
          <img
            alt={item.Description}
            className="object-contain h-44 w-44 transition-transform hover:scale-105 duration-300"
            src={item.Imagen || "https://via.placeholder.com/200"}
          />
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary/50 font-bold">
              Selected Device
            </p>

            <p className="text-xl font-bold text-primary">
              {item.Description}
            </p>

            <p className="text-sm text-primary/60">
              {item.StockDescription}
            </p>
          </div>

          <div className="pt-4 border-t border-primary/5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-primary/70">Device Price</span>
              <span className="font-bold text-primary">
                {money(item.Saleprice)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-primary/70">Down Payment</span>
              <span className="font-bold text-green-600">
                
              </span>
            </div>

            <div className="flex justify-between pt-3 border-t border-dashed border-primary/10">
              <span className="font-bold text-primary">Monthly Credit</span>

              <span className="text-xl font-black text-primary">
                
                <span className="text-xs font-normal">/mo</span>
              </span>
            </div>

            <p className="text-[10px] text-primary/40 mt-2 italic text-center">
              Calculated at 0% APR for  months
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SummaryCard;